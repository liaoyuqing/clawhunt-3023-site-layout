const LITERAL_COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g;

/** 找出样式里写死的颜色值；组件样式一律只许引用令牌。 */
export function findLiteralColors(source: string): string[] {
  return Array.from(source.matchAll(LITERAL_COLOR)).map((match) => match[0]);
}
