/**
 * 把文本截断到不超过 maxLength 个字符，超出时追加省略号。
 */
export function excerpt(text, maxLength) {
  const source = String(text);
  if (source.length <= maxLength) {
    return source;
  }
  return source.slice(0, maxLength - 1) + "…";
}
