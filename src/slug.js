/**
 * 把标题转成 URL 友好的 slug。
 * 保留所有语言的字母与数字（中文、日文、韩文等）及 emoji，其余字符作为分隔符。
 * options.separator 可自定义分隔符，默认 "-"，空字符串或非字符串回退 "-"。
 * options.maxLength 按 Unicode 码位限制长度，优先在分隔符边界截断。
 */
function trimSeparators(value, separator) {
  let start = 0;
  let end = value.length;
  while (value.startsWith(separator, start)) start += separator.length;
  while (end > start && value.slice(0, end).endsWith(separator)) end -= separator.length;
  return value.slice(start, end);
}

export function slugify(title, options = {}) {
  const separator =
    typeof options?.separator === "string" && options.separator.length > 0
      ? options.separator
      : "-";
  const slug = String(title)
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\p{Extended_Pictographic}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replaceAll("-", separator);

  const { maxLength } = options;
  if (typeof maxLength !== "number" || !Number.isFinite(maxLength)) return slug;
  if (maxLength <= 0) return "";
  const limit = Math.floor(maxLength);
  if (limit <= 0) return "";

  const chars = [...slug];
  if (chars.length <= limit) return slug;

  let result = "";
  for (const part of slug.split(separator)) {
    const candidate = result ? result + separator + part : part;
    if ([...candidate].length > limit) break;
    result = candidate;
  }
  if (result) return result;

  return trimSeparators(chars.slice(0, limit).join(""), separator);
}
