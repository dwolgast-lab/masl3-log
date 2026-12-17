# MASL 3 4th Official Log

**Author:** Dave Wolgast

## Recent Updates

## [v1.5.0-beta] - 2026-12-17 - Overtime, Shootout, Warnings & Break-Time Fouls

**2026-27 Season**
* **MASL2 Realignment:** Midwest (Beachtown FC, Chicago Mustangs, Iowa Demon Hawks, Iowa Raptors, OKC Certified Lions, Texas Spurs) and West (Chihuahua Savage, Fresno Valley Kings FC, Gricks TJ, Guadalajara Mariachis FC, Turlock Cal Express); East division teams removed.

**New Features**
* **Overtime Only When Tied:** Ending Q4 tied moves to OT; otherwise the game is marked **🏁 FINAL** (tap to reopen). OT is hidden from the quarter pickers until the game reaches it. Ending OT still tied explains the next step (shootout in the regular season, another OT in the playoffs).
* **Tiebreak Shootout:** Record each shootout kick (kicker, PK given, scored/missed); best of three then sudden victory, winner announced, kept separate from the game score, and printed on the PDF.
* **Warnings at a Glance:** The status bar lists each team's warnings, and a **Warnings** button (or tapping the bar) opens both teams' warnings with times and the Y-code a repeat brings.
* **Fouls on the Break Timer:** Quarter Break and Halftime timers show either team's foul table under a compact, still-running timer.

**Improvements**
* **Major Penalty (Y6)** is now also at the top of the Blue card list (same workflow, still recorded as Y6).
* **Foul Summary** can switch to the opponent's summary in place.
* **Preview builds** offer fictional demo games (pregame, mid-game, late Q3, Q4 tied) for testing; not shown in the live app.

---

## [v1.4.1-beta] - 2026-11-13 - Signature Lines on the PDF Worksheet

**New Features**
* **Official Signatures:** The exported PDF worksheet now ends with signature lines for the **Crew Chief** and the **4th Official**, with each official's name (from Officiating Crew) printed under the line. They sit at the bottom of the last page, and move to a new page if the game log reaches that space.

---

## [v1.4.0-beta] - 2026-11-13 - 2026-27 Season Teams, iPad & Offline

**2026-27 Season**
* **Realignment & New Teams:** Team lists updated for 2026-27. MASL and MASL3 are single-division; MASL2 is East / Midwest / West; MASLW is Great Lakes / Heartland / South. 17 new team entries (Chicago Mustangs in both MASL2 and MASLW) with logos and colors, three renames, new logos for Salisbury Steaks and Astras FC, and departed teams removed from the picker.

**New Features**
* **Offline & Home Screen Install:** Install to the iPad Home Screen and the app runs with no connection once opened online. The screen stays awake while a period or timer runs.
* **Automatic PPG Release** when a goal is logged with PP on, and the **Video Review outcome** is now recorded.

**Improvements & Fixes**
* iPad interface pass (44px touch targets, full dark mode, numeric jersey keypad); overtime time entry capped at 10:00; scanner on Claude Opus 5.5.
* Undo/Delete removes linked Y6 and blue-card-extension entries; second Shootout/PK warning escalates to Y12; timers survive iPad sleep; a corrupted save no longer blanks the app.

---

## [v1.3.0-beta] - 2026-06-23 - Head Coach From the Signature Line

**New Features**
* **Coach Signature Fallback:** When a head coach signs the bottom "Coach" / "Head Coach" line but isn't listed in Bench Staff, the scanner now reads that name and — if no one in bench staff is explicitly the head coach — imports the signer as **Head Coach** (demoting any first-row default so there's never two). Signature scribbles and the Referee line are ignored. Validated on a real MASL3 sheet (Reno DiStefano, who had only signed at the bottom).

---

## [v1.2.2-beta] - 2026-06-23 - Staff Role Mapping Tuned on Real Forms

**Improvements**
* **More Job Abbreviations Recognized:** Validated the scanner against eight real lineup sheets and tuned staff-role mapping — **"AS"** now maps to **Assistant Coach** and **"GM"** to **Manager**. "Owner" and other unrecognized jobs continue to fall back to **Other**. Added an internal local scan test harness (`scripts/scanLocal.mjs`) for validating field mapping against real sheets before deploying.

