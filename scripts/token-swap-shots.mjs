import { execFileSync } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { serveDirectory } from './lib/static-server.mjs';

const tokensPath = join('src', 'styles', 'tokens.css');
const evidenceDir = join('docs', 'evidence');
const logPath = join('docs', 'checks', 'ac3-token-swap.log');
const SWAP_COLOR = '#1f5eff';
const PRIMARY_PATTERN = /--color-primary:\s*([^;]+);/;

function hexToRgb(hex) {
  const value = hex.trim().replace('#', '');
  const full = value.length === 3 ? value.split('').map((part) => part + part).join('') : value;
  const number = Number.parseInt(full, 16);
  return 'rgb(' + ((number >> 16) & 255) + ', ' + ((number >> 8) & 255) + ', ' + (number & 255) + ')';
}

function build() {
  execFileSync('npm', ['run', 'build'], { stdio: 'inherit', shell: true });
}

function readColors(page) {
  return page.evaluate(() => {
    const collect = (selector, property) =>
      Array.from(document.querySelectorAll(selector)).map((element) => getComputedStyle(element)[property]);

    return {
      primaryBackground: collect('.ch-button--primary', 'backgroundColor'),
      secondaryBorder: collect('.ch-button--secondary', 'borderTopColor'),
      ghostBackground: collect('.ch-button--ghost', 'backgroundColor'),
      brandMarkBackground: collect('.ch-header__mark', 'backgroundColor'),
      accentTagColor: collect('.ch-tag--accent', 'color'),
    };
  });
}

async function capturePhase(browser, phase) {
  const server = await serveDirectory('dist');
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const result = {};

  try {
    for (const viewport of [
      { name: 'desktop', width: 1280, height: 900 },
      { name: 'mobile', width: 375, height: 812 },
    ]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(server.origin + '/', { waitUntil: 'load' });
      await page.waitForSelector('.ch-button--primary', { timeout: 20000 });
      await page.waitForTimeout(200);

      const file = join(evidenceDir, 'ac3-' + phase + '-' + viewport.name + '.png');
      await page.screenshot({ path: file, fullPage: true });
      const info = await stat(file);
      result[viewport.name] = {
        file: file.split('\\').join('/'),
        bytes: info.size,
        colors: await readColors(page),
      };
    }
  } finally {
    await context.close();
    await server.close();
  }

  return result;
}

