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

test("自定义分隔符", () => {
  assert.equal(slugify("Hello World", { separator: "_" }), "hello_world");
  assert.equal(slugify("  Hello, World!  ", { separator: "_" }), "hello_world");
});

test("separator 为空字符串或非字符串时回退为 -", () => {
  assert.equal(slugify("Hello World", { separator: "" }), "hello-world");
  assert.equal(slugify("Hello World", { separator: null }), "hello-world");
  assert.equal(slugify("Hello World", { separator: 123 }), "hello-world");
  assert.equal(slugify("Hello World", { separator: undefined }), "hello-world");
});

test("自定义分隔符时仍去掉首尾分隔符", () => {
  assert.equal(slugify("  Hello  ", { separator: "_" }), "hello");
  assert.equal(slugify("---Hello, World!---", { separator: "_" }), "hello_world");
});

test("自定义分隔符下的中英混排", () => {
  assert.equal(slugify("中文 标题", { separator: "_" }), "中文_标题");
  assert.equal(slugify("TypeScript 入门 2026", { separator: "_" }), "typescript_入门_2026");
});

test("NFD 重音字符归一化为 NFC，不丢重音", () => {
  assert.equal(slugify("Cafe\u0301"), "café");
  assert.equal(slugify("Cafe\u0301"), slugify("Café"));
});

test("NFD 输入配合自定义分隔符", () => {
  assert.equal(slugify("Cafe\u0301 Au Lait", { separator: "_" }), "café_au_lait");
});

test("NFD 输入去掉首尾分隔符", () => {
  assert.equal(slugify("  Cafe\u0301, World!  "), "café-world");
});
