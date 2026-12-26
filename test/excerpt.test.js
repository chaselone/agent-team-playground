import { test } from "node:test";
import assert from "node:assert/strict";
import { excerpt } from "../src/excerpt.js";

test("短文本原样返回，不加省略号", () => {
  assert.equal(excerpt("hello", 10), "hello");
});

test("长度恰好等于上限时不加省略号", () => {
  assert.equal(excerpt("hello", 5), "hello");
});

test("超长文本被截断并追加省略号", () => {
  assert.equal(excerpt("hello world", 6), "hello…");
});

test("返回值总长度不超过 maxLength", () => {
  for (let limit = 1; limit <= 12; limit += 1) {
    const out = excerpt("hello world, 你好世界", limit);
    assert.ok(
      Array.from(out).length <= limit,
      `limit=${limit} 时返回 "${out}"，长度 ${Array.from(out).length}`,
    );
  }
});

test("不切断 emoji", () => {
  const out = excerpt("😀😀😀", 2);
  assert.equal(out, "😀…");
  // 不存在孤立代理项
  assert.ok(!/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/.test(out));
  assert.ok(!/(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(out));
});

test("maxLength <= 0 返回空字符串", () => {
  assert.equal(excerpt("hello", 0), "");
  assert.equal(excerpt("hello", -3), "");
});
