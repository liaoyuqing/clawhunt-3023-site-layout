/**
 * 版权年份：渲染时由代码取当前年份，不在任何配置文件里写死。
 * 单元测试通过假时钟（vi.setSystemTime）验证年份跟着系统时间走。
 */
export function getCopyrightYear(now: Date = new Date()): number {
  return now.getFullYear();
}
