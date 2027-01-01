# How Online Multiplayer Games Stay in Sync

An online game is a distributed system with an unusual requirement: every participant must see a consistent world, and each one must feel that the world reacts instantly. Network latency makes it impossible to satisfy both completely. Netcode is the set of techniques that decide where the remaining delay and error are allowed to appear.

This article covers the main ones: the authoritative server, client-side prediction, reconciliation, entity interpolation, lag compensation, lockstep and rollback. It then compares the transports that carry them, and ends with a table for choosing an architecture.

**In short:** run the real simulation in one trusted place, predict the local player's actions, render remote players slightly in the past, and correct errors gradually. Where the simulation is deterministic, exchange inputs instead of state.

## The authoritative server

In the simplest design, each client announces its own results and the others believe them. One modified client is enough to break it.

Competitive games therefore use an **authoritative server**. Clients send *intent*, such as movement keys, aim and fire. The server validates it, advances the simulation and publishes the resulting state.

```ts
type InputPacket = { seq: number; dt: number; keys: number; aim: number };
type Snapshot = { tick: number; lastInput: number; entities: EntityState[] };
```

Two fields do most of the work later: `seq` numbers every input, and `lastInput` tells the client which of them the server has already applied.

The server advances in fixed steps called ticks. At 60 ticks a second it has 16.7 ms to read inputs, simulate the world and send snapshots. If a tick takes longer, every player in the match feels it.

Authority solves trust and creates latency. If a client waited for the server, pressing a key would have no visible effect for a full round trip.

## Client-side prediction and reconciliation

The client already has the player's input and the movement rules, so it can apply the input immediately and send it at the same time. This is **client-side prediction**.

The server remains the authority, and sometimes its result differs, for instance because another player was in the way. Its snapshot also describes the past: by the time it arrives, the client has predicted several more inputs. **Reconciliation** resolves both.

