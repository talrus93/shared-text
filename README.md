# Simple Shared Text

The smallest practical shared text web app:

- one textarea
- multiple users can open the same page
- text is synchronized through Firebase Realtime Database
- users can type and delete text
- no framework
- no backend server to maintain
- deployable on GitHub Pages

## Reading mode

Click **One line** in the top-right corner to view each sentence on a separate line. Long sentences are split near 90 characters, preferring punctuation or spaces. Click again to return to editing.

Reading mode is local to each browser and does not change the text in Firebase. Remote edits still appear while reading. Sentence detection is heuristic and can occasionally misidentify uncommon abbreviations.

Run the formatter and toggle tests with Node.js:

```sh
node --test reader.test.mjs
```

## Important limitation

This is intentionally a tiny app, not a Google Docs clone.

If two people type at exactly the same moment in different places, the latest database update can overwrite the other update. For casual shared typing this may be enough. True character-by-character collaborative editing requires CRDT/OT technology such as Yjs.

## Firebase setup

1. Open Firebase Console.
2. Create a project.
3. Add a Web App.
4. Copy the Firebase config into `app.js`.
5. Open **Build -> Realtime Database**.
6. Create the database.
7. For a quick private test, use these rules:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

These rules mean anyone who knows the site URL can read or change the text. Do not use them for sensitive information.

## GitHub Pages deployment

1. Create a new GitHub repository.
2. Upload:
   - `index.html`
   - `style.css`
   - `app.js`
   - `reader.mjs`
3. Commit the files.
4. In GitHub open:
   **Settings -> Pages**
5. Under **Build and deployment** choose:
   **Deploy from a branch**
6. Select:
   - Branch: `main`
   - Folder: `/ (root)`
7. Save.

GitHub will give you a URL similar to:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

Open that same URL on two devices/browsers and type.
