---
title: Delete your Honmadang account
permalink: /delete-account-20261224-en
layout: page
lang: en
other: delete-account-20261224
---

**This is an earlier version that applied until 2026-12-30.** [Read the current version](delete-account-en)

# Delete your Honmadang account and data

> **We corrected statements that did not match the facts (2026-12-24).** How we handle data has not changed.
>
> - "Pseudonymous only" is true only for the logs of our own game servers. The access logs of the providers that handle our traffic may contain your IP address.
> - We added provider access logs, and the sign-in logs kept for 1 day, to the "What is kept" table.

Game: Honmadang · Operator: XRX STUDIO, Inc.

## On the start page (fastest)

1. Open the Honmadang start page in the browser you play in.
2. Click **Delete Account** and follow the steps to confirm.
3. Your account is deleted immediately. Guest accounts can be deleted too.

You cannot delete your account during a match. Please try again after the match ends.

## By email (if you cannot use the start page)

Email {{ site.support_email }} with:

- Your nickname and tag number (for example, Madangkkun#1234).
- If you linked a Google account (linking is coming soon): the Google email you linked. We check that it matches the account.
- If you play as a guest: please delete on the start page first if you can. Otherwise include your nickname, tag number, and the date and time you last played. We do not delete an account based on a nickname alone.

We process requests within 7 days, and no later than 30 days, and tell you when it is done.

## What is deleted

Your account (sign-in data), profile (nickname, tag number, picture, title), owned cards, decks, currency (Yeopjeon), reward, draw and puzzle records, rank and progress records, and replay data of your matches.

## What is kept

| Data | How long | Why |
|---|---|---|
| Results of matches against other players (in your opponent's history) | Until the opponent deletes their account | To keep the opponent's record and rating. Your account, nickname, tag, picture and deck are removed and shown as "Departed Madangkkun" |
| Game server error logs and access logs | 30 days | Pseudonymous only, with no IP addresses. Deleted after 30 days |
| Access logs of our providers (Supabase, Cloudflare, GitHub) | 1 day at Supabase; under each company's own policy at Cloudflare and GitHub | They may contain your IP address. We cannot delete them ourselves |
| Sign-in logs (account ID, IP address, browser type) | 1 day | To block unauthorized access and check sign-in errors. Deleted after this period |
| Database backups | Within 30 days | Data left in daily backups is also deleted within 30 days |
| Deletion marker (an encrypted form of your account ID) | Kept | To confirm that the account was deleted, and to delete again any data restored from a backup. It holds no nickname or other data |

Data in your browser's storage (puzzle records, settings) is removed when you clear this site's data in your browser settings. Deleted accounts cannot be restored, and remaining currencies are lost. You can also ask us to delete only part of your data by the same email.
