/**
 * 把标题转成 URL 友好的 slug。
 * 这是本仓库的既有功能，用来给 Agent 流程提供真实的被测对象。
 */
export function slugify(title) {
  return String(title)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
