# One Snooker Rules Engine for the Server and the App

**In short:** write the rules as a pure function that takes the frame's state and an event and returns the new state. Pass house rules in as data, let the server decide real scores, and use an identical copy of the file in the app, guarded by a test that fails if the two differ. The same design makes offline scoring and undo predictable.

A snooker scoring app is only as good as its rules. If it gets a foul wrong, or lets a player pot a colour when a red is on, nobody at the table will trust it again. In Snooker Nova (the club platform I introduced in [Building SnookerApp](/blog/snookerapp-digital-scoreboard-for-snooker-clubs)) the rules live in one place: a single file of pure functions that scores real club frames on the server and also referees the 3D practice game on the phone.

This article explains how that engine is built, why it is pure, how the same code runs in two very different places without drifting apart, and how scoring keeps working when the club's internet does not.

## The state of a frame in six fields

Snooker sounds complicated, but the state the rules need is small:

- `redsRemaining`: how many reds are still on the table
- `nextShot`: `"red"`, `"colour"` (any colour, after a red), a specific colour during the final clearance, or `null` when the frame is over
- `clearanceIndex`: which colour is next once the reds are gone (yellow, green, brown, blue, pink, black)
- `colourOn`: whether a colour is on after a red
- `currentBreak` and `bestBreak`

The score itself is kept separately. The engine only answers the question "given this state and this event, what happens next?"

## Pure transitions

The core is one function:

```js
transitionSnooker(state, action, rules) // -> { state, turnPasses, legal, foul, points, ... }
```

An action is one of a handful of events: `frame_started`, `ball_potted` (with the ball and, for reds, how many went down), `miss`, `safety`, `turn_ended` or `foul`. The function never reads a database, a clock or the network. It takes the state and returns a new one, plus what the caller needs to know: whether the turn passes, whether the pot was legal, how many points it scored, and whether a ball has to be re-spotted.

Some of the rules it encodes:

- **A red is on while any remain; after a red, any colour is on.** A pot that is not on is a foul, and the break ends.
- **Several reds can go down in one shot**, and each scores a point.
- **Reds potted on a foul stay down and score nothing.** If that leaves no reds, the incoming player is on the lowest colour.
- **After the last red and its colour, the colours are taken in order**, yellow to black.
- **The foul penalty is the value of the highest ball involved, never less than four**: the ball on, the ball hit first, and anything potted.

Being pure makes the engine easy to test. A test sets up a state, applies an action and checks the result: one line per rule, no mocks. It also makes the engine easy to replay. Every action a club game records is stored in order, so the score at any point in a match can be rebuilt by folding the actions through the engine. That is how match replays and disputed results work.

## Rules are data

Clubs do not all play by the book, so the engine takes a `rules` object as well as the state. Ball values and the minimum foul penalty are configurable. So are a few behaviours clubs disagree on: whether ending a turn passes play to the next player, whether a foul always changes the turn, and whether an illegally potted ball is re-spotted. House rules cover things like flukes.

The biggest variation is **Century**, a popular local multi-player game played to a target score. Before a player may score, the frame has to be "opened" by potting an opening ball, which is the red by default or the blue if the club prefers. Clubs also choose whether the opening applies to everyone at once or to each player separately. After that, every ball is on, and reds come back to the table instead of staying down. All of it is a branch in the same engine, driven by `rules.century` and the house rules.

Supporting old data mattered too. Frames can be played with 1, 6, 10 or 15 reds. At one point the app also offered 9 reds by mistake. That option is gone, but games created with it still exist, so the engine still accepts 9 when it reads an old game's rules. Removing an option from the menu and removing it from the engine are two different decisions.

## The server decides the score

For real club games, the phone never calculates points. A player taps the ball that went down, and the app sends that event to the backend, which runs it through the engine and stores the authoritative result. The phone gets back a scoring view: the score, the legal balls for the next shot and the foul values to show on the buttons.

That split is deliberate. The app's scoring module holds only display helpers, such as ball colours, names and the Century target bounds, and imports no backend code, so the native builds stay self-contained. All the decisions are made in one place, which a dishonest client cannot change, and every recorded shot carries who recorded it and the score before and after.

## The same engine referees the practice game

The 3D practice table, whose [ball physics I wrote from scratch](/blog/snooker-ball-physics-javascript), needs a referee too. After a shot, the physics reports what happened on the table: the first ball the cue ball touched, every ball potted in order, and whether the cue ball went in. A small referee module turns that into the engine's language:

- **Nothing hit** is a foul (`missed_everything`).
- **The wrong ball hit first** is a foul (`wrong_ball_first`).
- **The cue ball potted** is an in-off (`in_off`), and the next player gets ball in hand in the D.
- **A ball potted that was not on** is a foul (`wrong_ball_potted`). When a colour is on, the colour hit first counts as the nominated ball, so potting a different colour is a foul too.

Otherwise the pot goes to `transitionSnooker` like any club shot. The referee also handles what the table needs and the scoreboard does not. Colours potted on a foul are re-spotted. A colour goes back to its own spot, or the highest-value free spot if its own is covered, or as close behind its own spot as it fits. A pocketed cue ball comes back at a free place in the D.

The question was how to share the engine between a Node backend and an Expo app that has no access to the backend's files. I chose the simplest answer that cannot drift: **the app holds a byte-for-byte copy of the engine file, and a test fails if the copy differs from the original.** It is one assertion that compares the two files. Change a rule in the backend without copying it to the app, and the app's test suite tells you. That beat setting up a shared package and a build step for a single file that changes rarely.

## Scoring offline, with undo

Club Wi-Fi drops, and mobile data in a basement club is unreliable, so club scoring has to keep going offline. Shots played without a connection wait in a queue on the device and are sent in order when the connection returns. The server then applies them through the engine as usual.

Undo is where offline gets tricky, because an undo can mean two different things. If the last action is a shot still in the local queue, undo just takes it back. It never reached the server, so the shot moves to a local redo list. If nothing of ours is queued, the undo is for a shot the server already has, and it can only be queued as an `undo` request to send later.

The planner for this is a pure function too, and it returns one of a few plans:

- `local`: take back a queued shot
- `cancel-redo`: drop a queued redo instead of sending both
- `queue-undo`: send an undo when the connection is back, but only if the server has more undoable shots than the undos already waiting
- nothing: undo is not possible offline, for example when undo needs another player's approval

Redo mirrors it, and a new shot clears the local redo list, just as it clears the server's. Keeping this as a small pure function with its own tests made the offline behaviour predictable. The scorer's buttons always match what will actually happen once the phone reconnects.

## What I would keep

- **Model the domain as pure transitions.** Testing, replays, offline queues and a game referee all became straightforward once the rules were a function from state and event to a new state.
- **Make rules data, not branches.** Clubs, variants and house rules are configuration, so a new house rule rarely touches the core.
- **Have one authority.** The server decides real scores, and the phone only reports what happened.
- **Copy plus a test can beat a shared package.** For one stable file used in two runtimes, an identical copy guarded by a test is simpler than a build pipeline and just as safe.

The next part of the practice game, a computer opponent and online play between friends, is in [a snooker computer opponent and online frames without a game server](/blog/snooker-ai-opponent-online-multiplayer).
