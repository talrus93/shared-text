// Reading mode is a local, read-only view. It never writes to Firebase.
export const DEFAULT_LINE_LENGTH = 90;

const abbreviations = /(?:^|[\s(])(?:mr|mrs|ms|dr|prof|sr|jr|e\.g|i\.e|vs|napr|resp|tzv|t\.j|č|str|ing|doc|т\.д|т\.п|т\.е|напр|рис|им)\.$/iu;
const initial = /(?:^|[\s(])\p{Lu}\.$/u;

function splitSentences(line) {
  const segments = typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(line), item => item.segment)
    : line.split(/(?<=[.!?…]["'”’»)]?)\s+|(?<=[。！？])/u);

  const sentences = [];
  let pending = "";
  for (const segment of segments) {
    pending = pending ? pending + " " + segment.trim() : segment.trim();
    if (abbreviations.test(pending) || initial.test(pending)) continue;
    if (pending) sentences.push(pending);
    pending = "";
  }
  if (pending) sentences.push(pending);
  return sentences;
}

function wrapSentence(sentence, maxLength) {
  const lines = [];
  let remaining = sentence;
  while (remaining.length > maxLength) {
    const minimum = Math.floor(maxLength * 0.55);
    const window = remaining.slice(0, maxLength + 1);
    // Prefer a natural pause near the end of the available space.
    const breaks = [...window.matchAll(/\s+/g)].map(match => match.index);
    const eligible = breaks.filter(index => index >= minimum && index <= maxLength);
    const lastWith = punctuation => eligible.findLast(index => punctuation.test(remaining.slice(0, index)));
    let cut = lastWith(/[;:]$/) ?? lastWith(/,$/) ?? breaks.findLast(index => index > 0 && index <= maxLength);
    if (!cut) {
      // A URL or a single long word: keep the token intact.
      cut = remaining.search(/\s/);
      if (cut < 1) break;
    }
    lines.push(remaining.slice(0, cut).trimEnd());
    remaining = remaining.slice(cut).trimStart();
  }
  if (remaining) lines.push(remaining);
  return lines;
}

export function formatReadingText(text, maxLength = DEFAULT_LINE_LENGTH) {
  // Preserve intentional line breaks and paragraph separation.
  const limit = Number.isFinite(maxLength) && maxLength >= 20
    ? Math.floor(maxLength)
    : DEFAULT_LINE_LENGTH;
  return text.replace(/\r\n?/g, "\n").split("\n").map(line => {
    const normalized = line.trim().replace(/\s+/g, " ");
    if (!normalized) return "";
    return splitSentences(normalized)
      .flatMap(sentence => wrapSentence(sentence, limit))
      .join("\n");
  }).join("\n");
}

export function setupReadingMode(button, editor, view) {
  let enabled = false;

  function refresh() {
    if (enabled) view.textContent = formatReadingText(editor.value);
  }

  button.addEventListener("click", () => {
    enabled = !enabled;
    button.setAttribute("aria-pressed", String(enabled));
    editor.hidden = enabled;
    view.hidden = !enabled;
    if (enabled) {
      refresh();
      view.scrollTop = 0;
    }
  });

  editor.addEventListener("input", refresh);
  editor.addEventListener("sharedtext:remote", refresh);
}

if (typeof document !== "undefined") {
  setupReadingMode(
    document.getElementById("oneLine"),
    document.getElementById("sharedText"),
    document.getElementById("readingView")
  );
}
