# Writing Snooker Ball Physics from Scratch in JavaScript

**In short:** store each ball's travel velocity, its rolling velocity and its side spin. Friction acts on the difference between the first two, so sliding, stun, screw and top spin come from one rule. Follow cushion impacts in small steps of impulse, use one geometry for drawing and physics, and keep the simulation deterministic so that previews, a computer opponent and replays can all use it.

Snooker Nova (formerly SnookerApp, which I introduced in [Building SnookerApp](/blog/snookerapp-digital-scoreboard-for-snooker-clubs)) scores real frames in snooker clubs. It also has a practice table: a 3D snooker game where players can knock balls around between matches, play the computer, or play a friend online. A general-purpose physics engine was the obvious place to start, and I decided against it early. Snooker depends on details those engines do not model: a ball that slides before it rolls, screw and stun, side spin that bites off a cushion, and pockets with real jaws. So the practice table runs on hand-written JavaScript physics with no dependencies, in one file of under 900 lines, comments included.

This article walks through that physics: the model each ball carries, how a cue strike becomes spin, how friction turns sliding into rolling, how balls hit each other and the cushions, and the engineering choices that keep it fast and deterministic on a phone.

## Units, the table and what a ball knows

Everything is in millimetres and seconds. The table bed is 3569 mm by 1778 mm and a ball's radius is 26.25 mm, the dimensions of a full-size match table. The spots, the baulk line and the D come from the same constants, so the rack, the referee and the drawing all agree on where the black spot is.

Each ball carries five numbers besides its position:

- its velocity across the cloth (`vx`, `vy`)
- its **rolling velocity** (`sx`, `sy`), the speed its spin would carry it at if it were rolling without slipping
- its **side spin** (`side`), measured in millimetres per second at the ball's equator

The rolling velocity is the key idea. A ball that rolls naturally has `s` equal to `v`. A stun shot leaves the cue ball with `s` at zero: it slides with no spin. A screw shot leaves `s` pointing backwards. Everything a player thinks of as spin, apart from side, is just the difference between `v` and `s`, and friction works on that difference.

## From a cue strike to spin

A strike takes an aim angle, a power from 0 to 1, where the tip hits the ball, and how far the cue is raised. Power maps to cue ball speed on an eased curve, so the low end is easy to control:

```js
speed = minCueSpeed + power ** 1.5 * (maxCueSpeed - minCueSpeed); // 180 to 6200 mm/s
```

A solid sphere struck at a height `h` off centre gets a spin of `R·ω = 2.5 · v · h / R`. The 2.5 is the 5/2 that comes from a solid ball's moment of inertia. So hitting above centre adds top spin (rolling velocity ahead of the ball), and hitting below adds screw.

Raising the cue does two things. Some of the push goes down into the slate instead of along the cloth, so the ball travels slower for the same stroke. And side spin tilts: with a level cue, side spins the ball about the vertical, which only shows up at the cushions and in the throw on the object ball. With the butt raised, part of that spin lies about the line of the shot instead, and the cloth turns it into a curve while the ball slides. That is a swerve, and with the cue nearly upright, a massé. The model allows up to 75 degrees of elevation.

The cue is also raised automatically when it has to be. With the cue ball close to a cushion or with another ball just behind it, the butt goes up just enough for the cue to clear the cushion, the rail or that ball, as a player would do. The same geometry limits how low the tip can strike, so you cannot play a deep screw shot with the cue ball frozen against the cushion.

Tips can miscue too. The tip grips the ball only while the push stays inside its friction cone. A freshly chalked tip has a friction coefficient of about 0.67 and a bare one about 0.08. As the chalk wears down, a strike far from centre slips, and the ball goes off line with a share of the power and the wrong spin. Chalking the cue is part of the game, not decoration.

## Sliding, then rolling

Friction is where snooker physics earns its keep. Each step looks at the **slip**, the difference between the ball's velocity and its rolling velocity:

- **Sliding** (slip is large): sliding friction (μ = 0.2) pushes against the slip. It slows the ball and pushes the rolling velocity towards the velocity, 2.5 times as fast. That ratio is again the solid ball's 5/2, and it is what makes a stunned ball pick up natural roll at 5/7 of its starting speed, as real balls do.
- **Rolling** (slip is close to zero): the spin matches the travel, and the cloth slows the ball with a small, steady rolling resistance (0.0128 of its weight), the same at every speed.

