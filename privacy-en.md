---
title: Honmadang Privacy Policy
permalink: /privacy-en
layout: page
lang: en
other: privacy
---

# Honmadang Privacy Policy

Effective: 2026-12-31 · Operator: XRX STUDIO, Inc. · Contact: {{ site.support_email }}

XRX STUDIO, Inc., a Delaware corporation ("we"), runs Honmadang ("the game"), a game played in a web browser on PC or mobile, and handles your personal data as described below.

## 1. What we collect and why

| Data | When | Why |
|---|---|---|
| Account identifier (Honmadang account ID) | Automatically when you first start, as a guest or with Google | To create your account and let you continue playing |
| Nickname, tag number (#1234), profile choices (profile picture, title, and cosmetics such as card backs and profile frames) | When you set your profile | To show you to opponents (and on leaderboards once they open) |
| Game data: owned cards, decks, currency balances and their history, draw, disenchant and craft history, puzzle records (attempt times, attempt counts, results, and solving steps), rewards | While you play | To run the game, keep records of random-item draws, and handle support requests |
| Match data: in-match actions (cards played, attacks, turn ends, and so on), opponent, result, turns, start and end time, rating change, decks, replay data | When you play a match | Match history and ranking, cheating checks, bug fixing |
| Sign-in session data (including IP address and browser type) | When you sign in | Keeping you signed in, blocking unauthorized access |
| Consent record: time of consent, terms version | When you agree on your first visit | Proof of consent |
| (Only if you start with or link a Google account) Google account ID, email address, name, profile photo URL | When you start a new account with Google, link Google to your guest account, or sign in with Google again | Sign-in, account verification and recovery |
| Sign-in log: time of sign-in, sign-in renewal, linking and account deletion, account ID, IP address, browser type (guest accounts too); if you use Google, your email address and name; when you link, your Google account ID | When you sign in, your sign-in is renewed, you link, or you delete your account | Blocking unauthorized access, checking sign-in errors |
| Usage statistics: totals made from the game and match data above (such as daily players and returning players), and the number of players online | While we run the game | Usage statistics for running the service (totals that do not identify anyone) |

### When you start with or link a Google account

- You sign in on the start page, before you enter the game. You can start as a guest, start a new account with Google, or link Google to the guest account you already use. Linking does not change your cards, match history or currencies.
- A Google account already used by another Honmadang account cannot be linked to your current guest account. In that case you can choose to keep using the guest account or switch to the account that uses that Google account. If you leave a guest account and switch to a Google account, that guest account cannot be recovered; the start page warns you and asks you to confirm first (Terms of Service, section 3).
- Using Google is optional. If you keep playing as a guest, we do not receive the Google account data above.
- We ask Google only for the basic information needed to sign in (openid, email, profile). We do not receive anything else, such as your contacts or Drive files.
- We do not show the data we receive from Google to other players, and we do not use your Google name as your nickname.
- There is no feature to unlink Google on its own. When you delete your account, the linked Google data is deleted with it (section 2).

### Other things to know

- We do not separately collect device model, device IDs, advertising IDs, precise location, or contacts. Information your browser sends automatically when it connects (IP address, browser type) is used to deliver the game files, keep you signed in and protect our servers. The logs of the game servers we run do not contain IP addresses. IP addresses are kept in sign-in session data and sign-in logs, and may also be kept in the access logs of the providers that handle our traffic (Supabase, Cloudflare, GitHub). Operating system, device type, and country are used only for the visit statistics below.
- The game is free and has no payment feature, so we collect no payment data.
- We also use IP addresses to block abusive traffic, but for that purpose only briefly, in server memory.
- There is no chat. In-match emotes are not stored.
- Server error logs use a pseudonym that changes each time the server restarts, instead of your account ID.
- So that a dropped match can continue, the match server keeps a recovery file for each match in progress (both players' account IDs, nicknames, profile choices, cosmetics and rank status, decks, and actions and result of the match). For matches that end normally, the file is deleted after the result is saved to the database. For matches whose result could not be saved or that were interrupted, the file is kept for up to 30 days to investigate the cause, then deleted.
- We make usage statistics by counting records we already hold, inside our database. The results are kept only as totals that do not identify anyone.
- To count players online, the server uses account IDs in memory for about one minute and does not save them to a file or database. The record we make every minute holds only the time and numbers (such as players online, match connections and matches in progress).
- We do not show ads.
- Visit statistics: we use Cloudflare Web Analytics to see whether the game page opens properly and how many visits it gets. It collects the page address (without anything after the question mark), the referring page, browser, operating system and device type, country, and page loading times. We do not link these statistics to game accounts. Cloudflare states that it does not use cookies or browser storage for these statistics and does not identify or track individual visitors. You can block it in your browser, and the game will still work.
- This data is processed by Supabase (authentication and database) and by match servers we run ourselves. They process: account identifiers and authentication data (including data received from Google if you use it), nickname and profile choices (including cosmetics), decks and cards, match actions and results, puzzle attempt times, counts, results, and solving steps, in-game currency and reward records, and connection IP addresses and times.

### Browser storage (cookies and similar)

- The game stores your sign-in state, settings and puzzle records in your browser's storage (such as local storage). Decks are stored only on our servers, and puzzle records are also stored on our servers. We do not use cookies for advertising or tracking.
- To keep you signed in, the start page stores your account ID, a sign-in token, whether you use Google, and the terms version and time of your consent in your browser. If you use Google, the sign-in token contains your email address, name, profile photo URL and Google account ID.
- If you signed in with Google, this data stays until you sign out, delete your account or clear your browser's storage. On a shared computer, please sign out on the start page when you finish playing. Guest accounts have no sign-out; the data stays until you delete your account or clear your browser's storage.
- While you visit Google's sign-in screen, temporary values used for checking (including your account ID and the terms version and time of your consent) are stored only in that tab. They are deleted as soon as you return, or when you close the tab if you do not return. We do not store Google's token in your browser.
- The start page does not use cookies. Google's sign-in screen follows Google's privacy policy.
- You can clear or block this storage in your browser settings. Clearing it signs you out, and an unlinked guest account may not be recoverable. Blocking it may stop the game from working.

## 2. How long we keep it

- Account and game data: kept in the database until you delete your account. This includes match results (opponent, win or loss, how the match ended, number of turns, start and end times, match type, score and tier change, and the nickname, player number, profile choices, cosmetics and deck name used in that match), your cards, decks and currency balances, and your rank, progress and reward records. Game records from the Open Beta may be reset at the official launch; if they are, those records are deleted (Terms of Service, section 6).
- Match replays (actions during a match), card lists of decks recorded in match results, currency change records, draw, Soul Pouch and exchange records, and puzzle submissions and attempts are, for now, also kept in the database until you delete your account. If we set rules to move or delete older records, we will update this policy and announce it first.
- Google account data (Google account ID, email address, name, profile photo URL): kept until you delete your account.
- When you delete your account, your account data, Google account data and game records are deleted from the database right away. Sign-in logs, temporary sign-in data, provider access logs and backups remain as described below, and results of matches against other players stay with your information removed, as described in [Delete your account](delete-account-en). We also keep an encrypted form of your account ID as a deletion marker, to confirm the deletion and to delete again any data restored from a backup.
- Deleting your account does not remove the Honmadang connection shown in your Google Account settings. You need to remove it yourself under "Third-party apps & services" in your Google Account. If you only remove the connection at Google, the data held by Honmadang is not deleted.
- Sign-in logs: not written to our game database. They are kept only in Supabase's log service for 1 day, then deleted. They stay for that 1 day even if you delete your account.
- Temporary sign-in data: while you sign in with Google, the sign-in progress and a temporary token from Google are stored briefly. They are deleted when sign-in finishes. If you stop partway, this data soon can no longer be used to sign in, but the record may remain for some time and may not be deleted with your account.
- Usage statistics: the numbers recorded every minute are kept for 30 days, then deleted. Totals such as daily players are kept only as numbers that do not identify anyone, for as long as we run the service.
- Game server access and error logs: kept under a pseudonym instead of your account ID, without IP addresses, for 30 days, then deleted.
- Provider access logs: Supabase keeps its logs for 1 day. Cloudflare and GitHub keep their logs under their own policies, and we cannot delete them ourselves.
- Match recovery files: deleted after the result is saved for matches that end normally; kept up to 30 days for investigation, then deleted, for matches whose result could not be saved or that were interrupted.
- Database backups: made daily and deleted within 30 days. If you delete your account, your data in backups is also gone within 30 days.
- Visit statistics: kept by Cloudflare, which reduces the data to about 10% after 7 days. We can view statistics for the past six months.
- Sign-in session data (including IP address and browser type): for accounts that use Google, kept until you sign out or delete your account; for guest accounts, kept until you delete your account. If you only clear your browser's storage, or if the connection drops while you sign out and the request does not go through, it may stay until you delete your account.
- If you leave a guest account and switch to a Google account: the data of that guest account on our servers is not deleted automatically. If you want it deleted, use **Delete Account** on the start page before you switch, or ask us by email.
- Electronic files are deleted so that they cannot be recovered.

## 3. Service providers

We do not sell or share your personal data. We use these providers to run the game. We run the match servers ourselves; they are located in Incheon, Korea.

| Provider | Task | Location |
|---|---|---|
| Supabase Inc. | Authentication (including handling Google sign-in and sign-in logs) and database | Seoul, Korea |
| Cloudflare, Inc. | Delivering the game files, relaying traffic between the game and the match servers (Cloudflare Tunnel, including sign-in tokens), handling encrypted connections, processing connection IP addresses, visit statistics (Cloudflare Web Analytics) | US company; Cloudflare's global network |
| GitHub, Inc. | Delivering the start page, legal pages and news pages (web hosting, GitHub Pages), processing connection IP addresses | United States |

These providers are foreign companies. Our database is in Seoul, Korea, and data may be accessed from abroad for their operations and security.

**International transfer**: We are a US corporation, so our processing of your personal data is a transfer to the United States. All data listed in section 1 (including data received from Google if you use it) is transferred through server communication while you use the game, and processed for the periods in section 2. It is stored in Korea (Supabase Seoul and the match servers in Incheon), traffic passes through Cloudflare's global network, and we and the providers in section 3 access it for operations and security. If you do not want this transfer, you can delete your account, but you will then be unable to use the game.

**Services we use alongside the game**: if you start with or link a Google account, we use Google sign-in by Google LLC (a US company). You move from the start page to Google's sign-in screen, and Google sends your account ID, email address, name, profile photo URL and an authentication token to Supabase's sign-in service. Google learns that you signed in to Honmadang. Data handled by Google is processed at Google's locations under Google's privacy policy.

## 4. Your rights

You can view, correct, or delete your data, or ask us to stop processing it. In the game, edit your nickname and profile in My Profile, and delete your account with **Delete Account** on the Honmadang start page. Your Google account data is deleted with it. Outside the game, see [Delete your account](delete-account-en) or email {{ site.support_email }}. If your account uses Google, we check that the email was sent from that Google email address before we delete it.

## 5. Children

Honmadang is not for children under 14. On your first visit you must agree to the Terms and this Privacy Policy and check "I am 14 or older" before you can start. If you start a new account with Google, or sign in with Google in another browser, we ask for this before you move to Google's screen. We do not ask for your date of birth; the server records only the time of consent and the terms version. If we learn we have collected data from a child under 14, we delete it right away.

## 6. Security

All traffic between the game page and our servers is encrypted (HTTPS, WSS). Database access is limited to the people who need it. Data stored in the database uses Supabase's encryption. Server error logs use pseudonyms instead of account IDs. Match recovery files are deleted right after the result is saved, or within 30 days for matches whose result could not be saved or that were interrupted.

## 7. Contact

Privacy officer: Jang Jiyoung, Development Lead, {{ site.support_email }}.
To report a privacy violation in Korea: Personal Information Infringement Report Center (privacy.kisa.or.kr, dial 118) or Personal Information Dispute Mediation Committee (kopico.go.kr, 1833-6972).

XRX STUDIO, Inc. · a corporation organized under the laws of Delaware, USA · Founder PARK SUNG JOON · 2810 N Church St STE 89944, Wilmington, DE 19802, USA · Tel +1 (302) 246-7609

## 8. Changes

We announce changes on the start page, the news page and this page 7 days before they take effect, or 30 days before if a change is less favorable to you.

[Earlier version (2026-12-24)](privacy-20261224-en)
