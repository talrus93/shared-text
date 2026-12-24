import test from "node:test";
import assert from "node:assert/strict";
import { formatReadingText, setupReadingMode } from "./reader.mjs";

test("separates sentences and preserves punctuation", () => {
  assert.equal(formatReadingText('Hello world. How are you? Fine!'), "Hello world.\nHow are you?\nFine!");
  assert.equal(formatReadingText('He said, "Hello." Then he left.'), 'He said, "Hello."\nThen he left.');
});

test("handles common abbreviations and decimals", () => {
  assert.equal(formatReadingText("Dr. Smith measured 3.14. The test passed."), "Dr. Smith measured 3.14.\nThe test passed.");
  assert.equal(formatReadingText("Použijeme napr. Python. Potom testujeme."), "Použijeme napr. Python.\nPotom testujeme.");
});

test("handles Cyrillic and CJK sentences", () => {
  assert.equal(formatReadingText("Это тест. Всё хорошо!"), "Это тест.\nВсё хорошо!");
  assert.equal(formatReadingText("你好。世界！"), "你好。\n世界！");
});

test("keeps paragraph and manual line breaks", () => {
  assert.equal(formatReadingText("First line.\r\nSecond line.\n\nNew paragraph."), "First line.\nSecond line.\n\nNew paragraph.");
  assert.equal(formatReadingText(""), "");
});

test("prefers punctuation for long lines and preserves words", () => {
  const text = "This is a fairly lengthy example, which is intended to show useful breaks.";
  const result = formatReadingText(text, 40);
  assert.equal(result.split("\n")[0], "This is a fairly lengthy example,");
  assert.equal(result.replace(/\n/g, " "), text);
  assert.ok(result.split("\n").every(line => line.length <= 40));
  const longWord = "a".repeat(100);
  assert.equal(formatReadingText(longWord + " next", 30), longWord + "\nnext");
});

test("toggle is local and reflects incoming remote updates without editing source", () => {
  const button = new EventTarget();
  button.setAttribute = (name, value) => { button[name] = value; };
  const editor = Object.assign(new EventTarget(), { value: "Hello. Goodbye.", hidden: false });
  const view = { textContent: "", hidden: true };
  let inputEvents = 0;
  editor.addEventListener("input", () => inputEvents++);
  setupReadingMode(button, editor, view);
  button.dispatchEvent(new Event("click"));
  assert.equal(button["aria-pressed"], "true");
  assert.equal(editor.hidden, true);
  assert.equal(view.hidden, false);
  assert.equal(view.textContent, "Hello.\nGoodbye.");
  assert.equal(editor.value, "Hello. Goodbye.");
  editor.value = "Remote text. New sentence.";
  editor.dispatchEvent(new Event("sharedtext:remote"));
  assert.equal(view.textContent, "Remote text.\nNew sentence.");
  button.dispatchEvent(new Event("click"));
  assert.equal(button["aria-pressed"], "false");
  assert.equal(editor.hidden, false);
  assert.equal(view.hidden, true);
  assert.equal(editor.value, "Remote text. New sentence.");
  assert.equal(inputEvents, 0);
});