An earlier version also had a drag that grew with speed, which I had added because it looked right in playtesting. Then I checked it against measurements. [Mathavan, Jackson and Parkin (2009)](https://forums.azbilliards.com/attachments/application_of_high-speed_imaging_to_determine_the-pdf.691242/) filmed balls on a snooker table and found that a rolling ball slows by about 0.125 m/s² whatever its speed. So I removed the drag and set the rolling resistance from their figure. Side spin decays on its own schedule, and a ball that has stopped keeps none of it.

## Ball on ball

When two balls touch, the code first pushes them apart so they never sink into each other, then exchanges momentum along the line of centres. With equal masses and a restitution of 0.95, the normal components of the velocities nearly swap: the cue ball stops almost dead on a full contact, and the object ball takes nearly all of the speed.

Real balls also grip each other a little while they touch. That grip slows the balls sliding past each other along the tangent, which throws the object ball slightly off the pure line of centres on a cut. The grip is capped by the force of the impact, and it weakens as the surfaces slide past each other faster: the coefficient falls from about 0.12 at a standstill to 0.05 at 1 m/s and 0.02 at 3 m/s. So a soft cut throws more than a hard one. Players notice this when they cut a thin ball softly and it does not quite go where the geometry says.

## Cushions with a nose

Cushions were the hardest part. A snooker cushion's nose meets the ball above its centre, at 7/5 of the radius. So the cushion pushes down through the ball into the cloth as well as back across the table. While the ball and the cushion touch, the ball is sliding on the cushion's rubber and on the cloth at the same time, and both grip it. That is what takes speed off a ball running along the cushion, reverses its roll, and lets side spin change the rebound angle.

A single bounce formula cannot capture that, so the impact is followed in small steps of impulse, after the model by [Mathavan and colleagues (2010)](https://forums.azbilliards.com/attachments/smathavanetalimechemes-pdf.690515/):

1. **Compression:** apply small pushes until the ball stops moving into the cushion, adding up the work done.
2. **Restitution:** keep pushing until the cushion has given back the restitution's share of that work.
3. At every step, work out how fast the contact points slip on the rubber and on the cloth, and apply friction against that slip, never more than it takes to stop the slip.

Restitution itself depends on speed: 0.98 up to a little over 1 m/s, falling to about 0.63 for the hardest hit, because a cushion gives back less of a fast ball's speed. With those values, a ball rolling straight into the cushion comes off within about 2% of the speed filmed in the 2009 study, for balls arriving at 1 to 3.5 m/s. About 60 small steps per impact is plenty, and it runs only on the few frames where a ball actually touches a cushion.

## Pockets that match what you see

A pocket is not a circle cut into a rectangle. Corner and middle pockets have angled jaws with rounded tips, and a snooker pocket has a shelf, the strip of cloth between the jaws and the drop. A ball can catch the jaw, rattle and stay out, or hit the knuckle and drop in.

The geometry module builds the jaws as cushion segments and the drops as circles, and **the same geometry draws the table and runs the physics**. A ball drops where you see the hole and bounces off the jaw where you see the jaw. Pockets come in three sizes: easy, medium (close to a match table, about 86 mm across a corner's jaws) and hard (tight, like a tournament template). A ball drops when its centre passes over a hole. The fall itself is animated with gravity and the ball's incoming speed, kept inside the hole's wall, so balls fall like balls instead of fading out.

## Keeping it fast and deterministic

The whole shot is simulated before anything is animated. `simulateShot` runs the table to rest and returns frames at 60 per second, plus a list of events: the first ball hit, each ball-to-ball contact, each cushion and each pot. Several choices keep this cheap enough to run many times per second on a mid-range Android phone:

- **An adaptive time step.** The base step is 1 ms. The step halves when the fastest ball is very quick and doubles when everything is slow, so no ball moves more than about 3 mm per step. Fast breaks stay accurate and slow endings stay cheap.
- **Only moving balls collide.** Collision checks run only for pairs where at least one ball is moving, with a quick bounding-box test first, and each pair of moving balls is checked once.
- **Cushions only near the edge.** The cushion and jaw segments are kept in a grid, so a ball is tested only against the few beside it.
- **No randomness in the physics.** The same balls and the same strike always give the same result. Randomness lives outside, in the miscue model and in the computer player's aim, where a seeded random source can be passed in.

Determinism turned out to be worth far more than tidiness. Because `simulateShot` is a pure function, everything else in the game can reuse it:

- **The aim guide** shows where the object ball goes by simulating it alone along its line, stopping at the first pocket or cushion. It also plays on through a few jaw touches, because a ball can rattle and still drop, and the guide can then say whether the shot pots and in which pocket.
- **The computer opponent** tries candidate shots through the same physics and referee before choosing one, which I cover in [a snooker computer opponent and online frames without a game server](/blog/snooker-ai-opponent-online-multiplayer).
- **Online frames** replay a friend's shot on your device from the shot alone.
- **The tests** pin down physical behaviour as plain Node tests that read like a coaching manual: a stun shot straight into a ball stops the cue ball dead, screw brings it back and top spin follows through, running side opens the angle off a cushion and check side closes it, and the same shot always ends the same way. Each module has its own test file, so a tweak to a constant that breaks screw-back shows up immediately.

## Drawing it in 3D on phones and the web

Rendering is separate from physics. The table, cushions, pockets, balls, cue and aim guide are a three.js scene built in the same table millimetres, seen through a set of cameras: overhead, a player's view behind the cue ball, and views that follow the shot. One module serves both the web build, drawing to a canvas, and the Android and iPhone apps through an `expo-gl` context, so there is a single renderer to maintain.

The camera code produces the view and projection matrices that three.js renders with, and the touch handling uses the same matrices in reverse. So a touch on the screen maps to exactly the table point that was drawn there, which is what makes aiming by dragging feel precise in the player's view.

## What I learned

- **Pick the state variables carefully.** Storing rolling velocity rather than angular velocity made sliding, stun, screw and top spin a single rule about slip, and most of the model fell out of that.
- **Use the physics papers.** My drag term felt right and was wrong. The cushion model is the part players notice most, and the published impulse model was far better than any formula I tuned by hand.
- **One geometry, shared.** If the drawing and the physics disagree about a pocket by two millimetres, players see a ball "go through" a jaw. Sharing the geometry removed a whole class of bugs.
- **Determinism is a feature.** It gave me previews, a computer opponent, replays and online play almost for free.

Snooker Nova is live at [snooker.thewebsters.tech](https://snooker.thewebsters.tech). The rules side of the practice table, how a shot becomes a score or a foul, is in [one snooker rules engine for the server and the app](/blog/snooker-rules-engine-server-and-app).
