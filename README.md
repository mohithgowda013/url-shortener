# Shortly: URL shortener with analytics dashboard

**Live demo:** https://url-shortener-6t8r.onrender.com

Node.js, Express and SQLite on the back end; plain HTML, CSS and JavaScript on the front end.

## Features
- Short links with optional custom aliases
- Click tracking with referrer, browser and device stats
- Stats for all links or a single link
- Link deletion

## Run locally
Requires Node.js 24 or higher.

    git clone https://github.com/mohithgowda013/url-shortener.git
    cd url-shortener
    npm install
    npm start

Then open http://localhost:3000.

## Project structure
| File | Purpose |
|---|---|
| `db.js` | Creates the `links` and `clicks` tables |
| `server.js` | API routes and redirects |
| `public/index.html` | Page layout and styling |
| `public/app.js` | Calls the API and draws the dashboard |

## API
| Route | Purpose |
|---|---|
| `POST /api/links` | Create a link: `{"url": "...", "alias": "optional"}` |
| `GET /api/stats?code=` | Dashboard data |
| `DELETE /api/links/:code` | Delete a link and its clicks |
| `GET /:code` | Redirect |

## Design decisions
- **302 redirects:** browsers can cache 301s, which would hide repeat clicks.
- **Short codes:** 6 random URL-safe characters, checked for collisions.
- **Security:** parameterized queries against SQL injection; only http/https URLs are accepted, and the page uses `textContent` to prevent XSS.

## Known limitations
- No login, so anyone can create or delete links.
- No rate limiting or pagination.
- Data is in a SQLite file, so it is lost on restarts or redeploys without a persistent disk.

For production, I would add authentication, rate limiting, pagination and PostgreSQL.
