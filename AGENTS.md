# Working on Academic-Home (web app)

These rules apply to anyone changing this repository, people and coding agents alike.

## The three rules

1. **Verify. Never declare done from memory.**
   Say a change works only after you have just run the checks or opened the screen and seen it work.
   "It worked last time" or "it should work" is not done. If something could not be checked, say so plainly.

2. **No cheats. Never weaken a check to make it pass.**
   Do not delete, skip, loosen or comment out a check, and do not change what a check expects so a broken
   build passes. Fix the app instead. A check may change only when it was itself wrong, and the commit
   must say why.

3. **Repro first. For a bug, write the smallest check that fails, then fix it.**
   Before fixing a bug, add a check (in `tests/`) that shows it failing. Fix the bug, then run the check
   again and see it pass. Keep the check so the bug cannot come back unnoticed.

## Checks

- `node tests/check.js` checks the built site: every file the page loads exists, the offline copy
  (`sw.js`) keeps them all once, every button's click action exists, and no check page or private text
  is shipped. No packages needed.
- `tests/screens/` drives the real app in a browser against a test copy of the server with a made-up
  account (see `tests/screens/README.md`). It checks the signed-in screens: labels do what they say,
  no "AI" on any screen, the guide level, looks, deadlines, sources and the answer rating.

- `tests/live/serve.js` serves the site with the headers the live site sends (vercel.json); the plain test server sends none, and
  11.6 opened as "This browser is too old" everywhere because of one. `tests/live/opens.js` opens the app through it, as a first
  visit and on a phone that holds the version before. `tests/live/webkit.js` does the same in Safari's engine, signed in. Run them before every release, and the other checks through that server too
  (`WEB=http://localhost:8098`). After a release, open the live address itself in a real browser before saying that it works.
- `tests/chat/` checks Ramz's chat: answers as they are written, what can be tapped, the screen's shapes and keyboard, voice,
  pictures, seven languages (see `tests/chat/README.md`). `tests/ramz/` checks that Ramz's page holds still on a phone.

Run all of them before every merge, and say in the pull request what you ran.

## How this app is built

- The app files (`app-*.js`, `p-*.js`, `p-*.css`) are built files. New work goes in a new readable
  `p-xNN.<hash>.js` / `.css` file that wraps existing global functions. Do not edit minified code.
- A new file goes in `index.html` and in `sw.js` (SHELL and FILES), and `VERSION` in `sw.js` changes.
- The app's helper is called Ramz. The word "AI" never appears on a screen.
- Both repositories are public. Never commit private text, keys or test accounts' real details.