async function main() {
  await mkdir(evidenceDir, { recursive: true });
  await mkdir(join('docs', 'checks'), { recursive: true });

  const original = await readFile(tokensPath, 'utf8');
  const match = PRIMARY_PATTERN.exec(original);
  if (!match) throw new Error('tokens.css 中未找到 --color-primary 声明');
  const beforeColor = match[1].trim();
  if ((original.match(/--color-primary\s*:/g) ?? []).length !== 1) throw new Error('--color-primary 必须只声明一次');

  const swapped = original.replace(PRIMARY_PATTERN, '--color-primary: ' + SWAP_COLOR + ';');
  if (swapped === original) throw new Error('替换 --color-primary 失败');

  const rows = [];
  const failures = [];
  function check(item, expected, actual, ok, evidence) {
    rows.push({ item, expected, actual: String(actual), ok, evidence });
    if (!ok) failures.push(item);
  }

  const browser = await launchBrowser();
  try {
    build();
    const before = await capturePhase(browser, 'before');

    await writeFile(tokensPath, swapped, 'utf8');
    build();
    const after = await capturePhase(browser, 'after');

    await writeFile(tokensPath, original, 'utf8');
    build();
    const restored = await readFile(tokensPath, 'utf8');

    const beforeRgb = hexToRgb(beforeColor);
    const afterRgb = hexToRgb(SWAP_COLOR);

    for (const viewport of ['desktop', 'mobile']) {
      const beforeColors = before[viewport].colors;
      const afterColors = after[viewport].colors;
      const primaryCount = beforeColors.primaryBackground.length;

      check(viewport + ' 主色按钮数量', '>= 4', primaryCount, primaryCount >= 4, before[viewport].file);
      check(
        viewport + ' 改前 primary 底色',
        beforeRgb + ' x' + primaryCount,
        Array.from(new Set(beforeColors.primaryBackground)).join(' / ') + ' x' + primaryCount,
        beforeColors.primaryBackground.every((color) => color === beforeRgb),
        before[viewport].file,
      );
      check(
        viewport + ' 改后 primary 底色',
        afterRgb + ' x' + primaryCount,
        Array.from(new Set(afterColors.primaryBackground)).join(' / ') + ' x' + primaryCount,
        afterColors.primaryBackground.every((color) => color === afterRgb),
        after[viewport].file,
      );
      check(
        viewport + ' 每个 primary 按钮都变色',
        'x' + primaryCount + ' 全部变化',
        afterColors.primaryBackground.filter((color, index) => color !== beforeColors.primaryBackground[index]).length + ' 个变化',
        afterColors.primaryBackground.every((color, index) => color !== beforeColors.primaryBackground[index]),
        after[viewport].file,
      );
      check(
        viewport + ' 品牌字标跟随主色',
        '变化',
        beforeColors.brandMarkBackground[0] + ' -> ' + afterColors.brandMarkBackground[0],
        beforeColors.brandMarkBackground[0] !== afterColors.brandMarkBackground[0],
        after[viewport].file,
      );
      check(
        viewport + ' 强调标签文字跟随主色',
        '变化',
        beforeColors.accentTagColor[0] + ' -> ' + afterColors.accentTagColor[0],
        beforeColors.accentTagColor[0] !== afterColors.accentTagColor[0],
        after[viewport].file,
      );
      check(
        viewport + ' ghost 按钮底色不受影响',
        '透明',
        afterColors.ghostBackground.join(' / '),
        afterColors.ghostBackground.every((color) => color === 'rgba(0, 0, 0, 0)'),
        after[viewport].file,
      );
      check(
        viewport + ' 截图字节数',
        '> 20000',
        before[viewport].bytes + ' / ' + after[viewport].bytes,
        before[viewport].bytes > 20000 && after[viewport].bytes > 20000,
        after[viewport].file,
      );
    }

    check('tokens.css 还原后与改前一致', '一致', restored === original ? '一致' : '不一致', restored === original, 'src/styles/tokens.css');

    const lines = rows.map((row) => ['AC3', row.item, row.expected, row.actual, row.ok ? 'PASS' : 'FAIL', row.evidence].join(' | '));
    const header = [
      '# AC3 修改 tokens.css 的 --color-primary 后 primary 按钮跟随（真实浏览器实测）',
      '# 运行时间：' + new Date().toISOString(),
      '# 浏览器：' + browser.version(),
      '# 改前 --color-primary: ' + beforeColor + '（' + beforeRgb + '）',
      '# 改后 --color-primary: ' + SWAP_COLOR + '（' + afterRgb + '），改完已把文件还原并重新构建',
      '# 字段：AC | 项 | 期望 | 实测 | 结果 | 证据',
      '',
    ];
    const summary = ['', '汇总：共 ' + rows.length + ' 项检查，失败 ' + failures.length + ' 项，结果 ' + (failures.length === 0 ? 'PASS' : 'FAIL'), ''];
    await writeFile(logPath, header.concat(lines, summary).join('\n'), 'utf8');

    console.log('AC3 检查 ' + rows.length + ' 项，失败 ' + failures.length + ' 项；' + beforeColor + ' -> ' + SWAP_COLOR);
    if (failures.length > 0) {
      console.error('失败：' + failures.join('; '));
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    const current = await readFile(tokensPath, 'utf8');
    if (current !== original) {
      await writeFile(tokensPath, original, 'utf8');
      console.error('已强制还原 tokens.css');
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
