import { test } from "node:test";
import assert from "node:assert/strict";
import { excerpt } from "../src/excerpt.js";

test("短文本原样返回", () => {
  assert.equal(excerpt("hello", 10), "hello");
});

test("超长文本被截断并追加省略号", () => {
  assert.equal(excerpt("hello world", 6), "hello…");
});
