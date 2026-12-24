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
const editor = document.getElementById("sharedText");

let applyingRemoteChange = false;
let saveTimer = null;

// Receive remote text from Firebase
onValue(
  textRef,
  (snapshot) => {
    const value = snapshot.val();

    const remoteText = typeof value === "string" ? value : "";

    if (remoteText !== editor.innerText) {
      applyingRemoteChange = true;

      const wasFocused = document.activeElement === editor;

      editor.textContent = remoteText;

      if (wasFocused) {
        const selection = window.getSelection();
        const range = document.createRange();

        range.selectNodeContents(editor);
        range.collapse(false);

        selection.removeAllRanges();
        selection.addRange(range);
      }

      applyingRemoteChange = false;
    }
  },
  (error) => {
    console.error("Firebase read failed:", error);
  },
);

// Send local changes to Firebase
editor.addEventListener("input", () => {
  if (applyingRemoteChange) return;

  clearTimeout(saveTimer);

  saveTimer = setTimeout(() => {
    set(textRef, editor.innerText).catch((error) => {
      console.error("Firebase save failed:", error);
    });
  }, 80);
});
