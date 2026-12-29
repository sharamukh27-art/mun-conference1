# Setup

The setup steps are in [README.md](README.md#run-it). These are the common problems.

| You see | Do this |
| --- | --- |
| "The database is not connected" | Check `MONGO_URL` in `.env`. On MongoDB Atlas, also allow your IP address under Network Access |
| "Sign-in is not set up yet" | Add `ADMIN_PASSWORD`, at least 10 characters, to `.env`, then restart |
| "Too many attempts" when signing in | Wait 15 minutes. Ten attempts are allowed in that time |
| Changes to `.env` have no effect | Stop the site with Ctrl+C and run `yarn dev` again |
| Port 3000 is in use | Stop the other site, or run `npx next dev --port 3001` |
