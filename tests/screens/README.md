# Screen checks

These open the real app in a browser, signed in with a made-up account, against a **test copy of the server**
(never the real one): `tests/local_server.py` in the server repository. It uses a throwaway Postgres and answers
Ramz's questions with a fixed text, so no email, payment or model call leaves the machine.

1. Start a throwaway Postgres and the test copy of the server (listens on 127.0.0.1:5092):
   `TEST_DATABASE_URL=postgresql://... python tests/local_server.py` (in the server repository).
2. Serve this repository on port 8092: `npx http-server -p 8092 -c-1 .`
3. `npm i playwright` somewhere on your machine, then run:
   `CHROME=/path/to/chrome node tests/screens/run.js`

Each check prints PASS or FAIL and the run ends with ALL PASS. Pictures of each screen go to `tests/screens/shots/`
(not committed). Never weaken a check to make it pass (see AGENTS.md).
