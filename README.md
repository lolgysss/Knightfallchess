# Knightfall Chess — your own chess website

This folder is a complete chess website with **real online multiplayer**:

- matchmaking (create a challenge → anyone on the site can accept it)
- the server checks every move and runs the clocks, so nobody can cheat by editing the page
- **official Elo ratings** stored on the server, plus a **leaderboard**
- spectating live games, draw offers, resigning, rematches
- a player who drops out gets 30 seconds to reconnect and continue the game

The same page also has 11 computer opponents (up to **Sivanek Bot, 4000**), a **daily puzzle**,
practice puzzles, game review and Elo for computer games and puzzles (those two are stored in each
player's browser).

```
server.js          the game server (also serves the website)
package.json       dependencies: ws (WebSockets) and chess.js (rules)
public/            the website itself (index.html + js/)
public/js/config.js  where the page finds the server
data/players.json  created automatically — everyone's ratings
```

## 1. Try it on your computer (2 minutes)

You need Node.js 18 or newer (https://nodejs.org).

```
npm install
npm start
```

Open http://localhost:3000 in two different browsers (or one normal + one private window),
create a challenge in one, accept it in the other.

## 2. Put it online — step by step (free, about 10 minutes, no coding)

**A. Put the files on GitHub**
1. Make a free account at https://github.com and sign in.
2. Click **+** (top right) → **New repository**. Name it `knightfall-chess`, choose **Public**, click **Create repository**.
3. On the new page click **uploading an existing file**.
4. Unzip `knightfall-chess-website.zip` on your computer, open the `knightfall-chess-website` folder,
   select **everything inside it** (`public`, `server.js`, `package.json`, `render.yaml`, `README.md`)
   and drag it into the GitHub page. Wait for the upload, then click **Commit changes**.

**B. Start the server on Render**
1. Make a free account at https://render.com (you can sign in with GitHub).
2. Click **New +** → **Blueprint** → connect your GitHub → pick `knightfall-chess` → **Apply**.
   (The `render.yaml` file tells Render everything: Node, `npm install`, `npm start`, free plan.)
3. Wait 2–4 minutes until it says **Live**. Your site address is shown at the top, like
   `https://knightfall-chess.onrender.com`. Open it — that is your chess website, multiplayer included.
4. Want your own name like `chess.yourname.com`? In Render open the service → **Settings → Custom Domains**.

To change something later, edit or re-upload the file on GitHub — Render redeploys by itself.

Things to know about free hosting:
- Render's free tier goes to sleep after ~15 minutes without visitors; the first visit after that
  takes up to a minute to wake it.
- On the free tier the disk is wiped when the service restarts or redeploys, which **resets the
  ratings**. To keep ratings forever, add a persistent disk (paid) and set the environment variable
  `DATA_FILE=/var/data/players.json` (the disk's mount path), or use Railway / Fly.io with a volume,
  or any small VPS.

## 3. Already have a website somewhere else?

Upload everything inside `public/` to your website, run `server.js` on a host from step 2, and edit
`public/js/config.js` on your website:

```js
window.KF_SERVER = 'wss://knightfall-xyz.onrender.com/ws';
```

(`wss://` + your server's address + `/ws`.) Keep `js/stockfish.js` next to the page — it's the
chess engine the computer opponents use.

## Power Week (limited-time online event)

While the event runs, the **Play online** page shows a countdown banner and a **Power match** checkbox.
In a power match both players get the Rulemaker's 7 powers (each once per game). The server checks
every power just like normal moves. Power matches are just for fun and **do not change ratings**.

The event ends at the date in the `POWER_EVENT_END` setting (default 4 January 2027).
To change it: Render → your service → **Environment** → edit `POWER_EVENT_END`
(format `2027-02-01T23:59:59+01:00`) → **Save changes**. Set a date in the past to switch it off,
a new future date to run it again.

## Notes

- Players are recognised by a random key saved in their browser; clearing browser data gives them a
  fresh account (new 1200 rating).
- Games with fewer than 2 moves are aborted and not rated. New players' ratings move faster
  (K = 40 for the first 20 games, then 20; 10 above 2400).
- Leaderboard as JSON: `/api/leaderboard`. Health check: `/health`.

Credits: Stockfish engine (GPLv3), chess.js (BSD), pieces by Colin M.L. Burnett (CC BY-SA 3.0).
