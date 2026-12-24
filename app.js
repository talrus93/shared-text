import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getDatabase,
  ref,
  onValue,
  set,
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBMXks9U2fFJQNN1MAXxGabigZJtzeFfEE",
  authDomain: "shared-text-4bd17.firebaseapp.com",
  databaseURL:
    "https://shared-text-4bd17-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "shared-text-4bd17",
  storageBucket: "shared-text-4bd17.firebasestorage.app",
  messagingSenderId: "916169466913",
  appId: "1:916169466913:web:fe20fbf8528cf9a6de2f60",
  measurementId: "G-NLZ9S6R6D0",
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const textRef = ref(db, "sharedText");
const textarea = document.getElementById("sharedText");

let applyingRemoteChange = false;
let saveTimer = null;

onValue(textRef, (snapshot) => {
  const remoteText = snapshot.val() ?? "";

  if (remoteText !== textarea.value) {
    applyingRemoteChange = true;

    const cursorStart = textarea.selectionStart;
    const cursorEnd = textarea.selectionEnd;

    textarea.value = remoteText;

    const max = textarea.value.length;
    textarea.setSelectionRange(
      Math.min(cursorStart, max),
      Math.min(cursorEnd, max),
    );

    applyingRemoteChange = false;

    export const DEFAULT_WORD_LIMIT = 12;

    // 1. Detect individual sentences
    function splitSentences(text) {
      const segments =
        typeof Intl.Segmenter === "function"
          ? Array.from(
              new Intl.Segmenter(undefined, {
                granularity: "sentence",
              }).segment(text),
              (item) => item.segment.trim(),
            )
          : text.split(/(?<=[.!?…])\s+|(?<=[。！？])/u);

      const abbreviations =
        /(?:^|[\s(])(?:mr|mrs|ms|dr|prof|sr|jr|e\.g|i\.e|vs|napr|resp|tzv|t\.j|č|str|ing|doc|т\.д|т\.п|т\.е|напр)\.$/iu;

      const sentences = [];
      let pending = "";

      for (const segment of segments) {
        if (!segment.trim()) continue;

        pending = pending ? pending + " " + segment.trim() : segment.trim();

        // Do not split after common abbreviations,
        // initials or numbered paragraph markers.
        if (
          abbreviations.test(pending) ||
          /(?:^|\s)\p{Lu}\.$/u.test(pending) ||
          /^\d+\.$/.test(pending)
        ) {
          continue;
        }

        sentences.push(pending);
        pending = "";
      }

      if (pending) sentences.push(pending);

      return sentences;
    }

    // 2. Split long sentences by word count
    function splitByWords(sentence, maxWords) {
      const words = sentence.trim().split(/\s+/);
      const lines = [];

      let start = 0;

      while (start < words.length) {
        let end = Math.min(start + maxWords, words.length);

        // Look for natural pauses in long sentences.
        if (end < words.length) {
          const minimum = start + Math.ceil(maxWords * 0.6);

          let pause = -1;

          for (let i = end; i >= minimum; i--) {
            if (/[;:]$/.test(words[i - 1])) {
              pause = i;
              break;
            }
          }

          if (pause === -1) {
            for (let i = end; i >= minimum; i--) {
              if (/,$/.test(words[i - 1])) {
                pause = i;
                break;
              }
            }
          }

          if (pause !== -1) end = pause;
        }

        lines.push(words.slice(start, end).join(" "));
        start = end;
      }

      return lines;
    }

    // 3. Format the entire text
    export function formatReadingText(text, maxWords = DEFAULT_WORD_LIMIT) {
      if (!text.trim()) return text;

      const limit =
        Number.isInteger(maxWords) && maxWords > 0
          ? maxWords
          : DEFAULT_WORD_LIMIT;

      return text
        .replace(/\r\n?/g, "\n")
        .split(/(\n(?:[ \t]*\n)+)/)
        .map((paragraph, index) => {
          // Preserve blank lines between paragraphs.
          if (index % 2 === 1) return paragraph;

          const normalized = paragraph.replace(/\s+/g, " ").trim();

          if (!normalized) return "";

          return splitSentences(normalized)
            .flatMap((sentence) => splitByWords(sentence, limit))
            .join("\n");
        })
        .join("");
    }

    // 4. Connect the formatting controls
    export function setupFormatting(button, editor, wordLimit) {
      function applyFormatting() {
        const formatted = formatReadingText(
          editor.value,
          Number(wordLimit.value),
        );

        if (formatted === editor.value) return;

        editor.value = formatted;

        // Notify Firebase that the text has changed.
        editor.dispatchEvent(new Event("input", { bubbles: true }));
      }

      button.addEventListener("click", applyFormatting);

      wordLimit.addEventListener("change", applyFormatting);
    }

    // 5. Initialize the controls
    if (typeof document !== "undefined") {
      setupFormatting(
        document.getElementById("oneLine"),
        document.getElementById("sharedText"),
        document.getElementById("wordLimit"),
      );
    }
  }
});

textarea.addEventListener("input", () => {
  if (applyingRemoteChange) return;

  clearTimeout(saveTimer);

  saveTimer = setTimeout(() => {
    set(textRef, textarea.value);
  }, 80);
});
