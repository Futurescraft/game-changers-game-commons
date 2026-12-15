# Hosting handoff

For whoever runs the server. The site is one container (or one Node process). Today it is read-only: everything it shows comes from files baked into the image, so there is nothing to lose if the container is deleted. When accounts and uploads arrive, `/var/lib/gc` becomes the thing to back up; this document will be updated then.

## What you need

- A Linux server with a public IP, ports 80 and 443 reachable, and outbound internet.
- Podman or Docker, or Node 22.13+ for the no-container route.
- About 1 GB RAM, 1 vCPU, 2 GB disk.
- A DNS record: an `A` (and `AAAA` if you have IPv6) record for the domain pointing at the server.

## Option A: containers (recommended)

```
git clone <repo> game-commons && cd game-commons     # or copy the folder over
cp .env.example .env                                 # set ORIGIN=https://your.domain and GC_DOMAIN=your.domain
```

**You already run a reverse proxy (nginx, Caddy, Traefik):**

```
podman compose up -d --build          # or: docker compose up -d --build
```

The app listens on `127.0.0.1:3000`. Point the proxy at it and pass the headers `X-Forwarded-Proto` and `X-Forwarded-Host`.

**You do not:** use the bundled Caddy, which gets HTTPS certificates by itself:

```
podman compose --profile proxy up -d --build
```

Rootless Podman cannot bind ports 80 and 443 by default. Either run as root, or allow it once: `sudo sysctl -w net.ipv4.ip_unprivileged_port_start=80` (add to `/etc/sysctl.d/` to keep it).

**Podman with systemd** (starts on boot, no compose): see the comments at the top of `deploy/game-commons.container`.

## Option B: no containers

See the comments at the top of `deploy/game-commons.service`. Needs Node 22.13 or newer and a reverse proxy in front.

## LXD / LXC

Treat the container as a normal Linux machine: install Podman or Node inside it and follow option A or B. Forward ports 80 and 443 to it from the host.

## Check it works

- `curl -i https://your.domain/healthz` returns `200 ok`.
- Open the site, open a card, open a session.

## Updating

```
git pull
podman compose up -d --build
```

The database is rebuilt from the data files on every start, so an update cannot leave old data behind.

## Not done yet (will be added with accounts)

- Sign-in emails need an SMTP account (host, port, user, password). Someone has to provide one.
- Backups of `/var/lib/gc` (nightly copy to another machine) and a tested restore.
- Environment variables for secrets.

## Known gaps in this document

The container files have not yet been built or run on a machine with Podman or Docker; the application bundle itself was run successfully from a clean folder. If the first build fails, send the error output back.
