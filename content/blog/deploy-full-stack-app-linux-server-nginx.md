# Deploying a Full-Stack App on One Linux Server: Databases, Node Backends, Frontends and Nginx

**In short:** let only Nginx face the internet. It handles HTTPS, serves the frontend files and forwards API calls to a Node.js process on localhost, with the database on localhost too. Use key-only SSH and a firewall, keep the app running with PM2 or systemd, get certificates from Certbot, and copy nightly backups off the server.

Platforms like Vercel, Render and managed Kubernetes are excellent, but a single Linux server is still the cheapest and most transparent way to run a full-stack app. You control every layer, the bill is predictable, and when something breaks you can see exactly where.

This guide deploys a complete JavaScript stack on one Ubuntu server: a database (MongoDB, MySQL or PostgreSQL), a Node.js backend (plain Node, Express or NestJS), a frontend (React, Angular, Vue or Next.js), and Nginx in front of everything with HTTPS. Pick the database and frameworks you use. The shape of the deployment is the same for all of them.

The commands target **Ubuntu 24.04 LTS**. Ubuntu 26.04 LTS is also out, but check each vendor's supported platforms before you use it. MongoDB's 8.0 install guide, for example, lists 24.04, 22.04 and 20.04.

## The architecture

The rule that keeps this setup safe is simple: **only Nginx faces the internet.** Nginx terminates HTTPS, serves the static frontend files itself, and forwards API traffic to Node over localhost. Node talks to the database, which also listens on localhost only. The firewall opens ports 22, 80 and 443, and nothing else.

![Only Nginx faces the internet: the browser reaches Nginx over HTTPS, and Nginx serves the static frontend and forwards API calls to Node, which talks to a database on localhost](/blog/single-server-architecture.svg)

Nginx serves the frontend files itself and forwards `/api` to Node. A server-rendered Next.js app takes the place of the static files as a second Node process behind Nginx.

## Step 1: Prepare the server

### A deploy user and key-only SSH

Never run your app as root. Create a user for deployments, give it sudo, and copy your SSH key to it:

```bash
# as root, on the server
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

Once you can log in as `deploy` with your key, turn off password and root logins in `/etc/ssh/sshd_config`:

```text
PermitRootLogin no
PasswordAuthentication no
```

Then reload SSH with `sudo systemctl reload ssh`. Keep your current session open and test a new login in a second terminal before you close it, so a typo cannot lock you out.

### Firewall and automatic security updates

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y ufw unattended-upgrades
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

Notice what is not on that list: no database port and no Node port. Those stay on localhost.

### Node.js

Use an LTS release in production. The Node.js project itself recommends running only Active LTS or Maintenance LTS releases in production. Node.js 26 entered LTS in October 2026, and 24 and 22 are still LTS lines too.

Ubuntu's own `nodejs` package lags behind, so install from NodeSource, which publishes a separate APT repository for each major line. Download the setup script and read it before you run it:

```bash
curl -fsSL https://deb.nodesource.com/setup_26.x -o nodesource_setup.sh
less nodesource_setup.sh
sudo bash nodesource_setup.sh
sudo apt install -y nodejs
node -v && npm -v
```

Finally, create a home for the code and give it to the deploy user:

```bash
sudo mkdir -p /var/www/myapp
sudo chown deploy:deploy /var/www/myapp
```

## Step 2: Install and secure the database

Pick one of the three options below. The pattern is identical for each: install from the vendor's own repository, keep it on localhost, create a dedicated user for the app with access to one database only, and never let the app connect as an admin.

### Option A: MySQL

Do not install Ubuntu 24.04's own `mysql-server` package for a new deployment. It is the 8.0 series, and MySQL 8.0 reached end of life in April 2026. Use MySQL's official APT repository and the 8.4 LTS track. Download the latest `mysql-apt-config` package from the MySQL downloads site, then:

```bash
sudo dpkg -i mysql-apt-config_*_all.deb   # choose the 8.4 LTS track
sudo apt update
sudo apt install -y mysql-server
```

MySQL 9.7 is also an LTS line now, but the repository's config package still selects 8.4 LTS by default. Either is a sound choice.

These packages also listen on every network interface as soon as the service starts. Fix that first. Add this to the `[mysqld]` section of the server config, then restart MySQL:

```ini
[mysqld]
bind-address = 127.0.0.1
```

Now create the app's database and user. Log in as root with `sudo mysql`, or with `mysql -u root -p` if the installer set a root password:

```sql
CREATE DATABASE myapp;
CREATE USER 'myapp'@'localhost' IDENTIFIED BY 'a-long-random-password';
GRANT ALL PRIVILEGES ON myapp.* TO 'myapp'@'localhost';
```

The app connects with `mysql://myapp:PASSWORD@127.0.0.1:3306/myapp`.

