# A Snooker Computer Opponent and Online Frames Without a Game Server

**In short:** the computer opponent is a search, not a trained model. It plays candidate shots through the real physics and rules and keeps the best one. Online, the shooter's device runs the shot and sends the result, the server checks the turn and the order of messages, and the other device replays the shot and then adopts the result it was sent.

The practice table in Snooker Nova started as a place to knock balls around alone. Players soon wanted someone to play against: the computer when the club is empty, and a friend at home when it is closed. This article covers both. It explains how the computer opponent picks its shots, from a simple ghost-ball aimer to a player that thinks about position and safety, and how two phones play an online frame when the server never runs any physics.

Both features rest on two earlier pieces: [hand-written ball physics](/blog/snooker-ball-physics-javascript) that always gives the same result for the same shot, and [a pure rules engine](/blog/snooker-rules-engine-server-and-app) that turns what happened on the table into a score or a foul.

## The simple opponent: ghost-ball aiming

Every snooker player learns the ghost-ball method. To pot a ball into a pocket, imagine a second ball touching the object ball, exactly opposite the pocket, and send the cue ball to where that ghost ball sits. The first computer player does exactly that, for every ball that is on and every pocket:

1. Find the ghost-ball position for that object ball and pocket.
2. Skip the pot if the cut is thinner than 75 degrees.
3. Check, with the aim predictor, that the cue ball would actually hit that ball first, and that no other ball blocks the object ball's path to the pocket.
4. Rate how hard the pot is: `(cue distance + 1.4 × pocket distance) / cos(cut)`. Long pots and thin cuts score as harder.

It plays the easiest pot. Its power comes from basic physics: a rolling ball loses speed as `v² = 2μgd`, and on a cut the object ball takes only `cos(cut)` of the cue ball's speed. So it works backwards from the pocket, through the contact, to the cue ball, adds a little to spare, and converts that into a power setting. When nothing pots, it plays a firm shot at the nearest ball that is on, so it at least makes a legal hit.

An `aimError` parameter adds a small error to its angle. That one number turns a perfect machine into an opponent a club player can beat.

## The hard opponent: play the shot before you play it

The simple player potted well but left itself nothing for the next shot and never played safe. The hard player takes a different approach: because the physics is deterministic and fast, it can **play each candidate shot in simulation, referee the result, and look at the table it leaves**, before choosing one. That is what a good player does when walking around the table.

### Aim at the middle of the window

A pocket accepts a range of aim angles, not one exact angle. The hard player finds that range, the pot's window, by trying angles around the line to the pocket in steps of a fraction of a degree. It runs each through the real object-ball path, including the jaws, and keeps the ones that drop the ball. It then aims at the middle of the window, which leaves the most margin for error. The width of the window, compared with how much its hand wobbles, tells it how sure the pot is.

### Position play

For each promising pot, at most eight of them, it tries three spins (screw, stun and top) at three weights. Each one is simulated and refereed. Shots that foul or miss the pot are dropped. For the rest, it looks at the layout left behind and rates the easiest next pot from 0 (nothing) to about 1 (a sitter). The score of a shot combines how sure the pot is with how good the next ball is, so it will choose a slightly harder pot that leaves a simple next red over an easy pot that leaves it snookered.

### Safety

If no pot is worth taking, it plays safe. For each ball that is on, it tries full, half and thin contacts on either side at three gentle weights. It referees each result and rates the table it leaves **from the opponent's side**: the easier the opponent's best pot, the worse the safety. If a safety happens to pot a ball, that is a bonus.

### A time budget

All of this runs on the phone, so the hard player has a deadline, by default about 600 ms, and plays the best shot found when time runs out. It always has a pot or a safety ready before it starts refining. It is also pure: the same table and the same settings always produce the same shot, which makes it testable. The tests check that it pots the ball on and keeps a break going, that with nothing to pot it plays a legal safety and stops thinking at the deadline, and that the simple bot can clear whole frames with the table and the score staying consistent throughout.

There is one more fairness rule. In frames against the hard computer, and in online frames, the aim guide does not draw the object ball's line. The computer judges angles without that help, so the player does too.

## Online frames without a physics server

The usual way to build online multiplayer is an authoritative game server that runs the simulation and streams state to clients. For a turn-based game like snooker, that is more machinery than the problem needs. Only one player is ever at the table, so I flipped it around:

1. **The shooter's device plays the shot.** It runs the physics and the referee locally, exactly as in a practice frame.
2. **It sends the shot and the resulting frame.** The shot is the aim angle, power, spin, cue elevation and where the cue ball was placed. The frame is every ball's position plus the referee's state after the shot.
3. **The server checks and relays.** It confirms that this player is in the frame, that it is their turn, and that they played from the latest position. Then it stores the frame and passes it on.
4. **The other device replays and adopts.** It plays the same shot through its own physics so the player watches it happen, then adopts the frame exactly as it was sent.

The replay is for the eyes; the frame that was sent is the truth. Different phones and JavaScript engines can disagree in the last decimal places of floating-point maths, and over a long shot full of collisions those tiny differences can grow. Adopting the sender's result means both devices always agree on the table, even if the replay drifted by a millimetre.

### Staying in step with a sequence number

Every frame carries a sequence number, `seq`. A shot is accepted only if it says which `seq` it was played from, and the server applies it with a single conditional update: find this match **with this seq and still active**, store the new frame, and increment `seq`. If two messages race, or a delayed retry arrives late, only one can match, and the other gets a clear "out of step: the table has moved on" refusal. That is optimistic concurrency, and it needs no locks.

The rest is plain Socket.IO. Each frame has a room. Shots are broadcast to it, and while a player lines up a shot, their aim is streamed too, so the opponent sees the cue move. An invite to a friend who is online expires after two minutes, and an unfinished frame expires after a day.

### Never trust the other phone

Since the server does not run the physics, a broken or tampered client could send anything as "the frame after my shot". So the receiving device checks every frame before playing it:

- Every ball must be a known kind with a short id, and its position must be on the table or only just past the cushions, where a ball can be dropping into a pocket.
- Spins, sink depths and similar values must be finite numbers in their allowed ranges.
- The number of reds, the pocket size and the turn order must match the frame's setup.
- **The seats and the setup always come from the server, never from the other device.** A client cannot rename players or switch the game mode by sending a different setup.

The server also caps the size of a stored frame at 100 KB. A real frame is some 30 balls and a small state object, far below that, so anything larger is refused outright.

A frame that does not hold together is refused. In a friendly game between two people who chose to play each other, that is the right level of trust: cheating would take effort and gain nothing, and nobody can corrupt the other person's app or the server.

## What I took from it

- **Deterministic simulation turns AI into search.** The hard opponent is not a trained model. It tries shots through the real physics and the real referee and keeps the best one, and that was enough to make a convincing club-level player.
- **Score the layout you leave, not only the pot you make.** Position play and safety both came from one function that rates how good a table is for the next player.
- **Turn-based games don't need a simulation server.** Let the active player's device simulate, have the server check order and relay, and let the other device replay for show and adopt the result.
- **Validate peer data like user input.** Anything that comes from another device is checked before it is used.

Snooker Nova is live at [snooker.thewebsters.tech](https://snooker.thewebsters.tech). If you build multi-tenant backends, [live GPS tracking with Socket.IO and Redis](/blog/live-gps-tracking-socket-io-redis) covers the real-time side at a larger scale.
