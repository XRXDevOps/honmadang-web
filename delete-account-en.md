---
title: Delete your Honmadang account
permalink: /delete-account-en
layout: page
lang: en
other: delete-account
---

# Delete your Honmadang account and data

Game: Honmadang · Operator: XRX STUDIO, Inc.

## On the start page (fastest)

1. Open the Honmadang start page in the browser you play in.
2. Click **Delete Account** and confirm in the window that opens.
3. Your account is deleted immediately. It is gone on your other devices too. You can delete both guest accounts and accounts that use Google.

If you started with or linked Google, you can also sign in with the same Google account on the start page in another browser and delete your account there.

You cannot delete your account during a match. Please try again after the match ends.

## If you use a Google account

- When you delete your account, the data we received from Google (Google account ID, email address, name, profile photo URL) is deleted with it. There is no feature to unlink Google on its own.
- Your Google account itself is not deleted.
- We cannot remove the Honmadang connection shown in your Google Account settings. Please find Honmadang under "Third-party apps & services" in your Google Account and remove it yourself.
- Removing only the connection at Google does not delete your Honmadang account. Please also use **Delete Account** as described above.
- If you start again with the same Google account after deletion, a new account is created. Your old cards, match history and currencies do not come back.

## By email (if you cannot use the start page)

Email {{ site.support_email }} with:

- Your nickname and tag number (for example, Madangkkun#1234).
- If you started with or linked a Google account: please send the email **from that Google email address**. We check that the sender address matches the Google email address stored in the account before we delete it.
- If you play as a guest: please delete on the start page first if you can. Otherwise include your nickname, tag number, and the date and time you last played. We do not delete an account based on a nickname alone.

We process requests within 7 days, and no later than 30 days, and tell you when it is done.

## What is deleted

Your account (sign-in data and data received from Google), profile (nickname, tag number, picture, title), owned cards, decks, currency (Yeopjeon), reward, draw and puzzle records, rank and progress records, and replay data of your matches.

## What is kept

| Data | How long | Why |
|---|---|---|
| Results of matches against other players (in your opponent's history) | Until the opponent deletes their account | To keep the opponent's record and rating. Your account, nickname, tag, picture and deck are removed and shown as "Departed Madangkkun" |
| Game server error logs and access logs | 30 days | Pseudonymous only, with no IP addresses. Deleted after 30 days |
| Access logs of our providers (Supabase, Cloudflare, GitHub) | 1 day at Supabase; under each company's own policy at Cloudflare and GitHub | They may contain your IP address. We cannot delete them ourselves |
| Database backups | Within 30 days | Data left in daily backups (including data received from Google) is also deleted within 30 days |
| Sign-in logs (account ID, IP address, browser type; if you use Google, also email address, name and Google account ID) | 1 day | To block unauthorized access and check sign-in errors. Deleted after this period |
| Temporary data from a Google sign-in you stopped partway | No set period | If you do not finish signing in, the record may remain for some time. It soon can no longer be used to sign in |
| Deletion marker (an encrypted form of your account ID) | Kept | To confirm that the account was deleted, and to delete again any data restored from a backup. It holds no nickname or other data |

- When you delete your account on the start page, the sign-in data in that browser is removed too. Puzzle records and settings left in your browser's storage, and sign-in data left in other browsers, are removed when you clear this site's data in your browser settings.
- If you leave a guest account and switch to a Google account, the data of that guest account on our servers is not deleted automatically. If you want it deleted, use **Delete Account** first or ask us by email.
- Deleted accounts cannot be restored, and remaining currencies are lost.

You can also ask us to delete only part of your data by the same email.

[Earlier version (2026-12-24)](delete-account-20261224-en)
