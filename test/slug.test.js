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

test("maxLength 按分隔符边界截断，不切断单词", () => {
  assert.equal(slugify("hello beautiful world", { maxLength: 12 }), "hello");
  assert.equal(slugify("hello beautiful world", { maxLength: 20 }), "hello-beautiful");
});

test("maxLength 按 Unicode 码位计数，中文串可硬截断", () => {
  assert.equal(slugify("这是一个很长的中文标题", { maxLength: 5 }), "这是一个很");
  assert.equal(slugify("abc", { maxLength: 1 }), "a");
});

test("maxLength <= 0 返回空字符串", () => {
  assert.equal(slugify("hello", { maxLength: 0 }), "");
  assert.equal(slugify("hello", { maxLength: -3 }), "");
});

test("maxLength 与自定义 separator 配合", () => {
  assert.equal(slugify("a b c", { separator: "_", maxLength: 3 }), "a_b");
  assert.equal(slugify("a b c", { separator: "__", maxLength: 6 }), "a__b");
});

test("代理对字符按码位截断，不产生孤立代理项", () => {
  assert.equal(slugify("𠮷𠮷𠮷a", { maxLength: 2 }), "𠮷𠮷");
  assert.equal([...slugify("𠮷𠮷𠮷a", { maxLength: 2 })].length, 2);
});

test("emoji 仍视为分隔符，不进入 slug", () => {
  assert.equal(slugify("😀 hello"), "hello");
  assert.equal(slugify("hello 👍 world"), "hello-world");
  assert.equal(slugify("👨‍👩‍👧 家"), "家");
});

test("连续分隔符与首尾不残留分隔符", () => {
  assert.equal(slugify("  ---hello---beautiful---world---  ", { maxLength: 12 }), "hello");
  assert.equal(slugify("a-b-c", { maxLength: 3 }), "a-b");
  assert.equal(slugify("  Hello  ", { separator: "_", maxLength: 3 }), "hel");
});

test("maxLength 大于实际长度时原样返回", () => {
  assert.equal(slugify("hello world", { maxLength: 100 }), "hello-world");
});
