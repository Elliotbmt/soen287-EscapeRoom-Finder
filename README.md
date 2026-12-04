# Escape Room Finder

Shows a list of sample escape rooms that anyone can browse, search, and filter.
Visitors can also create an account, log in, and see a private dashboard.

Built with HTML, CSS, and JavaScript, plus Node.js, Express, and JSON
files for storage.

## What you need

- Node.js 18 or newer
- npm (comes with Node.js)

## How to run it

1. Open a terminal in the project folder.
2. Install the packages:

   npm install

3. Copy `.env.example` to `.env`. On PowerShell:

   Copy-Item .env.example .env

4. Open `.env` and change `SESSION_SECRET` to any long random string. Keep this file private. It is already in `.gitignore`.

   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

5. Start the server with `node server.js` and open http://localhost:3000.

Rooms, users, and reviews are stored in JSON files under `data/`. Passwords
are stored as salted hashes. Keep `.env` private.

## Notes

Website is deployed using Github Pages at https://elliotbmt.github.io/soen287-EscapeRoom-Finder/
