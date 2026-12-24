---
title: Honmadang Privacy Policy
permalink: /privacy-20261224-en
layout: page
lang: en
other: privacy-20261224
---

**This is an earlier version that applied until 2026-12-30.** [Read the current version](privacy-en)

# Honmadang Privacy Policy

> **Changes on 2026-12-31.** This policy changes on 2026-12-31. Google sign-in is opening, so we have updated what we receive from players who use Google (Google account ID, email address, name, profile photo URL) and how to delete it. We have also added usage statistics that do not identify anyone to the reasons we use data, and described the sign-in logs kept when you use Google. You can keep using your guest account just as you do now. [Read the new policy](privacy-next-en) · Contact: {{ site.support_email }}

<!-- -->

> **We corrected statements that did not match the facts (2026-12-24).** How we handle data has not changed.
>
> - Where IP addresses are kept: not in the logs of our own game servers. They are kept in sign-in session data and sign-in logs, and may also be kept in the access logs of the providers that handle our traffic (sections 1 and 2).
> - When sign-in session data is deleted: it does not expire on its own and stays until you delete your account (section 2).
> - Missing items: we added the browser type in sign-in session data, and the sign-in logs kept for 1 day (sections 1 and 2).

Effective: 2026-12-24 · Operator: XRX STUDIO, Inc. · Contact: {{ site.support_email }}

## 1. What we collect and why

