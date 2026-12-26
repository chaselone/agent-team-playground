/**
 * 把文本截断到不超过 maxLength 个字符，超出时追加省略号。
 *
 * 按 Unicode 码位切分，不会切断 emoji 等由多个 UTF-16 码元组成的字符。
 * maxLength <= 0 或非有效数字时返回空字符串。
 */
export function excerpt(text, maxLength) {
  const limit = Math.floor(Number(maxLength));
  if (!Number.isFinite(limit) || limit <= 0) {
    return "";
  }

  const chars = Array.from(String(text));
  if (chars.length <= limit) {
    return chars.join("");
  }

  return chars.slice(0, limit - 1).join("") + "…";
}
