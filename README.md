<div align="center">

<img src="docs/readme/banner.svg" alt="NestMate: find a room in a flat you'll actually like" width="100%"/>

<br/>

![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node](https://img.shields.io/badge/Node.js_22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-0EA5E9?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)

![Tests](https://img.shields.io/badge/tests-55_passing-7FA88A?style=flat-square)
![Coverage](https://img.shields.io/badge/coverage-~89%25_lines-7FA88A?style=flat-square)
![Postman](https://img.shields.io/badge/Postman-31_requests_·_61_checks-FF6C37?style=flat-square&logo=postman&logoColor=white)
![Built with Code0](https://img.shields.io/badge/AI_pair-Code0-E2725B?style=flat-square)

[![Watch the demo video](https://img.shields.io/badge/▶%20Watch%20the%20demo%20video-E2725B?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/14EPBqXr85DKalmh2K9Ovnj8T9Yozqz_F/view?usp=sharing)

**[📸 Screenshots](#-screenshots--demo)** · **[✨ Features](#-features)** · **[🏗️ Architecture](#️-architecture)** · **[🚀 Run it](#-setup--installation)** · **[🤖 Code0 story](#-ai-development-experience-code0)**

</div>

---

## 🏠 About the project

> **The problem.** Every year, lakhs of students and young professionals move to Bangalore, Pune, Hyderabad and other cities for college or a first job. Finding a *room in a shared flat* usually means WhatsApp forwards, Facebook groups full of stale posts, and brokers who charge a month's rent. The details that really decide whether you'll be happy are buried in long messages or missing completely: *Is it veg-only? Are pets OK? Can I work from home? Is it female-only?*

> **The solution.** **NestMate** is a full-stack MERN web app that connects people who **have a spare room** with people **looking for one**, without a broker. Posters publish a structured listing in a 4-step form with real photos. Seekers filter by city, budget, BHK and *lifestyle* (food, pets, smoking, WFH, gender), then reveal the owner's number and **open WhatsApp in one tap**. Phone numbers are shown only to logged-in users, and listings can be marked *filled* so the feed stays fresh.

<table>
<tr>
<td align="center">🔍<br/><b>Search like you mean it</b><br/><sub>10 cities · rent range · BHK · lifestyle filters, all shareable in the URL</sub></td>
<td align="center">📸<br/><b>Real photos</b><br/><sub>Up to 5 per listing, stored on Cloudinary</sub></td>
<td align="center">💬<br/><b>One-tap WhatsApp</b><br/><sub>Pre-filled message: "Hi, I saw your listing on NestMate…"</sub></td>
<td align="center">🛡️<br/><b>Private by default</b><br/><sub>Numbers only for logged-in users; owners only can edit</sub></td>
</tr>
</table>

---

## ✨ Features

<details open>
<summary><b>🧭 For seekers (looking for a room)</b></summary>

| Feature | Details |
|---|---|
| **Browse & search** | Card grid with photo, rent, locality, BHK and lifestyle chips. Search by locality or title (debounced while you type) |
| **Smart filters** | City, min/max rent, BHK (multi-select), room type, furnishing, gender preference, food (veg-only / non-veg OK), pets, smoking, WFH-friendly, available-by date |
| **Sort & paginate** | Newest first · rent low→high · rent high→low, 12 per page |
| **Shareable searches** | Every filter lives in the URL (`/flats?city=Pune&pets=true`), so Back/Refresh/Share keep the results |
| **Flat details** | Photo gallery, all facts, amenities, "posted by" and "updated 2 hours ago" |
| **Contact the owner** | *Show contact* (login required) → number + **WhatsApp** and **Call** buttons. Logging in from that button brings you straight back to the same flat |
| **Mobile-first** | Filters open as a bottom sheet on phones; checked at 375 px wide |
</details>

<details open>
<summary><b>🏡 For posters (have a spare room)</b></summary>

| Feature | Details |
|---|---|
| **4-step listing form** | *The place → Lifestyle → Photos & contact → Review*, with a progress bar and checks on every step before you can go on |
| **Photo upload** | Up to 5 images (JPG/PNG/WEBP, 2 MB each), with previews; the first photo is the cover |
| **Review before publishing** | Summary with an *Edit* link for each section |
| **My listings dashboard** | Status, views and contact reveals for each listing; **Edit**, **Refresh** (move to the top, once per 24 h), **Mark filled / Reopen**, **Delete** (with a confirmation) |
</details>

<details open>
<summary><b>⚙️ Platform & quality</b></summary>

| Feature | Details |
|---|---|
| **Secure auth** | bcrypt-hashed passwords, JWT (7-day, HS256-pinned), rate-limited login/register, the same error for a wrong email and a wrong password (and the same response time) |
| **Validation everywhere** | Zod on every request + Mongoose rules in the database + friendly messages under each form field |
| **Ownership rules** | Only the owner can edit, refresh, fill or delete; listings can only use photos their owner uploaded |
| **Polish** | Page transitions, staggered cards, skeleton loaders, toasts, focus rings for keyboard users, and *reduced-motion* support |
| **Tested** | 55 Jest + Supertest tests on an in-memory MongoDB, plus a 31-request Postman collection |
</details>

---

## 🧰 Technologies used

| Layer | Technology | Why it was chosen |
|---|---|---|
| **Frontend** | React 19 + Vite 6 | Fast dev server, component-based UI |
| | React Router 7 | Pages, protected routes, filters stored in the URL |
| | Tailwind CSS 3 | A consistent design system (cream / terracotta / sage) without writing much CSS |
| | Framer Motion | Page transitions, hover lifts, scroll-in animations |
| | axios · react-hot-toast · lucide-react | API client with interceptors · notifications · icons |
| **Backend** | Node.js 22 + Express 5 | REST API; Express 5 forwards async errors automatically |
| | Mongoose 9 | Schemas, validation, indexes |
| | Zod 4 | Request validation with clear, per-field messages |
| | jsonwebtoken · bcryptjs | Stateless login · password hashing |
| | helmet · cors · express-rate-limit | Security headers · allowed origin · brute-force protection |
| | Multer + Cloudinary | Image upload (in memory → cloud) |
| **Database** | MongoDB Atlas | Managed cloud database (free M0 cluster) |
| **Testing** | Jest · Supertest · mongodb-memory-server · Postman/Newman | Unit + integration tests without touching real data |
| **AI tooling** | **Code0** (VS Code extension) | Code explanation, security review, flow tracing, test-gap review ([details](#-ai-development-experience-code0)) |

---

## 🏗️ Architecture

<div align="center">
<img src="docs/readme/flow.svg" alt="Animated request flow between React, Express, MongoDB Atlas and Cloudinary" width="100%"/>
</div>

**Three-tier MERN app.** The React app talks to the Express API over HTTPS with a `Bearer` token. Every request passes through the same pipeline: *security headers → CORS → JSON body limit → rate limit (auth) → JWT check → Zod validation → controller → one error handler*. MongoDB stores users and listings; Cloudinary stores photos, and the database keeps only their URL and id.

### 🔄 What happens when you click "Show contact"

```mermaid
sequenceDiagram
    autonumber
    actor U as Seeker
    participant R as React (ContactPanel)
    participant A as axios client
    participant E as Express API
    participant M as MongoDB Atlas
    U->>R: clicks "Show contact"
    alt not logged in
        R-->>U: "Sign in to contact" → /login?next=/flats/:id
    else logged in
        R->>A: getContact(id)
        A->>E: GET /api/listings/:id/contact<br/>Authorization: Bearer token
        E->>E: requireAuth → verify JWT (HS256) → load user
        E->>M: find listing (+ owner name)
        alt listing filled
            E-->>R: 410 LISTING_FILLED
        else active
            E->>M: $inc contactReveals (skipped for the owner)
            E-->>A: { contactPhone, whatsappAvailable, ownerName }
            A-->>R: data
            R-->>U: number + WhatsApp + Call buttons
        end
    end
```

### 🗃️ Data model

```mermaid
erDiagram
    USER ||--o{ LISTING : posts
    USER {
        ObjectId _id
        string name
        string email "unique, lower-case"
        string passwordHash "bcrypt, never returned"
        string phone "Indian mobile"
    }
    LISTING {
        ObjectId owner FK
        string title
        string city "10 cities"
        string locality
        string bhk "1RK…4BHK+"
        string roomType "private | shared"
        string furnishing
        number rent
        number deposit
        date availableFrom
        object preferences "gender, food, pets, smoking, wfh"
        array amenities
        array images "1–5 × { url, publicId }"
        string contactPhone "hidden from public"
        string status "active | filled"
        number views
        number contactReveals
        date refreshedAt "drives 'newest first'"
    }
```

Indexes: `{status, city, rent}` for browsing · `{status, refreshedAt}` for "newest first" · `{owner, createdAt}` for *My listings*.

<details>
<summary><b>📡 REST API (14 endpoints)</b></summary>

| Method | Endpoint | Auth | What it does |
|---|---|---|---|
| GET | `/api/health` | No | API and database status |
| POST | `/api/auth/register` | No | Create an account → token |
| POST | `/api/auth/login` | No | Log in → token |
| GET | `/api/auth/me` | ✅ | The current user |
| GET | `/api/listings` | No | Browse with filters, sort, pagination |
| GET | `/api/listings/mine` | ✅ | My listings with stats |
| GET | `/api/listings/:id` | No | Details (no phone), counts a view |
| GET | `/api/listings/:id/contact` | ✅ | Reveal the phone, counts a reveal |
| POST | `/api/listings` | ✅ | Create a listing |
| PUT | `/api/listings/:id` | ✅ owner | Update (only the fields sent) |
| PATCH | `/api/listings/:id/status` | ✅ owner | `active` ↔ `filled` |
| PATCH | `/api/listings/:id/refresh` | ✅ owner | Move to the top (once per 24 h) |
| DELETE | `/api/listings/:id` | ✅ owner | Delete the listing and its photos |
| POST | `/api/uploads/images` | ✅ | Upload up to 5 images → Cloudinary |

Every error has one shape: `{ "success": false, "error": { "code": "NOT_OWNER", "message": "…", "details": [...] } }`
</details>

<details>
<summary><b>📁 Folder structure</b></summary>

```
NestMate/
├── client/                     React app (Vite)
│   └── src/
│       ├── api/                axios client + one file per resource
│       ├── components/
│       │   ├── common/         Field, Modal, Skeleton, ErrorBoundary, ProtectedRoute…
│       │   ├── layout/         Navbar, Footer, PageTransition
│       │   └── listings/       ListingCard, FilterPanel, ContactPanel, ImageUploader,
│       │                       ListingForm/ (4 steps + formData helpers)
│       ├── context/            AuthContext (login state)
│       ├── hooks/              useListings, useDebounce, usePageTitle
│       ├── pages/              Landing, Choose, Browse, Detail, Post, Edit, MyListings, Login…
│       └── utils/              constants, format, validators, contact (WhatsApp links)
├── server/                     Express API
│   ├── src/
│   │   ├── config/             env (fail-fast checks), db, cloudinary
│   │   ├── routes/ → middleware/ → controllers/ → models/
│   │   ├── validators/         Zod schemas
│   │   ├── services/           image.service (Cloudinary)
│   │   └── utils/              ApiError, buildListingFilter (pure, unit-tested)
│   ├── tests/                  Jest + Supertest (in-memory MongoDB, fake Cloudinary)
│   └── scripts/seed.js         3 demo users + 12 listings
├── env/                        .env (your keys) and .env.example
└── docs/                       build log, test checklist, Postman, screenshots
```
</details>

---

## 🚀 Setup & installation

**You need:** Node.js 20+ (built on 22), a free **MongoDB Atlas** cluster, and a free **Cloudinary** account.

```bash
# 1. Get the code
git clone <this-repo-url> nestmate && cd nestmate

# 2. Install everything (root + server + client)
npm run install-all

# 3. Add your keys
cp env/.env.example env/.env      # Windows: copy env\.env.example env\.env
```

Fill in `env/.env`. One file is shared by the server and the React app:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | Atlas → **Connect → Drivers**. Put the database name before the `?`: `…mongodb.net/nestmate?retryWrites=true…` |
| `JWT_SECRET` | 32+ random characters: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Cloudinary dashboard |
| `CLIENT_URL`, `VITE_API_URL`, `PORT`, `NODE_ENV` | Defaults in `.env.example` work locally |

> 🛡️ The server **refuses to start** if a key is missing, still a placeholder, or if `JWT_SECRET` is the example value or shorter than 32 characters. It tells you exactly which one.

```bash
# 4. (Recommended) add demo data: 3 users + 12 listings across 5 cities
#    ⚠️ This first deletes ALL existing users and listings
npm run seed
```

📘 A step-by-step guide for Windows, with a troubleshooting table, is in **[HOW_TO_RUN.md](HOW_TO_RUN.md)**.

---

## ▶️ Running the application

```bash
npm run dev        # API on http://localhost:5000  +  website on http://localhost:5173
```

| Demo account | Password | Has |
|---|---|---|
| `priya@nestmate.dev` | `Demo@1234` | 4 listings: Bangalore, Pune, Hyderabad |
| `rahul@nestmate.dev` | `Demo@1234` | 4 listings: Bangalore, Pune, Mumbai |
| `ananya@nestmate.dev` | `Demo@1234` | 4 listings: Bangalore, Hyderabad, Gurgaon |

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API and the website together |
| `npm run server` / `npm run client` | Starts just one of them |
| `npm run seed` | Wipes the database and loads the demo data again |
| `npm test` | **55 automated API tests** (in-memory MongoDB, fake Cloudinary; your data is never touched) |
| `npm run test:coverage --prefix server` | Coverage report (~89% of lines) |

**Postman:** import `docs/postman/NestMate.postman_collection.json` + `NestMate.postman_environment.json` → *Run collection* → **31 requests, 61 checks, all green**.

---

## 📸 Screenshots & demo

<div align="center">

<!-- DEMO VIDEO: replace PASTE_DRIVE_LINK_HERE (twice in this file) with the Google Drive link.
     In Drive: Share → General access → "Anyone with the link" → Viewer. -->
[![Watch the demo video](https://img.shields.io/badge/▶%20Watch%20the%20demo%20video-E2725B?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/14EPBqXr85DKalmh2K9Ovnj8T9Yozqz_F/view?usp=sharing)

<sub>About 6 minutes: UI walkthrough · live MongoDB Atlas data · a look at the code, tests and Code0</sub>

</div>

| | |
|:---:|:---:|
| <img src="docs/screenshots/UI/First%20Page.png" alt="Landing page" width="100%"/><br/>**Landing**: floating sample listings and a clear call to action | <img src="docs/screenshots/UI/Browse%20a%20flat.png" alt="Browse flats" width="100%"/><br/>**Browse flats**: filters sidebar and listing cards |
| <img src="docs/screenshots/UI/Browse%20a%20flat%20with%20city%20filter.png" alt="Browse with city filter" width="100%"/><br/>**Filtered**: *Hyderabad*, 3 flats found, lifestyle chips | <img src="docs/screenshots/UI/check%20a%20post%20and%20contact.png" alt="Flat details and contact" width="100%"/><br/>**Flat details**: gallery, facts and *Show contact* |
| <img src="docs/screenshots/UI/Create%20a%20listing.png" alt="Post a flat step 1" width="100%"/><br/>**Post a flat · Step 1**: the place | <img src="docs/screenshots/UI/Create%20a%20listing%20Lifestyle.png" alt="Post a flat step 2" width="100%"/><br/>**Step 2**: lifestyle and amenities |
| <img src="docs/screenshots/UI/Create%20a%20listing%20-%20photos%20and%20contact.png" alt="Post a flat step 3" width="100%"/><br/>**Step 3**: photos and contact | <img src="docs/screenshots/UI/create%20a%20listing%20review.png" alt="Post a flat review" width="100%"/><br/>**Step 4**: review with *Edit* links, then publish |

<!-- Optional animated GIFs (see docs/DEMO_GUIDE.md). Uncomment after recording:
<div align="center">
<img src="docs/readme/demo-browse.gif" width="49%" alt="Filtering flats"/> <img src="docs/readme/demo-contact.gif" width="49%" alt="Show contact to WhatsApp"/>
</div>
-->

---

## 🤖 AI development experience: Code0

**Code0** (a VS Code extension with chat, codebase indexing and specialist agents such as a *Security Reviewer*) was used as a **reviewer and second pair of eyes**, not as an autopilot. Every session followed the same loop:

```
 Ask a precise question  →  Code0 reads the indexed repo  →  I verify every claim in the code
        →  reproduce bugs before fixing  →  accept / fix / document as a limitation  →  log it
```

**What I gave Code0:** explaining unfamiliar wiring, adversarial reviews (security, missing tests) and tracing flows across many files.
**What I kept for myself:** design decisions, the final code, and the decision on every finding. Nothing was merged just because Code0 said so.

### 📊 At a glance

| | |
|---|---|
| Code0 sessions documented | **4**, with 13 screenshots |
| Findings triaged | **30+** (12 security · 4 flow edge cases · ~14 test gaps) |
| Real bugs found and fixed because of Code0 | **2**, including a **cross-user photo-deletion bug** |
| Security hardening shipped | **6** fixes (≈15 lines of code) |
| Times Code0 was confidently wrong | **1**: it invented code before the repo was indexed |

### 🛠️ 4 specific tasks where Code0 was used

<details open>
<summary><b>1 · Understanding the project wiring</b>: and catching Code0 making things up</summary>

- **Prompt:** *"Explain the project structure… how server.js and app.js work together, what each middleware does, and how env/.env gets loaded."*
- **Attempt 1:** Code0 answered confidently with **ES-module code that doesn't exist in this project** (`import express…`, `MONGO_URI`). The folder wasn't a git repo yet, so it couldn't index anything. I compared it with the real files line by line and **rejected every snippet**.
- **Attempt 2 (after `git init`):** accurate, with real line numbers. It found an **import-order risk** (settings read before `.env` loads) and a **misleading CORS comment**. Both were fixed by creating a single `config/env.js` and rewriting the comment.
- **Lesson:** an AI assistant is only as good as the context it can see, so verify before you trust it.
- 📷 `code0-1` … `code0-3`
</details>

<details open>
<summary><b>2 · Security review of authentication</b>: the Security Reviewer agent</summary>

- **Prompt:** a targeted review of 6 auth files: hashing, JWT, user enumeration, rate limiting, error leaks. Each finding with severity, file and line, and a fix.
- **Result:** 0 Critical/High. Of 12 findings: **6 fixed** (template JWT secret accepted, no `trust proxy` behind a host, unsafe `NODE_ENV` default, **timing-based user enumeration**, JWT algorithm not pinned, `.env.*` not ignored), **5 documented as limitations**, **1 rejected with a reason**.
- **Highlight:** Code0 spotted **deployment-only** risks that local testing would never show.
- 📷 `code0-4` … `code0-8`
</details>

<details open>
<summary><b>3 · Tracing "Show contact" end to end</b>: React → API → MongoDB</summary>

- **Prompt:** trace the click file by file, including the expired-token path.
- **Result:** an accurate trace with `file:line` references (it became the sequence diagram above), plus 4 edge cases: reveal counts can be inflated, logout in another tab, a toast flashing before the redirect, and the owner check as a backstop. Each was triaged and written up.
- 📷 `code0-9` … `code0-11`
</details>

<details open>
<summary><b>4 · Reviewing the test suite</b>: found 2 real bugs that 52 passing tests missed</summary>

- **Prompt:** *"Read server/tests/listings.test.js and suggest edge cases that aren't tested yet."*
- **Bug 1 (data loss):** a photo's `publicId` is public, so user B could reuse user A's photo in B's own listing, delete it, and **A's photo would be deleted from Cloudinary**. ✅ Reproduced, then fixed: uploads now go into a per-user folder, and the server only accepts photos the owner uploaded.
- **Bug 2:** `PUT { "availableFrom": null }` silently saved **1 January 1970**. ✅ Reproduced, then fixed with a stricter date validator.
- Both have regression tests (**52 → 55**). The other ~12 suggestions were checked against the code and triaged.
- 📷 `code0-12`, `code0-13`
</details>

<p align="center"><img src="docs/screenshots/code0/code0-12.png" alt="Code0 finding two likely bugs in the test review" width="70%"/></p>

📒 Full prompts, screenshots, the verification for each claim, and every accept/reject decision: **[CODE0_LOG.md](CODE0_LOG.md)**

---

## 🧪 Testing & quality

| Check | Result |
|---|---|
| **Automated API tests** (Jest + Supertest, in-memory MongoDB, mocked Cloudinary) | ✅ **55 / 55** in ~12 s, ~89% line coverage |
| **Postman collection** (Newman) against the real Atlas DB | ✅ 31 requests · 61 assertions · 0 failures |
| **Manual UI checklist** (desktop + 375 px mobile) | ✅ [docs/TEST_CHECKLIST.md](docs/TEST_CHECKLIST.md) |
| **Lint + production build** | ✅ ESLint 0 errors · `vite build` OK |
| **Do the tests catch bugs?** | Turning off the owner check makes a test fail immediately ✔️ |

<details>
<summary><b>🐞 Bugs found and fixed during development</b></summary>

| Bug | Cause | Fix |
|---|---|---|
| Another user's photos could be deleted | A client-supplied `publicId` was trusted | Per-user Cloudinary folders + ownership check *(found by Code0)* |
| `availableFrom: null` → 1 Jan 1970 | `z.coerce.date(null)` | Accept only strings or dates *(found by Code0)* |
| Login timing revealed which emails exist | bcrypt skipped for unknown emails | Compare against a dummy hash *(found by Code0)* |
| Editing only the rent reset amenities to `[]` | Zod defaults survive `.partial()` | Defaults only in Mongoose (on create) |
| Data went into a DB called `test` | No database name in the URI | `/nestmate` in `MONGODB_URI` + docs |
| Tests couldn't connect under Jest | The driver's dynamic `import('os')` | `runtimeAdapters: { os }` in the test setup |
| Buttons shifted under the mouse after *Mark filled* | A button disappeared | Keep it, just disabled |
</details>

---

## 🧭 Known limitations & future scope

| Today | Next step |
|---|---|
| JWT kept in `localStorage`, can't be revoked | httpOnly cookie + refresh tokens |
| Rate limit is per IP, in memory | Redis store + per-account lockout |
| No email/phone verification | OTP on sign-up |
| Views/reveals count every visit | Count unique viewers |
| Photos uploaded but never saved stay in Cloudinary | A nightly clean-up job |
| Planned | Saved searches & alerts, in-app chat, map view, verified-owner badge, deployment (Render + Vercel) |

---

<div align="center">

**Built with ☕, 🧡 and a healthy distrust of AI output by Ishita**
<!-- TODO: add LinkedIn / GitHub links -->

<sub>Development log for every phase: <a href="docs/BUILD_LOG.md">docs/BUILD_LOG.md</a> · Project overview PDF: <a href="docs/NestMate-Project-Overview.pdf">docs/NestMate-Project-Overview.pdf</a></sub>

</div>