| Data | When | Why |
|---|---|---|
| Account identifier (guest account ID) | Automatically on your first visit | To create your account and let you continue playing |
| Nickname, tag number (#1234), profile choices (profile picture, title, and cosmetics such as card backs and profile frames) | When you set your profile | To show you to opponents and on leaderboards |
| Game data: owned cards, decks, currency balances and their history, draw, disenchant and craft history, puzzle records (attempt times, attempt counts, results, and solving steps), rewards | While you play | To run the game, keep records of random-item draws, and handle support requests |
| Match data: in-match actions (cards played, attacks, turn ends, and so on), opponent, result, turns, start and end time, rating change, decks, replay data | When you play a match | Match history and ranking, cheating checks, bug fixing |
| Sign-in session data (including IP address and browser type) | When you sign in | Keeping you signed in, blocking unauthorized access |
| Sign-in log: time of sign-in, sign-in renewal and account deletion, account ID, IP address, browser type (guest accounts too) | When you sign in, your sign-in is renewed, or you delete your account | Blocking unauthorized access, checking sign-in errors |
| Consent record: time of consent, terms version | When you agree on your first visit | Proof of consent |
| (Only if you link a Google account; linking is coming soon) Google email, name, profile photo URL, Google account ID | When you link | Account linking and recovery, identity checks |

- We do not separately collect device model, device IDs, advertising IDs, precise location, or contacts. Information your browser sends automatically when it connects (IP address, browser type) is used to deliver the game files, keep you signed in and protect our servers. The logs of the game servers we run do not contain IP addresses. IP addresses are kept in sign-in session data and sign-in logs, and may also be kept in the access logs of the providers that handle our traffic (Supabase, Cloudflare, GitHub). Operating system, device type, and country are used only for the visit statistics below.
- The game is free and has no payment feature, so we collect no payment data.
- We also use IP addresses to block abusive traffic, but for that purpose only briefly, in server memory.
- There is no chat. In-match emotes are not stored.
- We do not show ads.
- Visit statistics: we use Cloudflare Web Analytics to see whether the game page opens properly and how many visits it gets. It collects the page address (without anything after the question mark), the referring page, browser, operating system and device type, country, and page loading times. We do not link these statistics to game accounts. Cloudflare states that it does not use cookies or browser storage for these statistics and does not identify or track individual visitors. You can block it in your browser, and the game will still work.
- This data is processed by Supabase (authentication and database) and by match servers we run ourselves. They process: account identifiers and authentication data, nickname and profile choices (including cosmetics), decks and cards, match actions and results, puzzle attempt times, counts, results, and solving steps, in-game currency and reward records, and connection IP addresses and times.

### Browser storage (cookies and similar)

- The game stores your sign-in state, settings and puzzle records in your browser's storage (such as local storage). Decks are stored only on our servers, and puzzle records are also stored on our servers. We do not use cookies for advertising or tracking.
- You can clear or block this storage in your browser settings. Clearing it signs you out, and an unlinked guest account may not be recoverable. Blocking it may stop the game from working.
- Server error logs use a pseudonym that changes each time the server restarts, instead of your account ID.
- So that a dropped match can continue, the match server keeps a recovery file for each match in progress (both players' account IDs, nicknames, profile choices, cosmetics and rank status, decks, and actions and result of the match). For matches that end normally, the file is deleted after the result is saved to the database. For matches whose result could not be saved or that were interrupted, the file is kept for up to 30 days to investigate the cause, then deleted.

## 2. How long we keep it

- Account and game data: kept in the database until you delete your account. This includes match results (opponent, win or loss, how the match ended, number of turns, start and end times, match type, score and tier change, and the nickname, player number, profile choices, cosmetics and deck name used in that match), your cards, decks and currency balances, and your rank, progress and reward records. Game records from the Open Beta may be reset at the official launch; if they are, those records are deleted (Terms of Service, section 6).
- Match replays (actions during a match), card lists of decks recorded in match results, currency change records, draw, Soul Pouch and exchange records, and puzzle submissions and attempts are, for now, also kept in the database until you delete your account. If we set rules to move or delete older records, we will update this policy and announce it first.
- When you delete your account, your data is deleted from the database right away. Sign-in logs, provider access logs and backups remain as described below. We also keep an encrypted form of your account ID as a deletion marker, to confirm the deletion and to delete again any data restored from a backup.
- Sign-in logs: not written to our game database. They are kept only in Supabase's log service for 1 day, then deleted. They stay for that 1 day even if you delete your account.
- Game server access and error logs: kept under a pseudonym instead of your account ID, without IP addresses, for 30 days, then deleted.
- Provider access logs: Supabase keeps its logs for 1 day. Cloudflare and GitHub keep their logs under their own policies, and we cannot delete them ourselves.
- Match recovery files: deleted after the result is saved for matches that end normally; kept up to 30 days for investigation, then deleted, for matches whose result could not be saved or that were interrupted.
- Database backups: made daily and deleted within 30 days. If you delete your account, your data in backups is also gone within 30 days.
- Visit statistics: kept by Cloudflare, which reduces the data to about 10% after 7 days. We can view statistics for the past six months.
- Sign-in session data (including IP address and browser type): kept until you delete your account. If you only clear your browser's storage, the session data on the server stays until you delete your account.

## 3. Service providers

We do not sell or share your personal data. We use these providers to run the game. We run the match servers ourselves; they are located in Incheon, Korea.

| Provider | Task | Location |
|---|---|---|
| Supabase Inc. | Authentication and database | Seoul, Korea |
| Cloudflare, Inc. | Delivering the game files, relaying traffic between the game and the match servers (Cloudflare Tunnel), handling encrypted connections, processing connection IP addresses, visit statistics (Cloudflare Web Analytics) | US company; Cloudflare's global network |
| GitHub, Inc. | Delivering the start page, legal pages and news pages (web hosting, GitHub Pages), processing connection IP addresses | United States |

These providers are foreign companies. Our database is in Seoul, Korea, and data may be accessed from abroad for their operations and security.

**International transfer**: We are a US corporation, so our processing of your personal data is a transfer to the United States. All data listed in section 1 is transferred through server communication while you use the game, and processed for the periods in section 2. It is stored in Korea (Supabase Seoul and the match servers in Incheon), and we and the providers in section 3 access it for operations and security. If you do not want this transfer, you can delete your account, but you will then be unable to use the game.

**Services we use alongside the game**: if you link a Google account (linking is coming soon), Google sign-in by Google LLC (account ID and authentication token). This data is processed at Google's locations under Google's privacy policy.

## 4. Your rights

You can view, correct, or delete your data, or ask us to stop processing it. In the game, edit your nickname and profile in My Profile, and delete your account with **Delete Account** on the Honmadang start page. Outside the game, see [Delete your account](delete-account-en) or email {{ site.support_email }}.

## 5. Children

Honmadang is not for children under 14. On your first visit you must agree to the Terms and this Privacy Policy and check "I am 14 or older" before you can start. We do not ask for your date of birth; the server records only the time of consent and the terms version. If we learn we have collected data from a child under 14, we delete it right away.

## 6. Security

All traffic between the game page and our servers is encrypted (HTTPS, WSS). Database access is limited to the people who need it. Data stored in the database uses Supabase's encryption. Server error logs use pseudonyms instead of account IDs. Match recovery files are deleted right after the result is saved, or within 30 days for matches whose result could not be saved or that were interrupted.

## 7. Contact

Privacy officer: Jang Jiyoung, Development Lead, {{ site.support_email }}.
XRX STUDIO, Inc. · a corporation organized under the laws of Delaware, USA · Founder PARK SUNG JOON · 2810 N Church St STE 89944, Wilmington, DE 19802, USA · Tel +1 (302) 246-7609

## 8. Changes

We announce changes on the start page, the news page and this page 7 days before they take effect, or 30 days before if a change is less favorable to you.
