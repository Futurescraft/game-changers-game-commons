# 08 Deployment

Status: outline for hosting; the local run below works now.

## Run it locally

Needs Node 22.13 or newer (24 tested). From the repo root:

```
cd platform
npm install
npm run dev       # http://localhost:5173
npm test          # data and simulator checks
npm run build; node build   # production server, PORT env var sets the port
```

The database is a read model of `data/`, built in memory when the server starts. In development it rebuilds itself within a second of any change under `data/`; in production, restart the server. Environment variables `GC_DATA_DIR` and `GC_ASSETS_DIR` override the default locations.

Stack as built: SvelteKit 3 (Svelte 5), plain JavaScript, Node's built-in `node:sqlite` (marked experimental by Node, so pin the Node version in the container), adapter-node. The video player loads YouTube's script only after a visitor clicks to watch.

## Principles

- **Local first**: one command runs everything on a laptop with a SQLite file and seed data from `data/`. No external services needed to try it.
- **One artifact**: the production app is a single OCI container image, which Podman and Docker both build and run. A plain systemd unit running the same Node build is the fallback if the host has neither.
- **Everything stateful in one directory**: the database, uploaded files and session bundles live under `/data` (a volume). Backups are a copy of that directory.
- **Config by environment variables**, with a documented `.env.example`.

## What the host needs (for the person running the server)

- A Linux host with outbound internet, a public IP, and ports 80 and 443 open.
- Podman or Docker (or Node 20+ for the systemd route).
- A reverse proxy for HTTPS; Caddy gets certificates automatically.
- 1 vCPU, 1 GB RAM, and disk for uploads is enough for launch (no video hosted, no transcription on the server).
- A mail account (SMTP) so sign-in links can be sent.
- DNS: an A (and AAAA) record for the domain pointing at the host.

## Operations

- Update: pull the new image, restart the container; migrations run on start.
- Backup: nightly SQLite online backup plus copy of `/data/uploads` to another machine; restore is documented and tested before launch.
- Logs: to stdout, collected by the container runtime.

## Handoff document

`docs/HANDOFF.md` is the checklist for whoever hosts it. The files it uses: `Containerfile`, `compose.yaml`, `.env.example`, `deploy/Caddyfile`, `deploy/game-commons.container` (Podman Quadlet), `deploy/game-commons.service` (plain systemd). None of the container files has been run on a machine with Podman or Docker yet.

## OPEN

Which runtime the host uses (Podman, Docker, LXD container, plain VM); who sends email; where backups go; domain name.
