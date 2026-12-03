import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { launchBrowser } from './lib/browser.mjs';
import { serveDirectory } from './lib/static-server.mjs';

const storybookDir = 'storybook-static';
const evidenceDir = join('docs', 'evidence');
const logPath = join('docs', 'checks', 'ac1-stories.log');

const MOBILE_HEIGHT = 812;
const DESKTOP_HEIGHT = 900;

function auditStoryGroups(groups, minimum = 2) {
  return groups.map((group) => ({ title: group.title, count: group.count, ok: group.count >= minimum }));
}

function pad(value) {
  return String(value).padStart(2, '0');
}

async function main() {
  await mkdir(evidenceDir, { recursive: true });
  await mkdir(join('docs', 'checks'), { recursive: true });

  const index = JSON.parse(await readFile(join(storybookDir, 'index.json'), 'utf8'));
  const stories = Object.values(index.entries)
    .filter((entry) => entry.type === 'story')
    .sort((left, right) => (left.title + left.name).localeCompare(right.title + right.name, 'zh-Hans-CN'));

  const byComponent = new Map();
  for (const story of stories) {
    const list = byComponent.get(story.title) ?? [];
    list.push(story);
    byComponent.set(story.title, list);
  }

  const server = await serveDirectory(storybookDir);
  const browser = await launchBrowser();
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const rows = [];
  const failures = [];

  try {
    let index0 = 0;
    for (const story of stories) {
      index0 += 1;
      const mobile = /mobile/i.test(story.name);
      const width = mobile ? 375 : 1280;
      const height = mobile ? MOBILE_HEIGHT : DESKTOP_HEIGHT;
      await page.setViewportSize({ width, height });

      const url = server.origin + '/iframe.html?id=' + story.id + '&viewMode=story';
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForSelector('#storybook-root > *', { timeout: 20000 });
      await page.waitForTimeout(150);

      const fileName = 'ac1-' + pad(index0) + '-' + story.id + '.png';
      const target = join(evidenceDir, fileName);
      await page.screenshot({ path: target, fullPage: false });
      const info = await stat(target);

      rows.push({
        ac: 'AC1',
        item: story.title.replace('Components/', '') + ' / ' + story.name,
        expected: '截图存在且大于 1000 字节',
        actual: fileName + ' ' + info.size + ' 字节 ' + width + 'x' + height,
        ok: info.size > 1000,
        evidence: 'docs/evidence/' + fileName,
      });
      if (info.size <= 1000) failures.push(fileName);
    }

    const realGroups = auditStoryGroups(
      Array.from(byComponent, ([title, list]) => ({ title, count: list.length })),
    );

    for (const group of realGroups) {
      if (!group.ok) failures.push(group.title + ' 少于 2 个状态');
      rows.push({
        ac: 'AC1',
        item: group.title.replace('Components/', '') + ' 状态数',
        expected: '>= 2',
        actual: String(group.count),
        ok: group.ok,
        evidence: 'storybook-static/index.json',
      });
    }

    // 反向对照：同一个判定函数喂进「某组件只有 1 个状态」的模拟数据，必须判 FAIL
    const simulated = auditStoryGroups([{ title: 'Components/Simulated', count: 1 }]);
    rows.push({
      ac: 'AC1',
      item: '反向对照：模拟单个组件仅 1 个状态',
      expected: 'FAIL',
      actual: simulated[0].ok ? 'PASS' : 'FAIL',
      ok: simulated[0].ok === false,
      evidence: 'scripts/shots.mjs auditStoryGroups',
    });
    if (simulated[0].ok) failures.push('反向对照未生效：1 个状态被判为合规');

    const lines = rows.map((row) =>
      [row.ac, row.item, row.expected, row.actual, row.ok ? 'PASS' : 'FAIL', row.evidence].join(' | '),
    );
    const header = [
      '# AC1 Storybook 组件状态截图清单',
      '# 运行时间：' + new Date().toISOString(),
      '# 生成方式：node scripts/shots.mjs（先 npm run build-storybook）',
      '# 组件数：' + byComponent.size + '，状态数：' + stories.length,
      '# 字段：AC | 项 | 期望 | 实测 | 结果 | 证据',
      '',
    ];
    const summary = ['', '汇总：状态 ' + stories.length + ' 个，组件 ' + byComponent.size + ' 个，失败 ' + failures.length + ' 项，结果 ' + (failures.length === 0 ? 'PASS' : 'FAIL'), ''];
    await writeFile(logPath, header.concat(lines, summary).join('\n'), 'utf8');

    console.log('组件 ' + byComponent.size + ' 个，状态 ' + stories.length + ' 个，失败 ' + failures.length + ' 项');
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
