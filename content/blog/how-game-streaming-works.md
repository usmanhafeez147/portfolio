# How Game Streaming Works: Cloud Gaming, Live Broadcasts and Event Streams

The term "game streaming" covers three different systems. In cloud gaming, a remote machine runs the game and sends video to the player. In a live broadcast, one player's video is distributed to an audience. In an in-game spectator mode, the viewer's own client draws the match from a stream of events.

They differ in latency budget, cost per viewer and failure behaviour, so a design that suits one is usually wrong for another. This article explains how each works and ends with measurements from a real game.

![Three pipelines: cloud gaming sends input to a cloud GPU, an encoder and the player's screen; a live broadcast goes from a streamer through a transcoder and a CDN to many viewers; watching inside the game sends an event of a few kilobytes that the watcher's device draws](/blog/three-kinds-of-game-streaming.svg)

**In short:** cloud gaming is interactive video with almost no buffer. Broadcasting trades seconds of delay for cheap distribution. Event streaming avoids video and costs kilobytes, but it requires the game on the viewer's device.

## Cloud gaming: interactive video

The game runs on a server with a GPU. The client sends input and displays video. The delay a player feels is the sum of the whole chain:

```text
input latency = uplink + game frame + capture and encode
              + downlink + jitter buffer + decode + display
```

Several stages overlap between consecutive frames, which raises throughput but doesn't shorten the path of a single input. At 60 frames a second, each frame lasts 16.7 ms, so losing even one in encoding or display is noticeable.