### Option B: MongoDB

Ubuntu's repositories do not carry the official server, so add MongoDB's own. These are the steps from MongoDB's 8.0 install guide for Ubuntu 24.04 (noble):

```bash
sudo apt-get install -y gnupg curl
curl -fsSL https://pgp.mongodb.com/server-8.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-8.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl enable --now mongod
```

MongoDB binds to localhost by default, but it does not require a login until you turn access control on, and that is the first item on MongoDB's own security checklist. Create an admin and an app user in `mongosh`:

```js
use admin
db.createUser({ user: "admin", pwd: passwordPrompt(),
  roles: [{ role: "userAdminAnyDatabase", db: "admin" }] })

use myapp
db.createUser({ user: "myapp", pwd: passwordPrompt(),
  roles: [{ role: "readWrite", db: "myapp" }] })
```

Then enable authorization in `/etc/mongod.conf` and restart with `sudo systemctl restart mongod`:

```yaml
net:
  bindIp: 127.0.0.1
security:
  authorization: enabled
```

The app connects with `mongodb://myapp:PASSWORD@127.0.0.1:27017/myapp?authSource=myapp`.

### Option C: PostgreSQL

Ubuntu ships PostgreSQL in its own repositories, but it snapshots one version per Ubuntu release. To get a newer one, use the PostgreSQL project's own APT repository, which carries every supported version and comes with a setup script that does the configuration for you:

```bash
sudo apt install -y postgresql-common ca-certificates
sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
sudo apt install -y postgresql-18
```

PostgreSQL listens only on localhost out of the box, which is what we want. Create a login role and a database it owns:

```bash
sudo -u postgres psql
```

```sql
CREATE ROLE myapp LOGIN PASSWORD 'a-long-random-password';
CREATE DATABASE myapp OWNER myapp;
```

The app connects with `postgresql://myapp:PASSWORD@127.0.0.1:5432/myapp`.

### Backups are part of the install

A database without a tested backup is a future incident. Schedule a nightly dump with cron, copy it off the server (object storage or another machine), and practise a restore before you need one:

```bash
# pick the line for your database
mysqldump --single-transaction myapp | gzip > /backups/myapp-$(date +%F).sql.gz
mongodump --uri="$MONGO_URL" --archive=/backups/myapp-$(date +%F).gz --gzip
pg_dump -Fc myapp > /backups/myapp-$(date +%F).dump
```

**Optional:** if managing backups, upgrades and failover sounds like more than you want to own, a managed database such as MongoDB Atlas or Amazon RDS takes that work away. The rest of this guide is the same either way: the app just gets a different connection string.

## Step 3: Run the Node.js backend

### Get the code onto the server

This guide assumes a monorepo: one repository with the backend in `apps/api` and the frontend in `apps/web`. The server clones it once, to `/var/www/myapp/repo`, and builds both apps from there.

The server needs to pull that private repository, but it should never hold your personal GitHub or GitLab credentials. Give it its own read-only credential, scoped to this one repository, that you can revoke without touching anything else. Because both apps live in the same repository, one credential covers both. Run these steps as the `deploy` user.

#### Option A: GitHub deploy key (SSH)

Generate a key pair on the server, with no passphrase so deploys can run unattended:

```bash
ssh-keygen -t ed25519 -C "myapp deploy" -f ~/.ssh/myapp_deploy -N ""
cat ~/.ssh/myapp_deploy.pub
```

In the repository on GitHub, open **Settings, Deploy keys, Add deploy key**, paste the public key, and leave **Allow write access** unchecked. The server can now read this one repository and nothing else.

Tell SSH to use this key whenever it talks to GitHub for this repository. A host alias does that without affecting any other key on the machine:

```text
# ~/.ssh/config
Host github-myapp
    HostName github.com
    User git
    IdentityFile ~/.ssh/myapp_deploy
    IdentitiesOnly yes
```

```bash
ssh -T git@github-myapp      # first connection: confirm GitHub's host key
git clone git@github-myapp:your-account/myapp.git /var/www/myapp/repo
```

