/**
 * 把标题转成 URL 友好的 slug。
 * 保留所有语言的字母与数字（中文、日文、韩文等），其余字符作为分隔符。
 */
export function slugify(title) {
  return String(title)
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
