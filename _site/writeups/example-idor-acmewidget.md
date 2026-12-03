---
title: "AcmeWidget – IDOR exposes other customers' invoices (sample)"
date: 2026-11-20
severity: High
cvss: "7.7"
cve: CVE-0000-00000
cwe: CWE-639
status: Sample
type: research
ref: R-001
tlp: CLEAR
tags: [web, api, authz]
summary: Any logged-in user can read any other customer's invoice by changing a number in the URL.
---

> This is a fictional sample showing how a write-up renders. Delete it before publishing.

## Plain-English summary
The invoice API checks that you are logged in, but not that the invoice is yours. Changing the ID in the request returns someone else's invoice.

## Diagram
```
 User A (token A) --GET /api/invoices/1042--> API --> returns invoice 1042 (owner: User B)
                         ^ server never compares token owner with invoice owner
```

## Technical walkthrough
1. Authenticate as User A and request your own invoice.
2. Change the numeric ID to one belonging to another account.
3. The API returns the other customer's data.

```http
GET /api/invoices/1042 HTTP/1.1
Host: app.example.test
Authorization: Bearer <USER_A_TOKEN>
```

## Impact: what an attacker gains
Read access to every customer's invoices (names, addresses, amounts) by enumerating IDs.

## Remediation and detection
Enforce object-level authorisation on every request. Alert on one token requesting many distinct invoice IDs.

## Timeline
| Date | Event |
|---|---|
| 2026-10-01 | Reported |
| 2026-11-15 | Fixed |
| 2026-11-20 | Published |

## References
- CWE-639: https://cwe.mitre.org/data/definitions/639.html
- OWASP API Security Top 10 (2023), API1 Broken Object Level Authorization: https://owasp.org/API-Security/
