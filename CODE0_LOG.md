# Code0 Usage Log

Code0 (Frigga's VS Code extension) was used at key points of the build. Each entry records the prompt, what Code0 produced, **what was verified independently**, and what was accepted, changed or rejected. Screenshots are in `docs/screenshots/code0/`.

| # | Phase | Code0 feature | Activity | Result |
|---|---|---|---|---|
| 1 | 0 | Chat | Explain the project structure and `app.js`/`server.js` | Attempt 1 made up code (no index), attempt 2 accurate. 2 improvements made |
| 2 | 1–2 | Security Reviewer (agent team) | Security review of the authentication flow | 0 Critical/High. **6 findings fixed**, 5 documented as limitations, 1 rejected |
| 3 | 3 | Chat (code tracing) | Trace the "Show contact" click from React to MongoDB and back | Accurate, with line numbers. 3 edge cases documented as limitations |
| 4 | 5 | Chat (test review) | Find edge cases missing from the API tests | **2 real bugs found, confirmed and fixed**, with regression tests (52 → 55 tests) |

*(The planned "schema review" and "Bug Hunter" activities were skipped to save time; four well-documented activities meet the 3–5 requirement.)*

---

## Activity 1: Explaining the project structure (first attempt wrong, second attempt right)
- **Date/phase:** 17 Dec 2026, Phase 0 (setup)
- **Code0 feature & mode:** Chat, Normal mode
- **Goal:** Get an explanation of the scaffolded project, especially how `server.js` and `app.js` work together.
- **Prompt I gave:**
  > "Explain the project structure of this NestMate MERN project. Then explain how server/src/server.js and server/src/app.js work together: what each file does, why they are separate files, what each middleware in app.js (helmet, cors, express.json, morgan) does, and how the env/.env file gets loaded."

### Attempt 1: before the project was a git repository (Code0 was wrong)
- Screenshot: `docs/screenshots/code0/code0-1.png` (the prompt and Code0's search steps: *"Searched CodeZero for helmet|morgan|dotenv|nestmate"*, *"Listed the repositories"*).
- Code0 gave a confident answer with code snippets for `app.js` and `server.js`. It later reported: *"Ishita Project is not a git repository, so Code Zero cannot index it."* It had never read our files. *(Its code screenshots were accidentally overwritten by the attempt 2 screenshots. The comparison below records what it showed.)*
- **What I verified independently:** I compared each snippet against the real files, line by line:

  | Code0 said | Actual code in the project |
  |---|---|
  | `import express from 'express'` (ES modules) | `const express = require('express')`. The server uses **CommonJS** |
  | `import 'dotenv/config'` (loads a default `.env`) | `require('dotenv').config({ path: path.join(__dirname, '..', '..', 'env', '.env') })`. It loads the **shared `env/.env`** file |
  | `await connectDB(process.env.MONGO_URI)` | There was **no database connection yet**, and the variable is named `MONGODB_URI` |
  | `app.use(express.json())` | `express.json({ limit: '100kb' })`. A body size limit is set |
  | `export default app` | `module.exports = app` |

- **Rejected:** all of its code snippets. Code0 produced a **generic Express template** and presented it as our code. Its conceptual explanations (why the files are split, what each middleware does) were correct.

### Attempt 2: after `git init` (Code0 was right, and found a real issue)
- Screenshots: `code0-2.png` (project structure), `code0-3.png` (how `server.js` and `app.js` work together).
- This time Code0 cited real line numbers (`server.js:5`, `app.js:11–14`), described our actual folder layout, and correctly said *"E, R and N are in place, but M is not yet"*, meaning there was no MongoDB connection in Phase 0.
- **Useful findings it made:**
  1. **The order of imports matters:** `app.js` read `process.env.CLIENT_URL` at import time, so if `require('./app')` ran before dotenv loaded, the value would be `undefined`.
  2. **A misleading comment:** our comment said CORS means *"only our React app may call the API"*. That overstates it. CORS is enforced by **browsers**; Postman or curl can still call the API, so CORS is not a replacement for login checks.
- **What I verified independently:** I opened `server.js` and `app.js` and confirmed the line numbers and both findings. Then I called the API with curl (no browser), and it responded, which proves finding 2.
- **What I changed (in Phase 1):**
  - Finding 1 → all settings now come from `server/src/config/env.js`, which loads `env/.env` once and is imported first, so import order can no longer break it.
  - Finding 2 → rewrote the comment in `app.js`: *"CORS tells the BROWSER which websites may read our responses… tools like Postman or curl ignore CORS, so this is not a replacement for login checks."*
- **Outcome / lesson:** Code0 is only as good as the context it can see. Without the index it guessed. With the index it gave accurate, line-referenced feedback that led to two real improvements.

---

## Activity 2: Security review of the authentication flow
- **Date/phase:** 17 Dec 2026, after Phase 2 (fixes applied at the start of Phase 4)
- **Code0 feature & mode:** Lead agent → handed the task to the **Security Reviewer** specialist (agent team). The lead agent then checked each finding against the code. The prompt was run twice, and both reports agreed.
- **Prompt I gave:**
  > "Do a security review of the authentication flow in the server: server/src/controllers/auth.controller.js, server/src/middleware/requireAuth.js, server/src/middleware/rateLimit.js, server/src/middleware/errorHandler.js, server/src/models/User.js and server/src/validators/auth.schema.js. Check password hashing, JWT creation and verification, what data is returned to the client, user enumeration, rate limiting, and error messages that could leak information. List each finding with severity, file and line, and a suggested fix."
- **Screenshots:**
  - `code0-4.png`: the prompt, and Code0 bringing in the Security Reviewer, which read 13 files.
  - `code0-5.png`: first report, 4 Medium + 4 Low findings.
  - `code0-6.png` / `code0-7.png`: second run, 11 findings ranked.
  - `code0-8.png`: "What's sound" and "Not covered".
- **What Code0 confirmed is sound:**
  - bcrypt hashing (cost 10).
  - The hash is never returned.
  - Tokens carry only the user id, expire, and the user is re-checked on every request.
  - Unknown fields are stripped, so there is no mass assignment or query injection.
  - The same login message for a wrong email and a wrong password.
  - CSRF doesn't apply, because the token is sent in a header, not a cookie.
- **What I verified independently:**
  - Opened each file and line it cited; all line references were correct.
  - Checked that the real `JWT_SECRET` is 113 characters and not the template value (by measuring its length, without printing it).
  - After the fixes: restarted the server, logged in successfully, and checked that `/me` works with the token. A wrong email and a wrong password both return 401.

**Triage of every finding:**

| # | Finding (Code0) | Severity | Decision | What was done |
|---|---|---|---|---|
| 1 | The startup check only rejects `PASTE_` values, so the example secret `change_me_to_a_long_random_string` from `.env.example` would be accepted. Anyone who knows it could forge tokens | Medium | ✅ **Fixed** | `config/env.js` now refuses a `JWT_SECRET` that starts with `change_me` or is shorter than 32 characters |
| 2 | `trust proxy` is not set. Behind Render's proxy all users share one IP, so they share one rate limit | Medium | ✅ **Fixed** | `app.js`: `app.set('trust proxy', 1)` in production |
| 3 | `NODE_ENV` defaults to `development`, so a deployment that forgets it would send raw error messages to clients | Low | ✅ **Fixed** | The default is now `production` (safe). The local `env/.env` sets `development` explicitly |
| 4 | **Timing-based user enumeration:** login skips bcrypt when the email doesn't exist, so it answers faster | Low | ✅ **Fixed** | `auth.controller.js` now compares against a dummy hash when there is no user, so both cases do the same work |
| 5 | `jwt.verify` doesn't pin the algorithm | Info | ✅ **Fixed** | `requireAuth.js`: `jwt.verify(token, secret, { algorithms: ['HS256'] })`. One line, defence in depth |
| 6 | `.gitignore` covers `env/.env` but not variants like `.env.production` | Note | ✅ **Fixed** | Added `.env.*` (with `!.env.example` still allowed) |
| 7 | User enumeration via register: an existing email returns `409 EMAIL_TAKEN` | Low | 📄 **Limitation** | A sign-up form has to tell the user the email is taken. Hiding it needs email verification, which is out of scope. Documented in the README |
| 8 | Rate limit is per IP and in memory, so rotating IPs can keep guessing one account | Low | 📄 **Limitation** | Fine for one server. Production would use a shared store (Redis) and per-account lockout |
| 9 | Tokens can't be revoked; a stolen token works for 7 days | Low | 📄 **Limitation** | Stateless JWT trade-off. Production: shorter tokens + refresh tokens, or a deny-list |
| 10 | Token kept in `localStorage` is exposed to XSS | Note | 📄 **Limitation** | Already a documented trade-off in the design doc. Production: httpOnly cookie |
| 11 | Email/phone ownership is never verified; common passwords like `password1` are allowed | Info | 📄 **Limitation** | Out of scope (no email/OTP verification in the MVP) |
| 12 | bcrypt ignores anything past 72 bytes (64 non-ASCII characters can exceed that) | Info | ❌ **Rejected** | No real impact: a 64-character password is still extremely strong. Not worth extra code |

- **Outcome:** 6 small, real improvements in about 15 lines of code. Every other finding has a written reason. Code0 was most useful at spotting **deployment** risks (template secret, proxy, `NODE_ENV`) that local testing would never show.

---

## Activity 3: Tracing the "Show contact" flow (frontend → backend → database)
- **Date/phase:** 17 Dec 2026, after Phase 3
- **Code0 feature & mode:** Chat, code tracing across the whole repository
- **Prompt I gave:**
  > "Trace what happens, file by file and function by function, when a logged-in user clicks "Show contact" on a listing page. Start at client/src/components/listings/ContactPanel.jsx and follow the request through the axios client and interceptors, the Express route, middleware and controller, the MongoDB update, and back to what the UI shows. Also explain what happens if the token has expired."
- **Screenshots:** `code0-9.png` (the prompt), `code0-10.png` (the step-by-step trace), `code0-11.png` (expired token + edge cases).
- **What Code0 produced:**
  - A step-by-step trace with correct file:line references: `ContactPanel.jsx:39 showContact()` → `listings.api.js:8 getContact()` → `client.js:12` request interceptor (adds the Bearer token) → `app.js` middleware (helmet, cors, json, morgan) → `routes/index.js` → `listing.routes.js` → `requireAuth` → `getListingContact`.
  - It also covered the order of UI states in `ContactPanel` (filled → guest → owner → button), and the expired-token path: `TokenExpiredError` → `errorHandler` 401 → response interceptor → `/login?next=/flats/<id>`.
- **What I verified independently:** compared the trace with the 6 steps in `docs/BUILD_LOG.md` (Phase 3) and opened each cited line. All matched. I also confirmed its claim that `contactReveals` is not incremented for the owner (`listing.controller.js`, the `isOwner` check).
- **Edge cases Code0 raised, and my decisions:**

  | Edge case | Decision |
  |---|---|
  | **Reveals can be inflated:** the same user clicking again (after a reload) counts again | 📄 Limitation. Counting unique viewers would need a list of who revealed. Future scope |
  | **Logging out in another tab:** this tab still thinks it is logged in, and the next click shows "Please log in to continue" instead of redirecting | 📄 Limitation. Rare, and the message is still clear. A fix would listen for the browser's `storage` event |
  | An error toast may flash just before the redirect to login | ❌ Accepted as is. Harmless and cosmetic |
  | The owner check on the server is a "backstop", because the UI already hides the button from owners | ✅ Intentional. **Never trust the client**; the server must enforce rules even if the UI does too |

- **Outcome:** Code0's trace is accurate enough to reuse in the README's architecture section. It also turned three edge cases into documented limitations.

---

## Activity 4: Reviewing the test suite for missing edge cases (found 2 real bugs)
- **Date/phase:** 17 Dec 2026, end of Phase 5 (testing)
- **Code0 feature & mode:** Chat. Code0 read `listings.test.js`, then searched and read 14 source files (routes, controllers, validators, models) to compare what is tested with what the code does.
- **Prompt I gave:**
  > "Read server/tests/listings.test.js and suggest edge cases that aren't tested yet"
- **Screenshots:** `code0-12.png` (the prompt, the files it read, and the two "likely bugs"), `code0-13.png` (the remaining gaps, grouped by permissions, status/refresh, update/delete).
- **What Code0 produced:** two **likely bugs** found by reading the code (it said clearly that it had not run anything), plus about 12 untested cases.

### The two bugs. Both were reproduced before fixing
| # | Code0's claim | How I confirmed it | Fix | Regression test |
|---|---|---|---|---|
| 1 | **Deleting another user's photos.** `publicId` is accepted as the client sends it and is shown in public listing responses. User B can create a listing with user A's `publicId`, delete that listing, and A's photo is removed from Cloudinary | A throwaway test: A creates a listing; B copies A's `publicId` from the public detail page into B's own listing and deletes it. The (fake) Cloudinary service was called with **A's** photo id. **Confirmed** | Uploads now go into a per-user folder `nestmate/<userId>/`. Create and update only accept photos from the user's own folder, photos already on that listing, or seed photos with an empty `publicId`. Otherwise **400 INVALID_IMAGE** (`checkPhotosBelongToUser` in `listing.controller.js`) | "a user cannot use (and so delete) another user's photo", plus "editing a listing can still keep its existing photos" |
| 2 | **`availableFrom: null` on update.** `z.coerce.date` turns `null` into 1 January 1970, and updates have no past-date check, so `PUT {"availableFrom": null}` returns 200 | Sent exactly that request in a test: **200**, and the date became `1970-01-01`. **Confirmed**. (`0` did the same) | A `dateField` in `listing.schema.js` accepts only a string or a Date before converting, so `null`, numbers and `""` give **400** | "availableFrom: null (or a number) on update → 400, not 1 January 1970" |

- **After the fixes:**
  - `npm test`: **55 passed** (was 52).
  - The Postman collection against the real API: 31 requests, 61 assertions, 0 failures.
  - Photos uploaded from the website already arrive in the right folder, because the server sets it, so the frontend needed no change.

### The other suggestions, and my decisions
| Suggestion | Decision |
|---|---|
| A non-owner calling `PATCH /status`, `/refresh` or `DELETE` → 403 | ✅ Already safe: all four routes use the same `findOwnedListing()` helper, and the `PUT` case is tested. Noted as a test to add if time allows |
| No token on `PUT`/`PATCH`/`DELETE`/`/mine` → 401 | ✅ Same `requireAuth` middleware as the tested routes. Low risk |
| `PUT` with `owner`, `views`, `status`… must be ignored | ✅ Zod removes unknown fields. Covered for create; the same schema is used for update |
| Refreshing a filled listing → 409; reopening shows it again | ✅ Checked in the browser in Phase 4 (*Mark filled* → *Reopen*) |
| Cloudinary failing during `PUT`/`DELETE` should still return 200 | ✅ Already handled by `safeDeleteImages` (best effort) |

- **Outcome / lesson:** this was Code0's most valuable contribution. The project had a **cross-user data-loss bug** that 52 passing tests didn't catch, because the tests only checked what we *thought* of. Code0 read the code from an attacker's point of view. Every claim was still reproduced before anything was changed.
