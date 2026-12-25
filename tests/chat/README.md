# Checks of Ramz's live chat

`node tests/chat/run.js` opens the app in Chrome, signed in with a made-up account against the test copy of the server
(`tests/local_server.py` in the server repository, with `RAMZ_PACE=0.04` so answers are written bit by bit), and prints
PASS or FAIL for each promise the chat makes. One group: `node tests/chat/run.js quiz`. Groups run on their own, so they can run side by side.

- `write` an answer shows as it is written, each step on the line is one the server took, nothing jumps
- `quiz`, `cards`, `sources` questions to tap, drafts to edit, steps to tick, tables, the papers behind an answer
- `talk` replies to a part, reactions, editing a message, both versions kept
- `stop`, `wait`, `lost` stopping and carrying on, messages sent while Ramz writes or offline, refresh and lost connections
- `made` a quiz, slides or a sheet Ramz makes: one card, from being made to finished or failed
- `press` one long press opens one menu, and the phone's own selection never starts with it
- `screen` the chat fills the screen over a background that stays still; only the messages scroll; time, day labels, the arrow to the newest
- `shapes`, `keys`, `drag` eight shapes of screen (iPhone from its icon, Android, small phone, sideways, iPad upright, sideways and beside
  another app, a phone that folds out), each with the keyboard down and up, and a finger that moves the messages and never the page
- `iphone` the switch the app lays over each button on an iPhone stays on its own button
- `narrow` very narrow screens (a small phone, large display text): Ramz's name, the Plans button and the words in the box stay whole
- `attach`, `voice`, `ticks` pictures and files waiting in the box, voice messages, and marks that are only shown when they are true
- `old`, `reach`, `words` older chats, finger, keyboard, screen reader, calm motion, largest text, seven languages

`node tests/chat/webkit.js` looks at the same screen in the real WebKit engine at an iPhone's size. It needs `WebKitWebDriver --port=4444`
and the site on port 8094 with `/api` sent to the test copy.

The keyboard and the other devices are simulated: the page is given the sizes such a device gives it. A real iPhone, iPad or
Android phone is still worth a look before a version goes live.

Settings: `CHROME` (the browser), `BE` and `WEB` (addresses), `TEST_EMAIL` and `TEST_PASSWORD`.
The answers are fixed, made-up text: these checks never ask the real Ramz anything, so they cost nothing.
