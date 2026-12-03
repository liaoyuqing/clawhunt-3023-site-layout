import { existsSync } from 'node:fs';

const CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
];

export function resolveBrowserExecutable() {
  const fromEnv = process.env.BROWSER_EXECUTABLE;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  return CANDIDATES.find((candidate) => existsSync(candidate)) ?? null;
}

export async function launchBrowser() {
  const { chromium } = await import('playwright-core');
  const executablePath = resolveBrowserExecutable();
  if (executablePath) {
    return chromium.launch({ executablePath, args: ['--no-sandbox'] });
  }
  try {
    return await chromium.launch({ channel: 'msedge', args: ['--no-sandbox'] });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error('无法启动本机 Chromium 内核浏览器：' + reason + '；可设置 BROWSER_EXECUTABLE 指向可执行文件');
  }
}
