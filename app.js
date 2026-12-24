import { initializeApp } from "https://www.gstatic.com/firebasejs/12.17.1/firebase-app.js";
import {
  getDatabase,
  ref,
  onValue,
  set
} from "https://www.gstatic.com/firebasejs/12.17.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBMXks9U2fFJQNN1MAXxGabigZJtzeFfEE",
  authDomain: "shared-text-4bd17.firebaseapp.com",
  databaseURL: "https://shared-text-4bd17-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "shared-text-4bd17",
  storageBucket: "shared-text-4bd17.firebasestorage.app",
  messagingSenderId: "916169466913",
  appId: "1:916169466913:web:fe20fbf8528cf9a6de2f60",
  measurementId: "G-NLZ9S6R6D0"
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
      Math.min(cursorEnd, max)
    );

    applyingRemoteChange = false;
    textarea.dispatchEvent(new Event("sharedtext:remote"));
  }
});

textarea.addEventListener("input", () => {
  if (applyingRemoteChange) return;

  clearTimeout(saveTimer);

  saveTimer = setTimeout(() => {
    set(textRef, textarea.value);
  }, 80);
});
