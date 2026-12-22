# Shortly: URL shortener with analytics dashboard

Node.js + Express + SQLite on the back, plain HTML/CSS/JavaScript on the front.

## 1. Set up your MacBook (once)
1. Install **Node.js 24 LTS** from https://nodejs.org (download the macOS installer and open it).
2. Install **VS Code** from https://code.visualstudio.com
3. Open **Terminal** (press Cmd+Space, type "Terminal", press Return) and check:

       node -v     # should start with v24 or higher
       npm -v

## 2. Run the project
1. Double-click the downloaded zip to unzip it.
2. In Terminal, type `cd ` (with a space), drag the `url-shortener` folder onto the window, press Return.
3. Run:

       npm install     # downloads Express
       npm start

4. Open http://localhost:3000. Stop the server with Ctrl+C.

## 3. Try it
Paste a long URL, click **Shorten link**, then open the short link. The click count updates within 5 seconds.
Try Safari and Chrome to see the browser chart change. **Stats** filters the charts to one link.

## 4. What each file does
| File | Job |
|---|---|
| `db.js` | Creates two tables: `links` and `clicks` (one link has many clicks) |
| `server.js` | API routes and the redirect |
| `public/index.html` | Page layout and styling |
| `public/app.js` | Calls the API and draws the dashboard |

## 5. How it works
    Create:  browser -> POST /api/links -> validate -> make code -> save
    Visit:   browser -> GET /abc123 -> save click -> 302 redirect
    Stats:   dashboard -> GET /api/stats -> SQL COUNT and GROUP BY

| Route | Purpose |
|---|---|
| `POST /api/links` | Create (`{"url": "...", "alias": "optional"}`) |
| `GET /api/stats?code=` | Dashboard data |
| `DELETE /api/links/:code` | Delete a link and its clicks |
| `GET /:code` | Redirect |

## 6. Questions your reviewer may ask
- **Why 302, not 301?** Browsers cache 301 redirects, so repeat clicks would not be counted.
- **How are codes made?** 6 random URL-safe characters (64^6, about 68 billion), rechecked for collisions.
- **How do you stop SQL injection?** Values are passed through `?` placeholders.
- **And XSS?** Only http/https URLs are accepted, and the page uses `textContent`.
- **Limitations?** No login (anyone who can reach it can delete links), no rate limiting, runs locally,
  and the stats list is not paginated. For production: add those and move to PostgreSQL.

## 7. Put it on GitHub
Create an empty repository on github.com, then in the project folder:

    git init
    git add .
    git commit -m "URL shortener with dashboard"
    git branch -M main
    git remote add origin <your-repo-url>
    git push -u origin main

GitHub asks you to sign in; use a personal access token as the password, or use GitHub Desktop.

## Common problems
- `command not found: node`: reopen Terminal after installing.
- `Cannot find module 'node:sqlite'`: your Node is too old; install 24.
- `EADDRINUSE`: port busy. Run `PORT=4000 npm start`.
