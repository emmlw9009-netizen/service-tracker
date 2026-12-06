# service-tracker

A small status page for the services you depend on. A scheduled GitHub Action checks each one every 15 minutes, keeps 90 days of history, and publishes the page to GitHub Pages. There's no server, no database and no dependencies.

## Track a service

Add it to [`services.json`](services.json) and push:

```json
{ "id": "my-api", "name": "My API", "url": "https://api.example.com/health" }
```

| Field | Required | What it does |
| --- | --- | --- |
| `id` | yes | Stable key for its history. Changing it starts the history over. |
| `name` | yes | Shown on the page. |
| `url` | yes | Requested with `GET`, following redirects. |
| `expect` | no | The exact HTTP status that counts as up (default: any 2xx). |
| `method` | no | HTTP method, e.g. `HEAD`. |
| `slowAfterMs` | no | A response slower than this is marked slow (default `2000`). |
| `timeoutMs` | no | Gives up and marks the service down after this (default `10000`). |

`slowAfterMs` and `timeoutMs` can also be set once at the top level for all services.

## How it works

```
services.json ──▶ scripts/check.mjs ──▶ status-data branch ──▶ GitHub Pages
                  (every 15 min)         (status.json,          (site/)
                                          history.json)
```

- **`scripts/check.mjs`** requests every URL once and writes `status.json` (latest result) and `history.json` (per-day counts for 90 days, plus the last 48 checks).
- **`.github/workflows/check.yml`** runs the script on a schedule, on every push to `main`, and on demand. Results are stored on the `status-data` branch as a single commit that's replaced on each run, so `main` keeps a clean history.
- **`site/`** is the static page. It reads the two JSON files and needs no build step.

## Run it locally

```bash
npm run check     # writes site/data/
npm run preview   # serves site/ at http://localhost:3000
```

Requires Node 22 or later.

## Setup on a fork

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. In **Actions**, run **Check services** once. The page goes live when it finishes.

GitHub may delay scheduled runs by a few minutes when it's busy, and it pauses schedules on repositories with no activity for 60 days.

## License

[MIT](LICENSE)
