# NestMate: How to Run (start here)

This guide explains how to run the project on a new Windows computer, step by step.

> What has been built so far: see `docs/BUILD_LOG.md`.

---

## 1. Install these once

| Tool | Version | Download | Check it worked (in a terminal) |
|---|---|---|---|
| Node.js (includes npm) | 20 or newer (LTS) | https://nodejs.org | `node -v` |
| VS Code | latest | https://code.visualstudio.com | – |
| Postman | latest | https://www.postman.com/downloads | – |

You also need accounts on **MongoDB Atlas** (database) and **Cloudinary** (images). Both have a free tier.

---

## 2. Unzip and open the project

1. Unzip the folder, for example to `D:\Ishita Project`.
2. Open VS Code → **File → Open Folder…** → choose the unzipped folder.
3. Open a terminal inside VS Code: **Terminal → New Terminal**.

The folder looks like this:

```
Ishita Project/
├── client/          React website (Vite + Tailwind)
├── server/          Express API (Node.js)
├── env/             .env (real secrets) and .env.example (template)
├── docs/            build log, test checklist, Postman, screenshots, overview PDF
├── package.json     scripts to install and run everything
└── HOW_TO_RUN.md    this file
```

---

## 3. Fill in the secrets (env/.env)

All settings are in **one file**: `env/.env`. Both the server and the client read it.

Open `env/.env` and replace every value that starts with `PASTE_`:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | MongoDB Atlas → your cluster → **Connect** → **Drivers** → copy the string. Replace `<password>` with the database user's password. **Add `/nestmate` right before the `?`**, e.g. `...mongodb.net/nestmate?retryWrites=true...`. Without it, the data goes into a database called `test`. *(You can also copy the string from the MongoDB VS Code extension.)* |
| `JWT_SECRET` | A long random string, **at least 32 characters** (the server refuses shorter ones). Easiest: run `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` in a terminal and paste the output. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary dashboard → **API Keys** |

Leave the other values as they are.

**MongoDB Atlas network access:** In Atlas → **Network Access**, allow your IP, or `0.0.0.0/0` for development. Otherwise the server can't connect.

> If `env/.env` is missing, copy `env/.env.example`, rename the copy to `.env`, and fill it in.

---

## 4. Install the packages (first time only)

In the VS Code terminal, from the project root folder, run:

```bash
npm run install-all
```

This installs the packages for the root, the `server` and the `client`. It takes a few minutes.

> `node_modules` folders are not included in the zip because they are huge. This command recreates them.

---

## 4b. Add demo data (recommended)

```bash
npm run seed
```

This fills the database with **3 demo users and 12 flat listings**, so the app isn't empty.

> ⚠️ It **deletes all existing users and listings** first. Run it only when you want a fresh start.

**Demo accounts** (password for all: `Demo@1234`):

| Name | Email |
|---|---|
| Priya Sharma | `priya@nestmate.dev` |
| Rahul Verma | `rahul@nestmate.dev` |
| Ananya Reddy | `ananya@nestmate.dev` |

---

## 5. Run the app

```bash
npm run dev
```

This starts both apps together:

| App | URL | What you should see |
|---|---|---|
| API (server) | http://localhost:5000/api/health | `{"success":true,"data":{"status":"ok","db":"connected",...}}` |
| Website (client) | http://localhost:5173 | The NestMate home page. Click **Get started**, or **Browse flats** to see the demo listings |

The terminal should show `MongoDB connected: nestmate` and `API running on http://localhost:5000/api/health`.

Stop both with **Ctrl + C** in the terminal.

You can also run them separately, in two terminals: `npm run server` and `npm run client`.

---

## 5b. Test the API with Postman

1. Open Postman → **Import** → select both files in `docs/postman/`:
   - `NestMate.postman_collection.json` (the requests)
   - `NestMate.postman_environment.json` (variables such as `baseUrl` and `token`)
2. In the top-right environment dropdown, choose **NestMate Local**.
3. Run `npm run seed` once, because some requests log in as the demo user Rahul. Then make sure the server is running (`npm run dev` or `npm run server`).
4. Run everything: right-click the collection → **Run collection** → **Run**. Or click through the 6 folders **in order**:
   1. **Health**: is the API up and the DB connected?
   2. **Auth**: registers a new random user and saves its token. It also logs in as Rahul (a second user, saved as `token2`).
   3. **Uploads**: to upload a real photo, open the request → **Body** → **form-data** → click **Select Files** next to `images` → choose a JPG/PNG under 2 MB. If you skip this, the next steps use a stock photo.
   4. **Listings**: browse, filters, create (saves `listingId`), detail, contact, update, refresh, mark filled, reopen.
   5. **Error cases**: checks that bad requests get the correct error codes.
   6. **Cleanup**: deletes the listing created in step 4.
5. Every request has automatic tests. Green means it passed. The full run has **31 requests and 61 checks**.

> The auth routes allow 20 requests per 15 minutes per computer. If you get `429 TOO_MANY_REQUESTS`, wait 15 minutes or restart the server.

---

## 5c. Test the website by hand

Follow **`docs/TEST_CHECKLIST.md`**. It lists every screen and what should happen, for desktop and mobile width.

---

## 5d. Run the automated tests

From the project folder:

```
npm test
```

- This runs **55 automated tests** on the server in about 15 seconds. You should see `Tests: 55 passed, 55 total`.
- The tests use a **temporary database in memory**. They never touch your Atlas data or upload anything to Cloudinary, and they don't even need `env/.env` to be filled in.
- **The first run downloads MongoDB once** (an 880 MB download that unpacks to an 86 MB program in `C:\Users\<you>\.cache\mongodb-binaries`). This can take a few minutes on a slow connection. Later runs start instantly.
- To see how much of the code is tested: `npm run test:coverage --prefix server` (about 89% of lines).

---

## 6. Common problems

| Problem | Fix |
|---|---|
| `'npm' is not recognized` | Node.js isn't installed, or VS Code needs a restart after installing it |
| `EADDRINUSE: port 5000` | Something else is using port 5000. Close the other terminal, or change `PORT` in `env/.env` |
| PowerShell says "running scripts is disabled" | Run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `Missing values in env/.env: MONGODB_URI, ...` | That value is empty or still says `PASTE_...` in `env/.env` |
| `MongoDB connection failed` | Check `MONGODB_URI` and the password, and that your IP is allowed in Atlas → Network Access |
| Terminal says `MongoDB connected: test` | Add `/nestmate` before the `?` in `MONGODB_URI` |
| Website shows "Network Error" | The server isn't running. Start it with `npm run dev` |
| `npm test` fails with "Download failed" or a timeout | The one-time MongoDB download was interrupted. Delete `C:\Users\<you>\.cache\mongodb-binaries` and run `npm test` again |
| `npm test` says "Missing required sub-document 'driver'" | `tests/setup.db.js` must keep the `runtimeAdapters` line (see BUILD_LOG, Phase 5) |

---

*This file is updated at the end of every phase.*
