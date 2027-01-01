# Idempotent Moves and Smooth Aiming in a Turn-Based Multiplayer Game

Turn-based games are often considered the easy case of multiplayer. Nothing has to react within a frame, and only one player acts at a time. What they need instead is reliability: a move must take effect exactly once, even if the connection fails while it is being sent.

This article describes two changes to the online mode of [Snooker Nova](https://snooker.thewebsters.tech), a 3D snooker and pool game for the browser and Android. The first makes a shot survive a lost connection. The second replaces frame-based smoothing of the opponent's aim with time-based interpolation. Both come with the design, the code and the failure tests.

**In short:** give every move an id created by the client, store the last accepted id in the same write as the move, and retry only when there is no answer. For remote movement, keep timestamped samples and render about two update intervals in the past.

## Architecture

The server doesn't simulate the balls while a frame is being played. Each shot follows this path:

1. The shooter's client runs the physics and the referee, and shows the shot at once.
2. It sends the shot parameters, the resulting state and the sequence number it played from.
3. The server validates the turn, the clock and the sequence number, then stores the state with a conditional update.
4. The opponent's client replays the shot from its parameters and settles on the stored state.

The conditional update is a form of optimistic concurrency control. It succeeds only if the match is still at the expected sequence number:

```js
const updated = await TableMatch.findOneAndUpdate(
  { _id: match._id, seq: match.seq, status: "active" },
  { $set: { state, lastShot }, $inc: { seq: 1 } },
  { returnDocument: "after" },
);
```

This already prevented a stale or concurrent shot from being applied. I covered that part in [online frames without a game server](/blog/snooker-ai-opponent-online-multiplayer). It did not help a player whose connection failed at the wrong moment.

## Part 1: a move that must count exactly once

### The ambiguity of a timeout

When a request times out, the client cannot tell two cases apart:

- **The request was lost.** The server knows nothing, and the shot has to be sent again.
- **The response was lost.** The server has applied the shot, and sending it again must not apply it twice.

The earlier version resolved this by reloading the server's state. That was always consistent. In the first case, however, it undid a shot the player had just watched.

No protocol can promise exactly-once *delivery* over an unreliable network. What can be achieved is an exactly-once *effect*: deliver at least once, and make processing **idempotent**. Payment APIs rely on the same principle, and Stripe's article on [idempotency keys](https://stripe.com/blog/idempotency) is a good general introduction.

![Two sequence diagrams: in the first the shot is lost, sent again with the same id and played once; in the second the answer is lost, the repeated shot is recognised by its id and only the answer is sent again](/blog/lost-shot-same-id.svg)

### The server side

The client creates one id for each shot and reuses it for every attempt. The server stores it as `lastShot`, together with the seat and the new sequence number. Before any other validation, it checks for a repeat:

```js
function takenShot(match, payload, seat) {
  const id = shotIdOf(payload);
  const last = match.lastShot;
  if (!id || !last || last.id !== id || last.by !== seat) return null;
  if (last.seq !== match.seq || payload.seq !== match.seq - 1) return null;
  return { seq: match.seq, turnEndsIn: turnEndsIn(match) };
}
```

A recognised repeat returns the current sequence number and clock. It writes nothing and broadcasts nothing. The complete decision looks like this:

| Id | Seat | Sequence number | Result |
|---|---|---|---|
| New | Player to move | Current | Validate, store and broadcast |
| Same as `lastShot` | Same player | Just applied | Repeat the answer, no effect |
| Same as `lastShot` | Other player | Any | Refuse |
| Any | Any | Older | Refuse: the table has moved on |

Three details matter here:

- **The id is stored in the same atomic write as the move.** With two writes, a crash between them would leave a move whose repeat is not recognised.
- **Two copies may arrive at the same time.** Both pass the first check, and only one wins the conditional update. The other reads the match again, finds its own id and returns the normal answer.
- **One stored id is sufficient.** Play cannot continue until the shot has been settled, so there is never more than one unresolved move. No table of keys and no expiry job are needed.

### The client side

The client retries only if there was *no answer*. A refusal such as "time is up" is an answer, and it is final.

```js
export async function sendUntilAnswered(send, { lost, wanted, pause, now, forMs }) {
  const until = now() + forMs;
  for (;;) {
    try {
      return await send();
    } catch (error) {
      if (!lost(error) || !wanted() || now() >= until) throw error;
      await pause(RESEND_PAUSE_MS);
      if (!wanted()) throw error;
    }
  }
}
```

| Setting | Value | Reason |
|---|---|---|
| Timeout per attempt | 5 s | Longer than a slow mobile round trip |
| Pause between attempts | 400 ms | Resumes quickly after a reconnect |
| Give up after | 60 s | After that, the server's state is loaded |

A fixed pause is acceptable because one client has at most one request open. A public API with many clients should use exponential backoff with jitter, so that they don't all return at the same moment after an outage.

The clock rules did not change. A shot that first reaches the server after the time limit is refused, even if the network was at fault. Otherwise, disconnecting would be a way to gain time.

### Reconnection was part of the problem

After a reconnect, the client used to load the match immediately. While a shot was still waiting for its answer, that state did not contain it, so the recovery code itself undid the shot.

The client now rejoins the room, waits for the pending shot to settle, and loads the full state only if the server is ahead.

## Part 2: smooth remote aiming

While a player aims, the client sends angle, power and, when the cue ball is in hand, its position. It does so at most 20 times a second and marks the messages as volatile, which means they may be dropped. The opponent's screen refreshes at 60 or 120 Hz.

### Why easing per frame is wrong

The first version closed 35% of the remaining gap in every frame. After *n* frames, the remaining gap is 0.65ⁿ, which depends on the refresh rate:

| Display | Frames in 50 ms | Gap closed |
|---|---|---|
| 60 Hz | 3 | 73% |
| 120 Hz | 6 | 92% |

Speed also falls as the gap closes, and it rises again with each update. A steady turn of the cue is therefore drawn as a series of small pulses. Power was not smoothed at all.

![Chart of a steady 300 millisecond turn: closing 35 percent of the gap in each picture gives a wavy line, while interpolation by time gives a straight line that runs 100 milliseconds later](/blog/aim-smoothing-curves.svg)

### Interpolation by time

Each sample is now stored with its arrival time, and the client renders the state of 100 ms ago:

```js
const time = now - AIM_DELAY_MS;
const part = (time - from.at) / (to.at - from.at);
const turn = Math.atan2(Math.sin(to.angle - from.angle), Math.cos(to.angle - from.angle));
angle = from.angle + turn * part;
power = from.power + (to.power - from.power) * part;
```

- **Delay.** 100 ms is two update intervals, so one update can be lost without a visible gap. Fiedler's [rule of thumb](https://gafferongames.com/post/snapshot_interpolation/) for fast games is three intervals. Here the aim is only watched and decides nothing, so we chose the shorter delay.
- **Angles.** `atan2` of the sine and cosine gives the shortest turn. Plain subtraction between 179° and -179° would rotate the cue by 358°.
- **Battery.** The animation loop stops when the last sample has been reached, and starts again with the next update.
- **Handover.** The buffer is cleared when a shot starts, when the turn changes and on a timeout, so an old aim never moves the cue during the next turn.

## Verification

Network code that has only run on a good network has not been tested. We checked it at three levels.

**Unit tests** receive the clock as a parameter, so a minute of retries runs in milliseconds. One of them asserts that the aim follows the same path at 60 and 120 Hz.

**Integration tests** send the same shot twice at once and then a third time. They assert one state change, one broadcast and the same answer each time. They also cover a changed id, the wrong player, malformed ids and an expired clock.

**Fault injection** used a real game in the browser against a scripted opponent. We replaced `WebSocket.prototype.send` so that the connection closed exactly when the shot was sent:

| Fault | Time until resent | State changes | Opponent saw |
|---|---|---|---|
| Request lost | 0.5 s | 1 | One shot |
| Response lost | 0.8 s | 1 | One shot |

These times are from a local server. On a mobile network, the time to reconnect dominates.

For the aim, we recorded the displayed power in 182 consecutive frames while the opponent changed it between 10% and 90%. The largest step between two frames was one percentage point.

## Lessons

- A timeout means *unknown*, not *failed*. Design the protocol for that state.
- Make the operation idempotent first, and then retry freely.
- Store the idempotency key in the same transaction as the effect.
- Retry on silence, never on a refusal.
- Animate by elapsed time, never by frame count.
- Review recovery paths as carefully as the main path. They run at the worst moments.

The pattern applies well beyond games. Payments, bookings and form submissions all face the same ambiguity, and the same small key resolves it.

For the wider picture, including prediction, lag compensation and rollback, read [how online multiplayer games stay in sync](/blog/how-online-multiplayer-games-stay-in-sync).
