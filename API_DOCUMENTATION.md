# API

Every reply is JSON. Success is `{ "success": true, ... }`. Failure is `{ "success": false, "error": "...", "field": "..." }`,
where `field` names the input to correct, when there is one.

| Request | Who | Purpose |
| --- | --- | --- |
| `POST /api/registrations` | Anyone | Register a delegate |
| `GET /api/availability` | Anyone | Number of registrations and countries requested in each committee. No personal details |
| `POST /api/session` | Anyone | Sign in with `{ "password": "..." }` |
| `DELETE /api/session` | Anyone | Sign out |
| `GET /api/registrations` | Organisers | Every registration, newest first |
| `PUT /api/registrations` | Organisers | Set a status with `{ "id": "...", "status": "approved" }` |
| `DELETE /api/registrations?id=...` | Organisers | Delete a registration |

Organisers are identified by a signed, HTTP-only cookie that lasts 12 hours.

## Registration fields

| Field | Required | Values |
| --- | --- | --- |
| `name`, `email`, `phone`, `city`, `college`, `course` | Yes | Text |
| `year` | Yes | `1`, `2`, `3`, `4` or `other` |
| `experience` | Yes | `none`, `beginner`, `intermediate` or `advanced` |
| `committee1` | Yes | `unsc`, `unga`, `unhrc`, `who`, `unep` or `disec` |
| `country` | Yes | A name from `lib/countries.js` |
| `linkedin`, `requirements` | No | Text |

The server sets `id`, `status` (`pending`, `approved` or `rejected`), `createdAt` and `updatedAt`.

## Status codes

| Code | Meaning |
| --- | --- |
| 400 | Something in the request is missing or not valid |
| 401 | Not signed in, or the wrong password |
| 404 | No registration has that id |
| 409 | The email address is already registered |
| 429 | Too many attempts. Limits per address: 60 registrations an hour, 10 sign-ins in 15 minutes |
| 503 | The database is not connected, or `ADMIN_PASSWORD` is not set |
