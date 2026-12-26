/**
 * 把标题转成 URL 友好的 slug。
 * 保留所有语言的字母与数字（中文、日文、韩文等），其余字符作为分隔符。
 * options.separator 可自定义分隔符，默认 "-"，空字符串或非字符串回退 "-"。
 */
export function slugify(title, options = {}) {
  const separator =
    typeof options?.separator === "string" && options.separator.length > 0
      ? options.separator
      : "-";
  return String(title)
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replaceAll("-", separator);
}
