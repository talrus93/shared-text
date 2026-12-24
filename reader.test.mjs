import test from "node:test";
import assert from "node:assert/strict";
import { formatReadingText } from "./reader.js";

test("Separates sentences", () => {
  assert.equal(
    formatReadingText("Hello world. How are you?"),
    "Hello world.\nHow are you?",
  );
});

test("Respects the word limit", () => {
  assert.equal(
    formatReadingText("One two three four five six.", 3),
    "One two three\nfour five six.",
  );
});

test("Supports changing the word limit", () => {
  const text = "One two three four five six.";

  const formatted = formatReadingText(text, 3);

  assert.equal(formatReadingText(formatted, 6), text);
});

test("Preserves paragraphs", () => {
  assert.equal(
    formatReadingText("First paragraph.\n\nSecond paragraph."),
    "First paragraph.\n\nSecond paragraph.",
  );
});

test("Recognizes abbreviations", () => {
  assert.equal(
    formatReadingText("Dr. Smith arrived. He sat down."),
    "Dr. Smith arrived.\nHe sat down.",
  );
});

test("Repeated formatting produces the same result", () => {
  const text = "One two three four five six.";
  const formatted = formatReadingText(text, 3);

  assert.equal(formatReadingText(formatted, 3), formatted);
});
