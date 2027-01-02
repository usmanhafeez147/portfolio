# Building SnookerApp: why snooker clubs need a digital scoreboard and back office

**In short:** many snooker clubs in Pakistan still keep score on a chalkboard and bill tables from a notebook. SnookerApp, now called Snooker Nova, replaces both. Players tap the ball they potted and the server works out the score, while club owners get table timers, members, tournaments and revenue in one place.

## World-class players, paper-run clubs

Pakistan produces world snooker champions, yet most of the clubs where those champions learn still keep score on a chalkboard and bill tables from a notebook. Muhammad Yousaf won the IBSF World Snooker Championship in 1994, Muhammad Asif has won it three times, and Ahsan Ramzan took the title in 2022 at just 16. Behind those names stand thousands of local clubs in Lahore, Karachi, Faisalabad and every mid-sized town, where the game is played every evening and almost nothing about it is recorded.

SnookerApp is my attempt to close that gap. It is a complete platform for cue sports: a mobile app that scores every shot by the rules, a portal that runs the club behind the tables, and an admin layer that keeps the whole network consistent. In this article I explain why I think it is needed, what it offers players and clubs, and how it keeps every score fair.

## Why a snooker club needs software

Walk into a typical club and you see the same pattern. The score lives on a slate or in someone's head, so a missed foul or a miscounted red turns into an argument, and nobody can prove what happened two shots ago. A frame ends and its result is gone; a player who wants to know his highest break or his record against a rival has nothing to look at.

The business side has the same weakness. Table time is billed per hour, but the start and stop times are usually written by hand, which leaves room for honest mistakes and dishonest ones. Members, staff duties, bookings and tournament draws sit in notebooks, WhatsApp groups and memory. A club owner who wants to know which tables earn the most, or how much revenue came in last month, has to rebuild the answer from scraps.

Tournaments suffer most. Fixtures are drawn on paper, results arrive by phone, and standings are updated when somebody finds the time. Spectators who cannot be in the room have no way to follow a match.

Generic scoring apps solve only a slice of this. They count points on one phone, but they do not know the rules well enough to settle a dispute, they do not run a club, and they do not connect a player's casual games to his club tournaments. The opportunity is a single system where the same scoring engine serves a friendly frame, a club game and a tournament final, and where the club's operations sit on the same records.

## What SnookerApp offers players

For a player, scoring takes one tap: you tap the ball you potted, and the app works out the rest. Breaks, fouls, free balls and a re-spotted black are calculated frame by frame by the rule engine, so nobody at the table has to do arithmetic or argue about it. The app supports singles between two players, multi-player singles, doubles between two teams, and Century, a popular local multi-player format. Singles and doubles can be played with 1, 6, 9 or 15 reds, which covers everything from a quick game to a full frame, and there is a simple counter for billiards and pool.

Every match builds a history. Players see their win rate, highest break, frame times with paused time left out, and head-to-head records against each rival. Leaderboards and achievement badges give regulars something to chase. Solo practice is tracked too, with pots, misses, accuracy and best break, but practice and manually entered scores are kept apart so they never affect rankings or tournament results.

The social side is built in. Players add friends, send game invites, and can include a guest by name when someone at the table has no account. A live scoreboard can be shared with spectators, and any match can be replayed afterwards. Club members enter tournaments, follow the draw, and watch fixtures and standings update as matches finish.

It also fits how people actually play here. The app runs on Android, iPhone and in the browser, it keeps scoring offline when the club's internet drops, and the interface is available in English, Urdu, Hindi and Turkish.

## What SnookerApp offers clubs

For a club owner, SnookerApp is a back office that runs alongside the tables. The club portal works on the web, and the same functions are available to owners on Android and iPhone. A club can run snooker tables, pool tables or both, and each table carries its own game type and hourly rate.

Table timers start and stop from the portal, so billing comes from recorded time instead of a handwritten note. Players with approved membership can request a table slot, and staff approve or decline the booking. Membership itself works by QR code: a player scans the club's code, and the club approves the request.