The network is usually the largest part, and distance sets its lower limit. That is why providers place servers in many regions. NVIDIA requires [less than 80 ms to a GeForce NOW data centre](https://www.nvidia.com/en-gb/geforce-now/system-reqs/), and lists these connection speeds for its desktop apps:

| Resolution | Frame rate | Required speed |
|---|---|---|
| 1280 × 720 | 60 fps | 15 Mbps |
| 1920 × 1080 | 60 fps | 25 Mbps |
| 2560 × 1440 | 120 fps | 35 Mbps |
| 3840 × 2160 | 120 fps | 45 Mbps |

### Why ordinary video techniques don't transfer

Film streaming hides network problems behind a buffer of several seconds. An interactive stream cannot, because the next frame depends on input that doesn't exist yet. This leads to different encoder settings:

- **No B-frames.** They refer to later frames, so the encoder would have to wait for them.
- **Tight rate control.** A large keyframe takes longer to send and delays what follows, so its cost is often spread over several frames.
- **Loss recovery without waiting.** Forward error correction, or a request for a new reference frame, replaces long retransmissions.
- **Fast adaptation.** When bandwidth falls, the encoder reduces the bitrate within a fraction of a second.

The economics differ as well. Each player occupies part of a GPU for the whole session, so cost grows in a straight line with the number of players.

## Live broadcasting: one source, many viewers

A broadcast has one source and possibly hundreds of thousands of viewers, and none of them influences the game. A few seconds of delay are acceptable, and that is what makes large audiences affordable.

1. **Ingest.** The streamer's encoder sends one stream to the platform, commonly [around 6 Mbps for 1080p60](https://www.dacast.com/blog/twitch-bitrate/).
2. **Transcoding.** The platform produces several resolutions and bitrates.
3. **Packaging.** Each is cut into segments and listed in a playlist, as in HLS or DASH.
4. **Distribution.** A CDN caches the segments close to the viewers.
5. **Playback.** The player buffers a few segments and changes quality as bandwidth changes.

Because segments are ordinary HTTP files, they can be cached. AWS points out that with HLS or DASH [an additional viewer costs almost nothing at the origin](https://docs.aws.amazon.com/wellarchitected/latest/streaming-media-lens/smperf06-bp02.html), while with WebRTC the thousandth viewer costs as much as the first.

### Where the delay comes from

The delay of segmented streaming can be estimated simply:

```text
delay ≈ segment duration × buffered segments + encoding + delivery
```

Traditional HLS uses segments of 6 to 10 seconds, and players buffer about three of them. Mux puts the result at [roughly 20 to 45 seconds](https://www.mux.com/articles/low-latency-live-streaming-developers-guide-ll-hls-webrtc-cmaf). Shorter segments reduce it, at the price of more requests and less protection against network problems.

**Low-Latency HLS** divides segments into parts of about 200 to 300 ms. The playlist announces each part before its segment is complete, and the server holds a playlist request open until something new exists, so the player doesn't have to poll.

| Method | Typical delay | Scales through | Suitable for |
|---|---|---|---|
| HLS or DASH | 5 to 45 s, depending on segments | CDN cache | Very large audiences |
| Low-Latency HLS | about 2 to 4 s | CDN with support for parts | Large audiences with live chat |
| WebRTC | about 0.1 to 0.5 s | Media servers (SFU), one session per viewer | Auctions, coaching, co-streaming |

The ranges combine figures from AWS and Mux. Real values depend on the encoder, the player and the network.

AWS suggests a useful test: choose WebRTC only if sub-second delay changes the product. If viewers just need to be within a few seconds of live, a low-latency HTTP method is simpler and cheaper.

## Event streaming: spectators without video

A viewer who has the game already owns the models, the textures and the simulation code. Sending pictures of them is redundant. It is enough to send **what happened** and let the client reconstruct the match.

The approach is well established. Valve's [broadcast system for Counter-Strike: Global Offensive](https://developer.valvesoftware.com/wiki/Counter-Strike:_Global_Offensive_Broadcast) distributes game data in numbered fragments of three seconds over HTTP. It gains the caching advantages of HLS without carrying any video.

Snooker Nova uses a simpler version for its online tournaments. A spectator first receives the current state of the table, and then the same aim, shot and score messages as the two players. The spectator's device replays each shot with the same physics and settles on the stored result.

### Measurement

We measured one hard break-off in 9-ball, in which the balls took 5.6 seconds to come to rest:

![Bar chart on a logarithmic scale: the shot alone is 102 bytes, the shot with the final table 2.7 kilobytes, every ball position as JSON 121 kilobytes, and 1080p video at 6 megabits per second 4.2 megabytes](/blog/game-stream-data-sizes.svg)

| Representation | Size | Compared with event and state |
|---|---|---|
| Shot parameters | 102 bytes | 0.04 × |
| Shot and final state | 2.7 KB | 1 × |
| All positions at 60 Hz, as plain JSON | 121 KB | 45 × |
| 1080p60 video at 6 Mbps | 4.2 MB | about 1,500 × |

The video figure is calculated from the bitrate; the others are measured. Binary encoding and delta compression would reduce the third row considerably, as Fiedler shows in [Snapshot Compression](https://gafferongames.com/post/snapshot_compression/).

Besides the size, event streams have functional advantages. The picture is rendered at the viewer's own resolution, and the camera is free, because the client has a scene and not a recording of one.

### Requirements

- **Repeatable simulation.** If clients compute different results, viewers see different matches. We also send the final state, so a small deviation cannot accumulate.
- **Version control.** Every change to the physics raises a version number, and results from different versions are never compared.
- **State for late arrivals.** A viewer who joins mid-match needs a snapshot first and events after it.
- **Limited access.** Spectator data can reveal hidden information to a player. Common measures are a broadcast delay or a restricted view. We admit only players of the same tournament, and at most two per frame.

The same events also provide **replays**. A stored sequence of events can be played again at any speed and from any angle, for a few kilobytes per move.

## Comparison

| | Cloud gaming | Live broadcast | Event streaming |
|---|---|---|---|
| Delay | Must stay within tens of milliseconds | Seconds | One network trip |
| Data per viewer | 15 to 45 Mbps and more | 1 to 6 Mbps | Kilobytes per event |
| Main cost | GPU per player | CDN traffic | Message fan-out |
| Viewer needs | A video decoder | A browser | The game client |
| On a poor network | Lower quality, input delay | Buffering | Late events, sharp picture |
| Free camera | No | No | Yes |

Many games need two of these: event streaming for people inside the game, and one video broadcast of the final for everybody else.

## Common questions

**How much bandwidth does cloud gaming need?**
For GeForce NOW, 15 Mbps at 720p60 and 25 Mbps at 1080p60. Low jitter and low packet loss matter as much as speed.

**Why is a live stream behind the game?**
Mainly because of segment length and player buffering. Encoding and delivery add a smaller part.

**Is WebRTC better than HLS?**
It has a shorter delay, and it costs more per viewer with less protection against network problems. HLS is the better default for large audiences.

**Can a browser game be broadcast as video?**
Yes. `canvas.captureStream()` provides a video track that can be sent over WebRTC or recorded. If the viewers can open the game, an event stream is lighter and sharper.

## Conclusion

The choice follows from two questions. Does the viewer influence the picture? Then the buffer must be close to zero, and the cost per user is high. Can the viewer's device draw the picture itself? Then send events rather than video. Everything in between is a broadcast, where each second of permitted delay makes distribution easier.

For the techniques that keep the players themselves synchronised, read [how online multiplayer games stay in sync](/blog/how-online-multiplayer-games-stay-in-sync).
