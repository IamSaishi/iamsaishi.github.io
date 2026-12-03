---
title: "Login Portal – SQL injection auth bypass (sample)"
type: ctf
event: ExampleCTF 2026
category: web
difficulty: Easy
date: 2026-11-28
status: Sample
tags: [web, sqli]
summary: A login form builds its query from raw input, so one quote bends it into logging in as admin.
---

> Fictional sample showing a CTF write-up. Delete it before publishing.

## Challenge
A login page at the challenge URL. Goal: log in as `admin` and read the flag.

## Recon
A single quote in the username field returned a database error, so the input reaches the query unescaped.

## Exploitation
The query is roughly `SELECT * FROM users WHERE name='$u' AND pass='$p'`. Commenting out the password check logs you in:

```sql
admin' --
```

## Flag
`FLAG{example_not_a_real_flag}`

## Lessons learned
Use parameterised queries. Never build SQL by string concatenation.