The owner decides who does what. Staff accounts carry their own permissions, so a scorer can record frames without seeing revenue, and a manager can handle members and tournaments. Announcements reach members directly, and club games use the same scoring engine as everything else.

Tournaments are run from the same place, with knockout and round-robin formats, fixtures linked to real games, and live scorers at the table. Revenue from tables and subscriptions is recorded per club, and club analytics show games, players, table usage, tournaments, memberships and revenue, all limited to that club's own data.

The platform is multi-tenant: many clubs share one system, and every club record carries its club's identity, so no club can see another's members or money. Clubs choose a subscription plan from the catalog, submit a payment reference, and a platform administrator approves the request. Online card payments are deliberately left out of the first version.

## Fair play by design

A scoreboard is only useful if both players trust it, so the central rule of SnookerApp is that the server decides the score. The phone only reports which ball went down. Points, fouls, frame winners and match results are calculated by the rule engine on the backend, and the opponent is notified once a shot has been accepted.

Several safeguards sit around that rule. Only the player at the table, or the club's appointed scorer, can record a shot. Every action carries a sequence number, so a replayed or out-of-order action is refused. Shots recorded faster than a person could play them are rejected and flagged for review.

Every shot is stored with who recorded it and the score before and after it, in an append-only history that is never overwritten. That history powers match replays, and it is the evidence when a result is disputed. Moderators can suspend a user or a club without deleting their history, and every moderation action is written to an audit log that names the administrator, the target, the old state, the new state and the reason.

## Talking to your stats through an AI assistant

SnookerApp includes its own MCP server (I wrote about [building one safely for live fleet data](/blog/mcp-server-ai-assistant-fleet-data) too), so a player or an administrator can connect an AI assistant such as Claude and ask questions in plain language. A player can ask how his win rate has moved this month or how he fares against a particular rival; an administrator can ask for a platform overview, pending club join requests or recent moderation cases.

The access is read-only and scoped to the person asking. A player creates a token in the app's settings and an administrator creates one in the admin portal. The MCP server holds no identity of its own: each call runs as that account through the same backend controllers the app and portal use, so the assistant can never see more than the person could see themselves. Each user can hold up to three tokens, any of them can be revoked instantly, and tokens are stored only as hashes.

## What is still open, and what comes next

Some questions are product decisions rather than engineering ones, and they remain open on purpose. They include the foul and winning rules for Century, frame and match structure, tie handling, tournament seeding, whether one player can belong to several clubs, and which payment provider and currencies to support. A rating system based on ELO is designed but switched off until its policy is approved.

The roadmap after the first version includes advanced player ratings, coaching, matchmaking, league management, multi-branch clubs, deeper analytics, and sponsorship and promotion tools for clubs. The architecture leaves room for each of them without touching the scoring core.

## How it is built: deeper dives

SnookerApp has since been renamed Snooker Nova, and it now includes a 3D practice table where players can practise alone, play the computer or play a friend online. I have written up the engineering behind it in three follow-up articles:

- [Writing snooker ball physics from scratch in JavaScript](/blog/snooker-ball-physics-javascript): sliding and rolling, screw and side, cushions and pocket jaws.
- [One snooker rules engine for the server and the app](/blog/snooker-rules-engine-server-and-app): the pure-function engine that scores every frame, and scoring offline with undo.
- [A snooker computer opponent and online frames without a game server](/blog/snooker-ai-opponent-online-multiplayer): how the computer chooses pots, position and safety, and how two phones share a frame.

## Closing thoughts

Snooker in Pakistan has the talent and the passion; what it lacks is infrastructure at club level. SnookerApp gives players a fair and permanent record of every frame they play, and gives clubs the tools to run tables, members, tournaments and revenue without paper. Building it has been an exercise in keeping one rule above all others: the score must be right, every time, for everyone at the table.

If you run a club and want to try it, you can request access at [snooker.thewebsters.tech](https://snooker.thewebsters.tech).