---

## [v1.2.1-beta] - 2026-06-23 - Staff Role Normalization

**Improvements**
* **Bench Staff Role Mapping:** Scanned "Job" values are now mapped to canonical roles much more reliably — **Head Coach** ("Head Coach", "HC", or a bare "Coach" in the first staff row), **Assistant Coach** ("AC", "Assistant Coach", "Asst. Coach", or a bare "Coach" below the first row), and **Trainer** ("Trainer", "AT", "Athletic Trainer"). The first staff member listed defaults to head coach when the text is bare/unrecognized; explicit labels are respected. Anything else falls back to **Other**.

---

## [v1.2.0-beta] - 2026-06-23 - Claude Vision Roster Scanning

**New Features**
* **Claude Vision Lineup Scanning:** Replaced the Google Cloud Document AI OCR pipeline with a Claude vision call that returns field-mapped roster JSON. The model reads the form's structure directly (number, position, name, Starters vs. Substitutes section) and returns it already mapped to the app's roster model, with `isGK` derived from the position column and `isStarter` from the section — so scanned data lands in roughly the right place and only needs minor correction.
* **League-Agnostic Extraction:** Handles the varying titles, headers, and row counts across MASL, MASL2, MASL3, and MASLW forms rather than being hard-coded to one layout.
* **Automatic Name-Order Normalization:** Normalizes free-form names to "Last, First" — comma-written names are preserved, and "First Last" names are reordered using common-given-name knowledge; hyphenated surnames and quoted nicknames are kept intact.

**Cleanup**
* Removed the `@google-cloud/documentai` dependency; added `@anthropic-ai/sdk` and `zod`. `.gitignore` now excludes `.env`.

---

## [v1.1.0-beta] - 2026-06-02 - Major Penalty Release Workflow & Code Refactor

**New Features**
* **Major Penalty (Y6) Release Workflow:** The Active Penalties board now fully supports the stoppage-based release mechanic for Y6 (Major Penalty) offenders. When a Y6 is logged, the offender's board entry displays **"Earliest: Q3 08:14"** (the calculated 7-minute minimum). Once the 7-minute minimum has elapsed, a green **Released** button appears. Tapping it opens the time keypad so the 4th Official can record the exact stoppage time. That time is stored as the official release timestamp and printed in the PDF "Time Out" column.
* **PDF & Event Log Time-Out Column:** The penalty time-out column now resolves in priority order: actual stoppage release time → PPG release time → calculated expiration.

**Improvements**
* **App.jsx Refactor:** Extracted penalty board and modal workflow handlers into dedicated custom hooks (`usePenaltyHandlers`, `useModalWorkflow`), reducing `App.jsx` by ~95 lines.

**Cleanup**
* Removed unused legacy `pdfEngine.js` and `glob` npm dependency.

---

## [v1.0.3-beta] - 2026-03-18 - Picker UI Polishing
**Bug Fixes & Tweaks**
* **Color Picker Clipping:** Adjusted the directional rendering of the custom color picker popover. It now explicitly opens upwards (`bottom-full`) to prevent it from being abruptly cut off by the `overflow-hidden` rule on the master setup card container.
* **Auto-Dismiss Workflow:** Added workflow smoothing to the color picker tool. The popover will now automatically close itself immediately after the user makes a Secondary Trim color selection, eliminating an unnecessary extra click.

---

## [v1.0.2-beta] - 2026-03-18 - Picker State Batching Fix
**Bug Fixes**
* **React State Clobbering:** Resolved a deep framework quirk where selecting a Primary Color from the custom dropdown failed to update the dashboard's background UI (leaving the preview box looking white/incorrect). The `TeamConfigCard` now utilizes a sequential `useEffect` state queue, forcing the application to securely save the Hex code, fully process the render cycle, and *then* save the text name, eliminating the race condition.

---

👉 **[View all previous release notes in CHANGELOG.md](./CHANGELOG.md)**

👉 **[User Guide is available in USERGUIDE.md](./USERGUIDE.md)**
