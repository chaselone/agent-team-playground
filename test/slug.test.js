import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../src/slug.js";

test("基本转换", () => {
  assert.equal(slugify("Hello World"), "hello-world");
});

test("去掉首尾分隔符", () => {
  assert.equal(slugify("  Hello, World!  "), "hello-world");
});
