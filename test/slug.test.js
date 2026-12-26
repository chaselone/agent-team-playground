import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../src/slug.js";

test("基本转换", () => {
  assert.equal(slugify("Hello World"), "hello-world");
});

test("去掉首尾分隔符", () => {
  assert.equal(slugify("  Hello, World!  "), "hello-world");
});

test("中文标题不再变成空串", () => {
  assert.equal(slugify("中文标题"), "中文标题");
});

test("中文标点作为分隔符", () => {
  assert.equal(slugify("你好，世界"), "你好-世界");
});

test("中英混排", () => {
  assert.equal(slugify("TypeScript 入门 2026"), "typescript-入门-2026");
});
