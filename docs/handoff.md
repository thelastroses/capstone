# Handoff Guide — Art Gallery

Audience: the engineer who inherits this project and **cannot ask you a question.**

---

## 0. Thirty-second orientation

- **What it is:** The art gallery displays artworks the artist uploads, it is to show viewers such as family and friends so that they can admire it in an interactive way with zooming in and clicking on artworks.
- **Who uses it:** Artists, Viewers: Friends, Family, Recruiters
- **Status as of 2026-11-29:** shipped, version v1.0.0
- **Deployed at:** https://jennifer-spencer-art-gallery.vercel.app/
- **Start here:** `README.md` to run it, `docs/architecture.md` to understand it, this file to take it over.

## 1. Day one — get it running (target: under 30 minutes)

| Step | Command | Expected result | If it fails |
|---|---|---|---|
| 1 | `git clone https://github.com/thelastroses/capstone.git capstone then cd capstone` | Repository gets cloned into folder called capstone | Check internet and repository clone |
| 2 | `Start Docker Desktop then run ./script/setup` | ends with `Setup complete. Start the app with npm run dev` | Make sure Docker Desktop is running and check the Node.js and Supabase CLI versions |
| 3 | `Check .env.local` | `Setup creates local Supabase settings such as the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY` | Rerun setup and check local Supabase status if the file or key is not there |
| 4 | `npm run dev` | Vite starts and prints address usually http://localhost:5173/ or http://localhost:5174/ | Check setup completed and local Supabase is running; see docs/runbook.md |
| 5 | `./script/smoke` | Confirms that there is a seeded sample artwork being return from database | Check Supabase status, migrations, seeded data, .env.local |

## 2. Accounts, keys, and who pays for what

| Thing | Where it lives | Currently owned by | Cost | Rotation / transfer step |
|---|---|---|---|---|
| Source repository | GitHub: https://github.com/thelastroses/capstone.git | Jennifer Spencer | Free Tier | Transfer ownership, then re-add CI secrets |
| Deploy target | Vercel: https://jennifer-spencer-art-gallery.vercel.app/ | Jennifer Spencer | Free Tier | Transfer project, update environment variables |
| Database | Supabase project | Jennifer Spencer | Free Tier | Transfer project, verify database, update Vercel environment variables |
| `VITE_SUPABASE_URL` | Vercel environment variables and local .env.local | Jennifer Spencer | Free Tier | Update URL if project changes do not commit local environment files |
| `VITE_SUPABASE_ANON_KEY` | Vercel environment variables and local .env.local | Jennifer Spencer | Free Tier | Create replacement key, update Vercel, redeploy |

> Every row with a person's name in it is a liability. Before this project is
> truly handed off, every one of those names must change.

## 3. Landmines — things that will bite you

<At least five. Each: what looks broken, what is actually happening, what to do.>

1. The application will not start with local Supabase if Docker is not running. Actually: the local database and storage run through Docker. Do: open Docker Dektop and run before running ./script/setup
2. The Supabase key is missing. Actually: the local setup is not completed or .env.local is incorrect. Do: run ./script/setup and check that the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are there. 
3. The sample artwork is there but not the artists artwork. Actually: sample artwork is not the same as uploaded production artwork. Do: Check that a gallery type was select and something was uploaded
4. Procreate information is missing from an artwork. Actually: the .procreate file is optional and some information may not be available for every file. Do: Verify that a .procreate file was uploaded and was extracted. Missing values will show up as n/a.
5. Test command works in Git Bash but not the PowerShell. Acutally: Each command listed has the terminal it is meant to be executed in. Do: Use the correct terminal listed for each command so that no alternatives are needed.

## 4. Known defects and deferred work

Pull the live list from the issue tracker; this is the shape of it as of 2026-11-29.

| ID | Severity | Summary | Why it is still open |
|---|---|---|---|
| There are no defects or deferred work |

## 6. What only I know (bus-factor register)

| Knowledge | Consequence if lost | Now written down at |
|---|---|---|
| Local Supabase must be started through Docker before setup | A new devloper may not be able to run application locally | README.md, docs/runbook.md |
| Setup creates local environment settings | A new devloper may make a wrong file or use incorrect keys | README.md, docs/runbook.md |
| A gallery type must be selected when uploading artwork | A new developer may not understand why the uploaded artwork is not appearing in the expected gallery | README.md, docs/test-cases.md |
| Procreate files are optional and missing extraction information gets displayed as n/a | A new developer may think that the upload or extraction process broke/failed | README.md, docs/architecture.md |
| Each command must be run in the specified terminal that was documented | A new developer may have commands fail because they are using the wrong terminal | README.md, docs/runbook.md |

## 7. If nobody picks this up

If nobody takes over the project then the website will become unavailable if Vercel or Supabase services stopped. Before shutting down make sure to back up the database and uploaded artwork. Jennifer Spencer should transfer the GitHub repository.

Add this into README:
Archived Project: This gallery is no longer being maintained. The website may be unavailable. please keep any personal copies of all uploaded artwork.

---

**Maintainer of record:** Jennifer Spencer · **Handoff date:** 2026-11-29 · **This file last verified against a real run on:** 2026-11-29