#### Option B: GitLab deploy token (HTTPS)

In the GitLab project, open **Settings, Repository, Deploy tokens**, create a token with only the `read_repository` scope, and set an expiry date if your policy needs one. GitLab shows a username (it looks like `gitlab+deploy-token-123`) and the token itself once, so copy both.

Store them in Git's credential file instead of the clone URL, so the token does not end up in shell history or in `.git/config`:

```bash
git config --global credential.helper store
read -rsp "GitLab deploy token: " TOKEN; echo      # typed, not echoed or saved in history
printf 'https://gitlab+deploy-token-123:%s@gitlab.com\n' "$TOKEN" > ~/.git-credentials
unset TOKEN
chmod 600 ~/.git-credentials
git clone https://gitlab.com/your-group/myapp.git /var/www/myapp/repo
```

**Optional:** GitLab also supports SSH deploy keys under **Settings, Repository, Deploy keys**. If you prefer SSH, the steps are the same as Option A with `HostName gitlab.com`.

Whichever you choose, test that `git pull` works from the server before you write any deploy script, and revoke the key or token the day the server is retired.

### Build it and configure it

With the code on the server, install exactly what the API's lockfile says, and build if you use TypeScript. If your monorepo uses npm workspaces with one lockfile at the root, run `npm ci` once at the root instead:

```bash
cd /var/www/myapp/repo/apps/api
npm ci
npm run build        # NestJS and other TypeScript apps; plain Express can skip this
```

Configuration lives in environment variables, not in the repository. Put them in a `.env` file that only the deploy user can read:

```bash
# /var/www/myapp/repo/apps/api/.env   (chmod 600, listed in .gitignore)
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://myapp:PASSWORD@127.0.0.1:5432/myapp
```

