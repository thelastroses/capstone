# runbook

Where each credential comes from: The Supabase CLI is what creates the local key, the script/setup is what saves it to the .env.local.
How to rotate it: Update the Supabase key, run the setup, and test that the website still works
Who to tell: Tell the project maintainer (which is me (Jennifer Spencer)). Tell Dr. Litman if a key gets exposed
How long rotation takes: Takes about 30 minutes to rotate and then test to ensure that the website still works

# Runbook — Art Galleru

For the person operating this system, possibly at an inconvenient hour, possibly without you.
Every command below has been run by a human on a machine that is not the author's laptop.

## 1. Where it runs

| Environment | Where | Who has access | How to get in |
|---|---|---|---|
| Local | developer machine | anyone with the repo | see `README.md` |
| Production | Vercel | Artist and Viewer (anyone with link) | Open the deployed website https://jennifer-spencer-art-gallery.vercel.app/ |

Where the data actually lives: Local: Supabase running through Docker Desktop with database and storage. Production hosted supabase project -Vercel.
Where the logs actually live: Local: Git Bash ./script/setup, ./script/smoke, npm run dev; logs in Docker Desktop. Production: Vercel dashboard; Supabase dashboard

## 2. Start, stop, restart

```
# start
./script/setup
Setup complete. Start the app with npm run dev

./script/smoke
SMOKE OK: http://127.0.0.1:54321/rest/v1/artwork?select=png_name returned the seeded row (pumpkinpie.png). The skeleton walks.

./script/start
Given Local Host Url

# stop
Ctrl + C to stop running Vite

# restart after a config change
./script/start
```

## 3. Health check

The one thing you run to answer "is it alive?":

```
./script/smoke
```

Healthy looks like: `SMOKE OK: http://127.0.0.1:54321/rest/v1/artwork?select=png_name returned the seeded row (pumpkinpie.png). The skeleton walks.`
Unhealthy looks like: `SMOKE FAIL: VITE_SUPABASE_ANON_KEY is missing; run ./script/setup first (or set SMOKE_API_KEY)` → go to section 6.

## 4. Routine operations

| Task | Command | How often | Expected result |
|---|---|---|---|
| Apply a schema change | For Local: `./script/setup` For Production: `npm exec -- supabase migration new 0008-test and` make sql changes then `npm exec -- supabase db push` | on release | Supabase starts, migrations are applied and setup completes successfully |
| Rotate a key or secret | Runbook.md list at the top of the page | If a key or secret is suspected to be exposed | Key is saved in .env.local and the ./script/smoke passes |
| Seed demo data | `./script/setup` | for demos | The sample pumpkinpie.png artwork is there in the local Supabase database and storage |

## 5. Normal readings

So the operator can tell abnormal from normal:

- Startup time: about 60 seconds.
- Typical response time for gallery load: about 919 ms.
- Known limits: 20 artworks — behavior at the limit: Stops upload gives limit message.

## 6. Escalation and the things only a human can decide

- Data loss suspected → **stop.** Do not restart. Contact: Jennifer Spencer at jspencer@gmail.com
- A third-party service is down → https://status.supabase.com/; the system shows a preset artwork and a message with retry connection.
- A secret may be exposed → rotate first, investigate second. Steps: Listed at the top of the runbook.md.
- Contact: Jennifer Spencer email: jspencer0709@gmail.com, Expected response time: 2 business days

## 7. Last verified

This runbook was executed end to end on 2026-11-22 by Jennifer Spencer on Windows 11.
Anything not verified on that date is marked **UNVERIFIED** in the text above.