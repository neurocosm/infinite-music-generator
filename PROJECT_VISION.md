# Infinite Music Generator · Project vision

**What if the same seven tunes could keep surprising you, the way a favorite band does when you hear it play live?**

Infinite Music Generator is a browser-based instrument for continuous listening. A composition gives the players shared material. The performance unfolds as the listener hears it. The aim is music that can sit quietly behind a conversation for an hour and still reward a drummer who leans in to follow the next eight bars.

[Public player](https://neurocosm.github.io/infinite-music-generator/) · [Master checklist](https://github.com/neurocosm/infinite-music-generator/issues/2) · [ACME 08 preview](https://github.com/neurocosm/infinite-music-generator/pull/11)

## Where we are

- **Released** — Seven Silk v0.5.0 provides the first seven compositions and the browser player.
- **In preview** — ACME 01–08 explores evolving arrangements, instrument settings, rotating percussion, cover versions, changing bands, stand-ins, musical chemistry and dialects. Preview features need listening review before release.
- **Planned** — An album library, seven new compositions for Album 02 and an optional Autopilot. This document describes their intended behavior. The checklist tracks implementation and the user manual will explain individual controls.

## What the music should feel like

Start with a bass line and a pulse that a musician could settle into. Give a conga its own part. When the drummer plays a fill, let the percussionist ease back. If the Rhodes plays a figure worth remembering, let a guitarist answer its rhythm over a different chord a few minutes later.

Space matters as much as activity. The original experiments exposed two useful listening tests. A continuous brush sound can mask the groove like radio static. When several parts rest together every second bar, a listener starts anticipating the machinery. Give players independent reasons to breathe. Let a phrase occasionally spill across the bar line.

Some pieces should be able to let go of the pulse altogether. **Suspension** means music suspended in time. In that state, a breath, a ringing tone or the decay of a chord can guide the listener. Automated choices should respect that space.

## The parts of a performance

| Layer | Musical decision |
| --- | --- |
| Album | Which collection of compositions are we exploring? |
| Composition | What key, chords, motifs, tempo and form make this tune recognizable? |
| Band | Who is playing, and how do they share the foreground? |
| Dialect | How do accents, timing and note lengths interpret the tune? |
| Stand-ins | Which musician takes a part, and how does the line suit that instrument? |
| Chemistry | Which recent or remembered gesture deserves a response? |
| Listener | What should change, and what should stay exactly where I put it? |

AISME, **Artificial Improvisation for Seamless Music Expression**, is the work on how players recognize, remember and answer musical events. ACME, **Automated Composition for Music Expression**, builds on that work to shape a whole performance. These are musical rules implemented in code. A player can respond to a scheduled kick because the engine knows when it occurs.

A useful experiment is to keep Pocket, Velvet and the seed fixed. Change only the dialect to Coastal Fusion. The listener should recognize Pocket while feeling the 3 + 3 + 2 accents. Then change the band and hear how the balance shifts. One control at a time makes the musical decisions easier to judge.

## Albums give the repertoire a home

Treat **Seven** as Album 01, a working catalog name. Keep its existing order and musical defaults. Each album owns its sequence, and track numbering starts at 01 within each album.

| Track | Album 01 · Seven | Tonality | Starting BPM |
| --- | --- | --- | ---: |
| 01 | Pocket | C major | 72 |
| 02 | Midnight Windows | D minor | 64 |
| 03 | Amber Coast | F major | 78 |
| 04 | Afterglow | A minor | 62 |
| 05 | Sunday Morning | E-flat major | 70 |
| 06 | Distant Satellites | B minor | 54 |
| 07 | Still Water | D Dorian | 52 |

**Album 02** will have seven original compositions, a separate identity and its own running order. Before writing the first chart, decide what connects the seven pieces, how the opening track invites the listener in and where the closer leaves them. Each piece needs a recognizable musical idea that survives a change of band. A new interpretation of Pocket remains a performance of Pocket.

The ten future styles on the [master checklist](https://github.com/neurocosm/infinite-music-generator/issues/2) are a pool for exploration. They do not assign seven tracks to Album 02. A composition can support several dialects, and a dialect can travel across albums.

### Proposed album controls

Place an **Album** selector before **Composition**. Show the album, track number, title and current performers together. Keep ordinary sequential and shuffle playback inside the selected album. Repeat stays on the selected tune even when the band rotates. Offer all-album playback as an explicit choice.

Give albums and compositions stable IDs independent of array positions. Preserve the existing Seven mappings so adding a second track 01 cannot overwrite Pocket's mix, seed or saved preferences. Test both track 01s with deliberately different settings.

## Autopilot · a proposed one-button listening experience

Press **Autopilot** once and let the session continue until Stop or the sleep timer. Start with the current music. A listener who has found a good groove should hear it finish its thought.

1. **Choose the pool.** Default to the selected album. Offer all albums for a continuous mix. Honor Repeat if the listener wants one composition with a revolving cast.
2. **Plan ahead.** Choose the next tune and compatible band, dialect and guests before the current performance ends. Remember recent combinations. Exhaust eligible tracks before repeating where practical and avoid immediate repeats when alternatives exist.
3. **Shape the set.** Let energy rise and fall. Sometimes keep the rhythm section and change only the lead. Sometimes let an entire band rotate. A held setting, mute, solo or volume choice takes priority over automation.
4. **Hand off musically.** Prefer a phrase ending. Let tails decay. For distant keys, try a sparse percussion passage or a short release before the next harmony. Avoid overlapping two strong, unrelated bass lines.
5. **Keep the listener in charge.** Show Now Playing and Up Next. Allow Skip. Turning Autopilot off leaves the current performance playing under manual control. Stop and the sleep timer always win. Explain how Infinite song length interacts with automatic changes before enabling them.

A first version should work with Album 01 alone. With only one eligible tune, vary the interpretation without retrying selection forever. With every musical choice held, accept repetition. Silence chosen by the listener is valid.

## Engineering and listening standards

Keep the core in HTML, CSS, JavaScript and Web Audio. Preserve a standalone audition file and modular source. Keep audio scheduling independent of screen updates. Use seeded musical decisions so a listener can reproduce a passage for comparison. Explore installable, offline PWA support separately.

- **Groove** — Listen to bass and drums alone, then bring in percussion. Check that the pocket survives a fill, an entrance and a rest.
- **Identity** — Compare three takes of the same tune. Ask which musical idea survived and which player changed the interpretation.
- **Continuity** — Run a long session across album boundaries. Check for gaps, clicks, cut-off tails, growing memory use, repeating selections and timer drift.
- **Control** — Try zero influence, held sliders, muted tracks, solo, Suspension, a single available song and a sleep timer that expires during a transition.
- **Evidence** — Pair automated score and scheduling tests with level-matched listening samples and a live browser audition. Record what a musician hears before marking a preview ready.

The strongest sign of success is a listener recognizing the tune, hearing the band do something unexpected, and wanting to stay for the next chorus.