Neither PM2 nor Node reads that file on its own. Load it in the app (NestJS's `ConfigModule` or the `dotenv` package), or pass it to Node with the `--env-file=.env` flag.

### Three lines every app behind Nginx needs

**Listen on localhost only.** Bind to `127.0.0.1`, not all interfaces, so the app is unreachable except through Nginx even if the firewall is ever misconfigured:

```js
// Express
app.listen(process.env.PORT, "127.0.0.1");

// NestJS (main.ts)
await app.listen(process.env.PORT, "127.0.0.1");
```

**Trust the proxy, and only the proxy.** Behind Nginx, every request comes from 127.0.0.1, so without configuration Express records the proxy's IP address as the client's. That breaks rate limiting, logging and secure cookies. Trusting the loopback address fixes it without letting clients spoof the header:

```js
// Express
app.set("trust proxy", "loopback");

// NestJS with the Express adapter
const app = await NestFactory.create<NestExpressApplication>(AppModule);
app.set("trust proxy", "loopback");
```

**Shut down gracefully.** On a restart, finish in-flight requests and close database connections before exiting. In NestJS that is `app.enableShutdownHooks()`. In Express, handle `SIGINT` and `SIGTERM` and call `server.close()`.

Add a cheap `GET /health` endpoint while you are there. Nginx, uptime monitors and your deploy script will all use it.

### Keep it running with PM2

A Node process started from your SSH session dies when you log out. PM2 keeps it alive, restarts it on crashes and starts it on boot. Its cluster mode runs one process per CPU core without code changes, which also enables zero-downtime reloads. Describe the app in an ecosystem file:

```js
// /var/www/myapp/repo/apps/api/ecosystem.config.js
module.exports = {
  apps: [{
    name: "api",
    script: "dist/main.js",      // or server.js for Express
    instances: "max",
    exec_mode: "cluster",
    max_memory_restart: "512M",
    env: { NODE_ENV: "production" },
  }],
};
```

```bash
sudo npm install -g pm2
pm2 start ecosystem.config.js
pm2 startup systemd     # prints a sudo command: run it
pm2 save
```

PM2 does not start itself at boot until you run `pm2 startup` and the command it prints, and `pm2 save` records which apps to bring back.

One caution about cluster mode: each instance has its own memory. In-memory sessions, caches and Socket.IO rooms are not shared between them, so move that state to Redis before you scale past one instance.

**Optional, instead of PM2:** if you prefer fewer moving parts, a plain systemd unit works too. You give up PM2's clustering and zero-downtime reload, but you get the OS's own logging and restart handling:

```ini
# /etc/systemd/system/myapp-api.service
[Unit]
Description=myapp API
After=network.target

[Service]
User=deploy
WorkingDirectory=/var/www/myapp/repo/apps/api
EnvironmentFile=/var/www/myapp/repo/apps/api/.env
ExecStart=/usr/bin/node dist/main.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

## Step 4: Build the frontend

Frontends come in two shapes, and the shape decides how you deploy them.

### Static single-page apps: React, Vue and Angular

A client-rendered React, Vue or Angular app compiles to plain HTML, CSS and JavaScript. No Node process is needed in production: Nginx serves the files directly, which is the fastest and cheapest option.

```bash
cd /var/www/myapp/repo/apps/web
npm ci

# React or Vue with Vite: output goes to dist/
npm run build

# Angular: output goes to dist/<project-name>/browser/
npx ng build
```

Angular's application builder writes to `dist/<project-name>/` by default, and the static files you deploy sit in its `browser` folder.

There is nothing to copy afterwards. Nginx serves the build folder directly: its `root` points at `/var/www/myapp/repo/apps/web/dist` (for Angular, `/var/www/myapp/repo/apps/web/dist/<project-name>/browser`), as shown in Step 5.

Two details save a lot of debugging later:

- **Call the API by a relative path.** If the frontend calls `/api/...` on its own domain and Nginx forwards `/api` to Node, there is no CORS to configure and no API URL baked into the build. Vite and Angular inline environment values at build time, so a hard-coded API host means a rebuild for every environment.
- **Client-side routes need a fallback.** A user who refreshes `/orders/42` asks the server for a file that does not exist. The server has to answer with `index.html` instead, so the router in the browser can take over. This applies to Angular, React Router and Vue Router alike, and the Nginx config in the next step handles it.

### Server-rendered apps: Next.js

Next.js with server rendering, API routes or incremental regeneration needs a running Node server, so it deploys like the backend: build it, run it under PM2 on a localhost port, and put Nginx in front. The Next.js team recommends a reverse proxy like Nginx in front of the Next.js server rather than exposing it directly.

```bash
cd /var/www/myapp/repo/apps/web
npm ci && npm run build
pm2 start npm --name web -- start -- -p 3001 -H 127.0.0.1
pm2 save
```

**Optional:** for a smaller footprint, set `output: "standalone"` in `next.config` and run `.next/standalone/server.js` instead. That folder can be deployed without installing `node_modules`, but it does not include `public` or `.next/static`, so copy those two folders next to it.

If your Next.js site has no server features at all, `output: "export"` produces a static folder that you deploy exactly like the React build above. Angular SSR and Nuxt follow the same server pattern as Next.js: a Node process on a localhost port behind Nginx.

## Step 5: Put Nginx in front

```bash
sudo apt install -y nginx
```

### Choose how users reach the API

There are two common layouts. Pick one before you write the Nginx config.

- **Option A: one domain.** The frontend is `example.com` and the API is `example.com/api`. This is the simpler setup: the browser sees one origin, so there is no CORS to configure, cookies just work, the frontend calls the API with relative URLs, and one certificate name covers everything.
- **Option B: separate subdomain.** The frontend is `example.com` and the API is `api.example.com`. Choose this when other clients (a mobile app, partners, webhooks) also call the API, or when you want the freedom to move the API to its own server later without changing any URLs. The cost is CORS, an absolute API URL in the frontend build, and a little more care with cookies.

### Option A: one domain, API at example.com/api

Create `/etc/nginx/sites-available/myapp`. This one file serves the React, Vue or Angular build, forwards `/api` to Node, and supports WebSockets:

```nginx
# Needed only if your app uses WebSockets. It sends "Connection: upgrade"
# only when the client asks for one. If you remove it, also remove the two
# lines marked "WebSockets only" below.
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

# Optional: basic rate limiting for the API (10 requests a second per IP)
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

server {
    listen 80;
    server_name example.com www.example.com;

    root /var/www/myapp/repo/apps/web/dist;   # Angular: /var/www/myapp/repo/apps/web/dist/my-app/browser
    index index.html;
    client_max_body_size 10m;

    # API -> Node on localhost
    location /api/ {
        limit_req zone=api burst=20 nodelay;              # optional, goes with limit_req_zone
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;            # WebSockets only
        proxy_set_header Connection $connection_upgrade;   # WebSockets only
    }

    # Optional but recommended: hashed build assets (Vite puts them in /assets)
    # can be cached for a year
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # index.html must never be cached, or users keep loading an old build
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    # Client-side routes fall back to the SPA
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable it, test it and reload:

```bash
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

A few lines in that file deserve explanation:

- **The `/api` prefix is kept.** `proxy_pass` without a path forwards `/api/users` as `/api/users`, so the backend must route under `/api`. In NestJS that is `app.setGlobalPrefix("api")`. If you would rather strip the prefix, write `proxy_pass http://127.0.0.1:3000/;` with a trailing slash.
- **WebSockets need explicit headers.** Upgrade and Connection are hop-by-hop headers, so Nginx does not pass them to the backend unless you set them. The `map` block is the standard pattern for this. Nginx versions before 1.29.7 also need `proxy_http_version 1.1`, and Ubuntu 24.04 ships an older release, so keep that line.
- **Idle sockets time out.** By default a proxied connection closes after 60 seconds without data. Raise `proxy_read_timeout` for long-lived sockets, or send ping frames from the server.
- **The forwarded headers feed `trust proxy`.** X-Forwarded-For and X-Forwarded-Proto are what Express reads once you trust the loopback proxy, so `req.ip` and `req.secure` become correct.

### Option B: frontend at example.com, API at api.example.com

**1. DNS.** Add an A record for `api` that points to the same server IP as the main domain.

**2. Two server blocks.** Keep the Option A file for the frontend, but remove its `location /api/` block. Then give the API a file of its own that sends everything to Node:

```nginx
# /etc/nginx/sites-available/myapp-api
server {
    listen 80;
    server_name api.example.com;
    client_max_body_size 10m;

    location / {
        limit_req zone=api burst=20 nodelay;              # optional
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;            # WebSockets only
        proxy_set_header Connection $connection_upgrade;   # WebSockets only
    }
}
```

The `map` and `limit_req_zone` lines at the top of the Option A file stay there. Each may be defined only once across all your Nginx files, and both server blocks can use them. Enable the new file and reload:

```bash
sudo ln -s /etc/nginx/sites-available/myapp-api /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

**3. Routes without the prefix.** Requests now arrive as `api.example.com/users`, so the API no longer needs an `/api` prefix. In NestJS, remove `app.setGlobalPrefix("api")`, and change the health check in the deploy script to `http://127.0.0.1:3000/health`.

**4. CORS.** To the browser, `api.example.com` is a different origin from `example.com`, so the API must allow the frontend explicitly. Allow only your real frontend origins, never a wildcard. For Express, install the `cors` package first (`npm install cors`):

```js
// Express
import cors from "cors";
app.use(cors({ origin: ["https://example.com", "https://www.example.com"], credentials: true }));

// NestJS (main.ts)
app.enableCors({ origin: ["https://example.com", "https://www.example.com"], credentials: true });
```

**5. Tell the frontend where the API is.** Relative URLs no longer work, and the API URL is baked in at build time. With Vite, put it in `apps/web/.env.production`, and read it in code as `import.meta.env.VITE_API_URL`. Vite only exposes variables that start with `VITE_`:

```bash
# apps/web/.env.production
VITE_API_URL=https://api.example.com
```

In Angular, put the same URL in the production environment file (`src/environments/environment.prod.ts`, or whatever your project uses) and read it from there.

**6. Cookies, if your auth uses them.** A cookie set by `api.example.com` belongs to that host only. The browser still sends it on requests from `example.com`, because both sit under the same registrable domain, but the frontend must ask for it: `fetch(url, { credentials: "include" })`, or `withCredentials: true` in Axios. If the frontend itself also needs to read the cookie, set `Domain=example.com` on it.

**7. HTTPS for both names.** Include the API subdomain when you run Certbot in Step 6. It installs the certificate into both server blocks:

```bash
sudo certbot --nginx --redirect -d example.com -d www.example.com -d api.example.com
```

### Next.js instead of a static build

For a server-rendered Next.js app, replace the `root`, the asset blocks and the `location /` block with a proxy to the Next.js port, keeping `/api` pointed at your separate backend if you have one:

```nginx
location / {
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
}
```

## Step 6: Turn on HTTPS with Certbot

Let's Encrypt issues free TLS certificates, and Certbot requests, installs and renews them for you. Do this step once Nginx is answering on port 80 for your domain.

### Before you start

1. Point your domain's DNS A record (and `www`, if you use it) at the server's IP address. `dig +short example.com` should print that address.
2. Make sure ports 80 and 443 are open. Step 1 already allowed them in the firewall. Let's Encrypt checks that you control the domain by making a request to it over port 80, so port 80 must stay open even after you move to HTTPS.

### Install Certbot

The Certbot project recommends its snap package over the older apt package. Remove the apt version if it is installed, so the two do not conflict:

```bash
sudo apt remove -y certbot
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot
```

### Get the certificate

The nginx plugin finds the server block whose `server_name` matches your domain, proves you control it, and edits the config for you. `--redirect` sends all HTTP traffic to HTTPS:

```bash
sudo certbot --nginx --redirect -d example.com -d www.example.com
```

On the first run it asks for an email address for expiry and security notices, and for you to accept the terms of service.

### What Certbot changed

Open `/etc/nginx/sites-available/myapp` again. Certbot added a `listen 443 ssl` line, the paths to your certificate and key under `/etc/letsencrypt/live/example.com/` (`fullchain.pem` and `privkey.pem`), and a server block on port 80 that redirects to HTTPS. Confirm the config is still valid:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### Renewal

Let's Encrypt certificates are short-lived, so renewal has to be automatic. The snap package installs a systemd timer that renews certificates before they expire and reloads Nginx. Check that the timer exists, then prove renewal works without touching your live certificate:

```bash
systemctl list-timers | grep certbot
sudo certbot renew --dry-run
```

### Check it

```bash
curl -I http://example.com     # expect a 301 to https://example.com/
curl -I https://example.com    # expect 200
```

Then open the site in a browser and check the padlock. If Cloudflare proxies your domain, set its SSL/TLS mode to Full (strict), so traffic stays encrypted all the way to this server.

## Step 7: Deploy updates without downtime

### One deploy script for the whole repo

PM2's `reload` is what makes backend deploys invisible to users. In cluster mode it starts new workers and stops the old ones only once the new ones are ready to accept connections. `restart`, by contrast, kills and restarts, which causes a brief outage. A deploy script then looks like this:

```bash
#!/usr/bin/env bash
# /var/www/myapp/deploy.sh: deploys the API and the frontend from the monorepo
set -euo pipefail
REPO=/var/www/myapp/repo

cd "$REPO"
git pull --ff-only

# Backend: build, migrate, then reload without downtime
cd "$REPO/apps/api"
npm ci
npm run build
npm run migrate            # if your app has migrations
pm2 reload ecosystem.config.js --update-env

# Frontend: rebuild in place; Nginx serves apps/web/dist directly
cd "$REPO/apps/web"
npm ci
npm run build

sleep 3
curl -fsS http://127.0.0.1:3000/api/health && echo "deploy ok"
```

`set -euo pipefail` stops the script at the first failure, so a broken build never reaches `pm2 reload`. Write migrations so the old code still works against the new schema, because for a few seconds both versions run side by side.

If `apps/web` is a server-rendered Next.js app rather than a static build, add `pm2 reload web` after its `npm run build` in the script.

**Optional:** once the deploy script works by hand, let CI run it. A GitHub Actions or GitLab CI job that logs in to the server over SSH with its own key and runs `deploy.sh` is enough for most teams.

### Watch it

- **Logs.** `pm2 logs` for the app, `/var/log/nginx/` for traffic and errors, and `journalctl` for the database's systemd service (`journalctl -u mongod` for MongoDB). Install `pm2-logrotate` so logs do not fill the disk.
- **Uptime.** Point an external monitor at `https://example.com/api/health` so you hear about an outage before your users tell you.
- **Resources.** Alert on disk space and memory. When the disk fills up, the database stops accepting writes.

## Pre-launch checklist

- Root login and password SSH disabled, firewall allowing only 22, 80 and 443
- Unattended security updates enabled
- Node.js on an LTS line
- Database on localhost, access control on, app user limited to one database
- Nightly backups copied off the server, and one restore actually tested
- App bound to 127.0.0.1, `trust proxy` set to loopback, graceful shutdown handled
- PM2 (or systemd) restarting the app on crash and on boot
- Nginx serving static files, SPA fallback in place, `index.html` not cached
- HTTPS from Certbot with a successful renewal dry run
- Deploys that reload the API without downtime
- Logs rotated, health checked from outside, disk and memory alerts set

None of these steps is exotic, and together they take an afternoon. In return you get a server you understand completely, a bill that does not surprise you, and a setup that scales a long way before you need anything more complicated.
