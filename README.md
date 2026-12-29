# Model United Nations Conference

A website for a Model United Nations conference: a public site, a registration form for delegates, and a private
dashboard where organisers review requests and see who is sitting where.

![The opening page](docs/home.jpg)

| Registration | Organisers' overview |
| --- | --- |
| ![Registration form](docs/register.jpg) | ![Overview dashboard](docs/overview.jpg) |

The names in the dashboard picture are invented.

## What it does

**Public site**
- An engraved globe you can turn by hand, with the four United Nations offices marked
- A guide to how a committee session runs, from roll call to the vote
- Six committees, each with a brief, a level and a live count of registrations
- A four-step registration form, checked in the browser and again on the server

**Organisers' dashboard** at `/admin`
- Overview: registrations over time, decisions, committees, experience, and the next requests to review
- Delegates: search, filter, sort, approve, reject, delete and download as CSV
- Allocation: the countries requested in each committee, with clashes marked

The dashboards look for new registrations every 20 seconds. Animation is reduced for visitors whose device asks for it.

## Run it

You need Node.js 18.18 or later, Yarn and a MongoDB database, either local or on MongoDB Atlas.

```bash
yarn install
cp .env.example .env
```

Open `.env` and fill in:

| Setting | Meaning |
| --- | --- |
| `MONGO_URL` | Connection address of your MongoDB database |
| `DB_NAME` | Name of the database, such as `mun_conference` |
| `ADMIN_PASSWORD` | Password for `/admin`, at least 10 characters. Changing it signs everyone out |

```bash
yarn dev
```

The site is at http://localhost:3000.

## Publish it

On Vercel, import the repository and add the same three settings under Environment Variables. The database must be
reachable from the internet, so use MongoDB Atlas or similar. Never commit `.env`.

## Change the details

| To change | Edit |
| --- | --- |
| Year, dates, venue, contact email, expected numbers | `lib/site.js` |
| Committees and their briefs | `lib/committees.js` |
| Registration questions and rules | `lib/registration.js` |
| Speed and feel of the animation | `lib/motion.js` |
| Colours | `tailwind.config.js` |

Dates, venue and email show "To be announced" until they are filled in.

## Test it

With the site running against a test database:

```bash
TEST_URL=http://localhost:3000 ADMIN_PASSWORD=your-password yarn test
```

The API is described in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## Built with

Next.js 15, React 18, Tailwind CSS, Framer Motion, Recharts and MongoDB. Land shapes come from Natural Earth, which is
in the public domain. This project is not affiliated with the United Nations.
