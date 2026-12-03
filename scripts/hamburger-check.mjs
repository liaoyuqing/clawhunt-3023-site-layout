import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { serveDirectory } from './lib/static-server.mjs';

const storybookDir = 'storybook-static';
const evidenceDir = join('docs', 'evidence');
const logPath = join('docs', 'checks', 'ac2-hamburger.log');

async function main() {
  await mkdir(evidenceDir, { recursive: true });
  await mkdir(join('docs', 'checks'), { recursive: true });

  const index = JSON.parse(await readFile(join(storybookDir, 'index.json'), 'utf8'));
  const entries = Object.values(index.entries);
  const story = entries.find((entry) => entry.id === 'components-siteheader--mobile-closed');
  if (!story) throw new Error('未找到 SiteHeader 的 MobileClosed 状态，请先执行 npm run build-storybook');

  const server = await serveDirectory(storybookDir);
  const browser = await launchBrowser();
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const rows = [];
  const failures = [];

  function check(item, expected, actual, ok, evidence) {
    rows.push({ item, expected, actual: String(actual), ok, evidence });
    if (!ok) failures.push(item);
  }

  try {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(server.origin + '/iframe.html?id=' + story.id + '&viewMode=story', { waitUntil: 'load' });
    await page.waitForSelector('#storybook-root > *', { timeout: 20000 });
    await page.waitForTimeout(150);

    const toggle = page.locator('[data-testid="nav-toggle"]');
    const panel = page.locator('#site-nav-panel');

    check('375px 初始 aria-expanded', 'false', await toggle.getAttribute('aria-expanded'), (await toggle.getAttribute('aria-expanded')) === 'false', 'docs/evidence/ac2-01-closed-375.png');
    check('375px 初始面板不可见', 'hidden', await panel.getAttribute('hidden'), (await panel.getAttribute('hidden')) !== null, 'docs/evidence/ac2-01-closed-375.png');
    check('375px 汉堡按钮可见', 'visible', await toggle.isVisible(), await toggle.isVisible(), 'docs/evidence/ac2-01-closed-375.png');
    await page.screenshot({ path: join(evidenceDir, 'ac2-01-closed-375.png') });

    await toggle.click();
    await page.waitForTimeout(200);
    const expanded = await toggle.getAttribute('aria-expanded');
    const panelBox = await panel.boundingBox();
    const linkCount = await page.locator('#site-nav-panel a').count();
    check('点击汉堡后 aria-expanded', 'true', expanded, expanded === 'true', 'docs/evidence/ac2-02-open-375.png');
    check('展开后菜单面板高度', '> 0', panelBox ? panelBox.height : 0, Boolean(panelBox && panelBox.height > 0), 'docs/evidence/ac2-02-open-375.png');
    check('展开后可见导航项数', '6', linkCount, linkCount === 6, 'docs/evidence/ac2-02-open-375.png');
    await page.screenshot({ path: join(evidenceDir, 'ac2-02-open-375.png') });

    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    const afterEscape = await toggle.getAttribute('aria-expanded');
    const hiddenAfter = await panel.getAttribute('hidden');
    const focusBack = await page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? 'none');
    check('按 Esc 后 aria-expanded', 'false', afterEscape, afterEscape === 'false', 'docs/evidence/ac2-03-escaped-375.png');
    check('按 Esc 后面板不可见', 'hidden', hiddenAfter, hiddenAfter !== null, 'docs/evidence/ac2-03-escaped-375.png');
    check('按 Esc 后焦点回到汉堡按钮', 'nav-toggle', focusBack, focusBack === 'nav-toggle', 'docs/evidence/ac2-03-escaped-375.png');
    await page.screenshot({ path: join(evidenceDir, 'ac2-03-escaped-375.png') });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForTimeout(200);
    const toggleDisplay = await toggle.evaluate((element) => getComputedStyle(element).display);
    const widePanelHidden = await panel.getAttribute('hidden');
    check('1280px 汉堡按钮隐藏', 'none', toggleDisplay, toggleDisplay === 'none', 'docs/evidence/ac1-15-components-siteheader--desktop-active.png');
    check('1280px 导航常显', 'null', String(widePanelHidden), widePanelHidden === null, 'docs/evidence/ac1-15-components-siteheader--desktop-active.png');

    const lines = rows.map((row) => ['AC2', row.item, row.expected, row.actual, row.ok ? 'PASS' : 'FAIL', row.evidence].join(' | '));
    const header = [
      '# AC2 375px 汉堡菜单开合与 Esc 关闭（真实浏览器实测）',
      '# 运行时间：' + new Date().toISOString(),
      '# 浏览器：' + browser.version(),
      '# 页面：storybook-static/iframe.html?id=' + story.id,
      '# 字段：AC | 项 | 期望 | 实测 | 结果 | 证据',
      '',
    ];
    const summary = ['', '汇总：共 ' + rows.length + ' 项检查，失败 ' + failures.length + ' 项，结果 ' + (failures.length === 0 ? 'PASS' : 'FAIL'), ''];
    await writeFile(logPath, header.concat(lines, summary).join('\n'), 'utf8');

    const sizes = await Promise.all([
      stat(join(evidenceDir, 'ac2-01-closed-375.png')),
      stat(join(evidenceDir, 'ac2-02-open-375.png')),
      stat(join(evidenceDir, 'ac2-03-escaped-375.png')),
    ]);
    console.log('AC2 检查 ' + rows.length + ' 项，失败 ' + failures.length + ' 项；截图字节 ' + sizes.map((item) => item.size).join('/'));
    if (failures.length > 0) {
      console.error('失败：' + failures.join('; '));
      process.exitCode = 1;
    }
  } finally {
    await context.close();
    await browser.close();
    await server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