![Sequence diagram: the player's device applies inputs 1, 2 and 3 at once and sends them; the server answers with the state after input 1; the device takes that state, drops input 1 and replays inputs 2 and 3](/blog/multiplayer-prediction-reconciliation.svg)

```ts
function reconcile(snapshot: Snapshot) {
  player.state = ownState(snapshot);
  pending = pending.filter((input) => input.seq > snapshot.lastInput);
  for (const input of pending) applyInput(player.state, input);
}
```

If the prediction was right, the replay ends where the player already is, and nothing is visible. If it was wrong, the renderer should blend from the old position to the corrected one over a few frames. The simulation is corrected at once; only the picture is smoothed.

Prediction works only if client and server apply the same rules with the same time step. Sharing that code between both is the most reliable way to guarantee it.

## Entity interpolation

The client can't predict remote players well, because it doesn't have their inputs. It receives their states perhaps 20 times a second and renders at 60 Hz or more, so most frames fall between two snapshots.

**Extrapolation** continues the last known movement. It fails whenever a player turns or stops. **Interpolation** renders remote entities slightly in the past, where both neighbouring snapshots are already known:

```ts
const renderTime = now - interpolationDelay;
const part = (renderTime - a.time) / (b.time - a.time);
position = lerp(a.position, b.position, part);
```

The delay is a trade between smoothness and freshness. Glenn Fiedler's [analysis of snapshot interpolation](https://gafferongames.com/post/snapshot_interpolation/) recommends a buffer that survives two lost packets in a row, which is about three times the send interval:

| Snapshots per second | Interval | Buffer for two losses |
|---|---|---|
| 10 | 100 ms | about 300 ms, plus jitter |
| 20 | 50 ms | about 150 ms, plus jitter |
| 60 | 16.7 ms | about 50 ms, plus jitter |

Valve's Source engine has [long used a default of 100 ms](https://developer.valvesoftware.com/wiki/Interpolation). Sending more often shortens the delay, and costs bandwidth.

## Lag compensation

Interpolation has a consequence for shooting. Players aim at where a target *was*, because that is what their screen shows. When the shot reaches the server, the target has moved.

With **lag compensation**, the server keeps a short history of positions. For each shot it estimates what the shooter was looking at, moves the targets back to that moment and tests the hit there:

```text
rewind time = server time - one-way latency - interpolation delay
```

![Timeline of saved target positions: a shot arrives at the server now, and the hit is checked further back, at the time the shooter saw the target, after subtracting the one-way latency and the interpolation delay](/blog/multiplayer-lag-compensation.svg)

The history must be limited. Source keeps [one second](https://developer.valvesoftware.com/wiki/Lag_compensation). Without a limit, a player with a very poor connection, or one who pretends to have it, could hit targets far in the past.

The technique moves the unfairness rather than removing it. The shooter gets a hit that matches the screen, and the target is occasionally hit just after reaching cover.

## Deterministic lockstep and rollback

State synchronisation grows with the number of moving objects. The alternative is to exchange only inputs and let every machine compute the same result.

In **deterministic lockstep**, a step is simulated only when the inputs of all players for that step have arrived. Bandwidth then depends on the size of the inputs: as Fiedler puts it in [Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/), a million objects cost no more than one. That suits strategy games. The price is that everyone runs at the pace of the slowest connection.

**Rollback** removes the waiting. The game predicts the missing remote input, usually by repeating the last one, and continues. When the real input arrives and differs, it restores a saved state, applies the correct input and simulates forward to the present.

![Rollback: frames 3 to 6 were played with a guessed input; when the real input for frame 3 arrives, the state before frame 3 is restored and frames 3 to 6 are played again within one picture](/blog/multiplayer-rollback.svg)

The number of frames to replay is roughly the one-way delay divided by the frame time. At 80 ms and 60 Hz, that is about five. All of them must be simulated inside a single frame, along with normal rendering, so saving and restoring state has to be cheap. A [detailed account from fighting game developers](https://words.infil.net/w02-netcode-p5.html) describes a first version that used 32 ms of a 16 ms frame before it was optimised.

Both methods need **bit-exact determinism**, and floating-point results can differ between compilers, processors and JavaScript engines. Useful rules are a fixed time step, a fixed order of evaluation, seeded random numbers and a checksum of the state that players compare. I describe a practical case in [writing snooker ball physics in JavaScript](/blog/snooker-ball-physics-javascript).

## Keeping bandwidth under control

A naive snapshot is large. For 32 players at 40 bytes each, 20 times a second, the server sends every client about 25 KB a second, and the total for the match is 32 times that. Three techniques reduce it:

- **Quantisation.** Send a position as a 16-bit integer in a known range rather than a 64-bit float.
- **Delta compression.** Send only what has changed since the last snapshot the client acknowledged.
- **Interest management.** Don't send what the player cannot see. This also removes the data that wall hacks rely on.

In Fiedler's [worked example](https://gafferongames.com/post/snapshot_compression/), quantisation alone brought each object from 321 bits to 80, before any delta compression.

## Choosing a transport

| | WebSocket | WebRTC data channel | WebTransport |
|---|---|---|---|
| Runs over | TCP | SCTP over DTLS and UDP | HTTP/3, over QUIC and UDP |
| Ordering | Always ordered | Ordered or unordered | Per stream; datagrams unordered |
| Reliability | Always reliable | Can limit retransmission | Reliable streams, unreliable datagrams |
| Topology | Client to server | Peer to peer, or to a server | Client to server |
| Needs | Little | Signalling, STUN and often TURN | An HTTP/3 server |
| Support in browsers | Universal | Universal | [Baseline since March 2026](https://developer.mozilla.org/docs/Web/API/WebTransport_API) |

The important property is **head-of-line blocking**. TCP delivers bytes in order, so one lost packet delays everything behind it until it has been sent again. Position updates lose their value in that time, and a newer one would have replaced them anyway.

Data channels avoid this with [partial reliability](https://datatracker.ietf.org/doc/html/rfc8831), and QUIC with [unreliable datagrams](https://www.rfc-editor.org/rfc/rfc9221.html). Datagrams are still subject to congestion control, so they are not a way to send without limits.

A WebSocket remains a sound default for turn-based and slower games. It works on almost every network and is simple to run. Replace it when measurements show that packet loss, rather than distance or rendering, is what players notice.

## Selecting an architecture

| Game | Recommended approach |
|---|---|
| Turn-based: cards, chess, snooker | Authoritative server, one reliable message per move, idempotent retries |
| Shooter or action | Authoritative server, prediction, interpolation, lag compensation |
| Two-player fighting | Deterministic simulation with rollback |
| Real-time strategy | Deterministic lockstep |
| Physics shared by many players | Authoritative server with compressed snapshots |
| Casual co-operative | One player's device as host may be enough |

## Production checklist

- Test every day with added latency, jitter and packet loss, not only on a local network.
- Base all movement on elapsed time. Code that closes a fixed share of a gap per frame behaves differently at 60 and 120 Hz.
- Treat reconnection as a normal state, with a full snapshot on return.
- Version the protocol and the simulation, and refuse to mix versions.
- Record round-trip time, loss, corrections per minute and tick duration, and watch the 95th percentile rather than the average.
- Limit and validate everything a client can send.

## Common questions

**What is the difference between ping and tick rate?**
Ping is the time a message takes to travel to the server and back. Tick rate is how often the server advances the game. A high tick rate cannot repair a high ping.

**Is peer-to-peer faster than a dedicated server?**
It can be for two players who are close together, because the path is shorter. It gives up a neutral authority, and each peer may learn the other's IP address.

**What is the difference between interpolation and extrapolation?**
Interpolation draws between two known states and adds a small delay. Extrapolation guesses beyond the last known state, adds no delay and is wrong whenever the movement changes.

**Can a multiplayer server be written in Node.js?**
Yes. It suits turn-based and many casual real-time games. A heavy simulation should run in worker threads or another process, so that it doesn't block the network loop.

## Conclusion

Every technique here answers the same question: who sees the delay? Prediction hides it from the local player, interpolation moves it to remote players, lag compensation moves it to the target and rollback turns it into an occasional correction. A good design chooses deliberately, for the game being built.

For an applied example, see [idempotent moves and smooth aiming in a turn-based multiplayer game](/blog/turn-based-multiplayer-lost-messages-smooth-aim).

## Further reading

- Gabriel Gambetta, [Fast-Paced Multiplayer](https://www.gabrielgambetta.com/client-server-game-architecture.html), with a live demonstration
- Glenn Fiedler, [Snapshot Interpolation](https://gafferongames.com/post/snapshot_interpolation/), [Snapshot Compression](https://gafferongames.com/post/snapshot_compression/) and [Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/)
- Valve, [Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking)
