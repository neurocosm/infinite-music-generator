# ACME 08 · Musical Dialects

Open ACME-Dialects.html in Chrome. To rebuild it run `node standalone.mjs` with Node 24. For a controlled comparison choose Pocket, Layered, Velvet, Cover Versions on, seed 1986, Stand-ins off and Chemistry off. Start with As written. Change Musical dialect and raise Blend to 100%. The next uncommitted bar uses your selection.

## How to listen

Four-Dialects.mp3 compares four 20-second passages of Pocket. They share a seed, band, tempo and gain. The offline renderer approximates drums and bass and omits live effects.

| Start | Setting | Listen for |
| --- | --- | --- |
| 0:00 | As written | Reference groove |
| 0:20 | Coastal fusion | Three plus three plus two against the quarter note |
| 0:40 | Neo-soul | Swung pickups and short chords |
| 1:00 | Space ambient | Recessed kit and longer melodic tones |

## Controls and limits

The song supplies harmony and tempo. The band supplies the players and arrangement. Each of seven dialects draws on a song's feel and can be applied to any song. These are interpretations of existing material. As written and zero Blend bypass the layer.

Blend scales dynamics, note lengths and timing. Rhythmic placements move in sixteenth-note steps. Busy lines can keep their original attacks. Coastal fusion can fill a missing accent on an existing kick track. No dialect turns on a muted channel or changes the time signature. The selector stays in effect across song and band changes. Restore song mix clears it.

Dialect follows the conductor and precedes stand-ins and Chemistry. Changing dialect resets Chemistry's phrase memory when its new interpretation takes effect. Original mode, closing bars, bass excursions and Suspension bypass the layer.

Tests are in tests/dialects.mjs and tests/switch.mjs. Use `node tests/dialect-preview.mjs example.raw` to generate stereo float32 little-endian samples at 32 kHz.

## Next version · New musical territories

Keep these ten explorations separate from ACME 08. Each needs a listening test with the same composition and band.

- [ ] Bossa Nova — nylon-string guitar and gentle syncopation
- [ ] Dub Reggae — deep bass, spacious delays and offbeat organ
- [ ] Trip-Hop — dusty drums, dark Rhodes and hypnotic bass
- [ ] Lo-Fi Jazz — tape warmth, loose timing and intimate textures
- [ ] African Polyrhythmic — explore specific regional traditions through interlocking percussion and melodic ostinatos
- [ ] Minimalist Classical — repeating piano figures and evolving harmony
- [ ] Psychedelic Ambient — modulated textures and reverse swells
- [ ] Progressive Chill — odd meters and evolving subdivisions
- [ ] Acid Jazz — funk bass, clavinet and extended harmony
- [ ] Desert Blues — modal guitar, earthy percussion and repetition


# ACME 07 · Musical Chemistry

Open ACME-Chemistry.html or serve this directory. Build the standalone player with Node 24 using `node standalone.mjs`. Choose Pocket, Layered, Velvet, seed 1986, Cover Versions on and Stand-ins off. Turn on Musical Chemistry. Try 100% Influence to hear the exchanges clearly, then 40–70% for a quieter session.

## What to listen for

- The bass remembers a syncopated kick from the preceding bar. Repeated contact increases the chance of a matching accent or a nearby pickup shifting into place. Downbeat anchors stay put.
- Conga, frame drum and udu soften when their hits coincide with kit accents or sit near a tom. Influence controls how much they yield.
- A player can trade an attack for a two-note reply, carrying over spacing and melodic direction on the current chord. Sparse lineups can take cues from bass. Read the original mixer track names in the exchange display even when a guest occupies a seat.
- A callback can arrive 40–96 bars later. At 72 BPM that spans roughly 2:13–5:20. The display identifies the source bar. New takes, band or guest changes, bypass, solo and Suspension reset the memory. Each take starts fresh. Chemistry defaults off and is separate from the conductor controls.

## Listening comparison

Chemistry-0.mp3 and Chemistry-1.mp3 use the same 18-bar Pocket score, seed and shared gain with Influence at zero and 100%. Around 3 seconds keys answer guitar. Around 43 seconds guitar answers keys. These offline examples approximate rhythm sounds and omit live effects. For longer callbacks try five minutes in the app.

Run `node tests/chemistry.mjs` for all seven charts, `node tests/switch.mjs` for the standalone controls or `node tests/chem-preview.mjs clip` to produce clip0.raw and clip1.raw (stereo, 32 kHz float32 little-endian).

# ACME 05 and 06 · Continuous Band Rotation and Stand-ins

Open ACME-Lineup.html in Chrome, or serve this folder over HTTP. Use Node 24 to regenerate the single file with `node standalone.mjs`.

## Hear one song three ways

Choose Pocket, Layered, Velvet and seed 1986. Turn Cover Versions on. Set Band rotation to In order, Stand-ins to Every take, Order to Repeat and Transition to Crossfade. For a quick test use Custom song length of 0.3 minutes (18 seconds). Press Play.

1. Velvet opens with piano playing the guitar line.
2. Spark puts organ on that line.
3. Silk brings back the guitar and puts organ on the keys part.

Band-Rotation.mp3 presents these three arrangements at 0, 20 and 40 seconds. It uses the score and guest synthesizers with approximate rhythm sounds, level matching and separate fades. Use the app to judge live transitions.

## How the controls interact

- Song order and band rotation run independently. Fixed keeps your chosen band. In order follows the Band menu. Shuffle plays each band once per round and avoids repeats across rounds. Selecting a band or rotation mode starts a fresh round. Stop returns to the starting band.
- A finite song length advances the band even on Repeat. Infinite waits for a manual song change. Resolve waits for a closing phrase. Crossfade blends for 1.6 seconds. Immediate uses a short fade. The session sleep timer spans takes.
- Cover Versions adds the band's mix and articulation. Band rotation also works with it off, using the existing improvisation profiles. Stand-ins work independently. All three controls are intended for Layered mode.
- Occasional uses the seed and take number to invite a guest on roughly two takes in five. Every take requests one substitution. The listing shows the assigned seat. A muted, pinned or resting part can leave the guest silent. Solo and level still belong to the source track.
- Piano and organ adapt the guitar melody. Organ can play the keys chords. Piano can take handpan, and pan flute maps udu accents to chord tones. The bass and kit keep their parts. Try Still Water with seed 1986 for the flute on the udu channel.
- Restore song mix switches rotation and guests off. Previous version notes below describe earlier builds.

# ACME 04 · Cover Versions

Open ACME-Covers.html in Chrome. Choose Pocket in Layered mode, set the seed to 1986, enable Cover Versions beside the Band menu and press Play. Switch bands live to hear the balance change over a bar. Use Replay seed to start at the beginning with the current band and controls. Keep the other three ACME switches off for the cleanest comparison.

## Seven-Bands.mp3

All seven bands play the same first six bars at 72 BPM. Each preview lasts 20 seconds. The offline clips are level matched and use approximate drums, congas and bass, with no live piano room.

| Start | Band | Listen for |
|---|---|---|
| 0:00 | Velvet | Warm keys and patient replies |
| 0:20 | Spark | Short notes, bright guitar and offbeat accents |
| 0:40 | Silk | Balanced instruments and smoother phrasing |
| 1:00 | Drift | Lighter kit and longer swells |
| 1:20 | Pocket Theory | Bass movement, tight gates and syncopation |
| 1:40 | After Hours | Swing, darker keys and restrained guitar |
| 2:00 | Horizon | Broad guitar swells and atmospheric pad |

## Controls

- The Band menu chooses the playing personality. Cover Versions starts off. Turn it on to add that band's mix, instrument choices, accents and SHAPE offsets. Song, harmony, tempo and form stay intact. Each song permits a different set of guest players.
- Changes take effect at the next available bar. Instrument levels ease across the bar. The same band remains selected through song changes. Automatic band rotation and individual substitutes are later stages.
- Mute or pin tracks with the existing AUTO buttons. Manual SHAPE edits hold those fields until released. Metamorphosis still shapes passages, while Percussion Rotation takes priority over the cover's auxiliary percussion mix. Evolving SHAPE varies the band's starting settings. Full Suspension suppresses guest attacks and metrical accents. Original mode bypasses cover processing.
- Under Node 24 run node standalone.mjs to rebuild, node tests/covers.mjs to check the 49 combinations or node tests/cover-preview.mjs bands.raw to render 32 kHz interleaved stereo float32 PCM. Live Chrome and Pixel review is pending.

## Earlier preview

# ACME 03 · Percussion Rotation

Open ACME-Rotation.html in Chrome and turn on Percussion Rotation. Select four or eight bars per turn. Start with Pocket, Velvet and seed 1986. Leave Metamorphosis and Evolving SHAPE off for the demonstration. At 72 BPM the two previews use the same sixteen bars.

| Bars | Starts | What to listen for |
|---|---|---|
| 1–4 | 0:00 | Preset congas fade toward udu |
| 5–8 | 0:13 | Congas return |
| 9–12 | 0:27 | Frame drum takes over |
| 13–16 | 0:40 | Last frame drum strikes decay and the drum kit carries the groove |

Rotate-Pocket.mp3 is the band mix. Rotate-Percussion.mp3 isolates the rotating players. The quiet ending is intentional. The preview uses approximate drums, bass and congas and omits live piano reverb.

## What changes

- Each composition has its own levels and pool of instruments. Distant Satellites uses udu and frame drum. Other songs also allow congas. Sparser arrangements include more chances to rest.
- The first turn starts on the next available bar. A speed change applies to the next turn. A seeded shuffle chooses each player once per cycle and includes rests. Consecutive rests can occur. Handoffs ease in over one bar while ringing notes finish naturally.
- Rotation takes over just the auxiliary percussion while Metamorphosis continues underneath. Turn rotation off to return to the current arrangement or your preset. Evolving SHAPE remains independent. Original mode bypasses automation and full Suspension silences rotating percussion.
- Tap an AUTO player to mute it or tap again to keep it on. Resume automation clears manual overrides for this composition. Solo takes priority. The switch starts off. Restore song mix turns automation off.

## Development

Run node standalone.mjs using Node 24. Tests include tests/rotation.mjs for 7,168 simulated bars, tests/switch.mjs for the simulated transport and node tests/rotation-preview.mjs Rotate- to render stereo 32 kHz float PCM files. Live desktop and Pixel listening pending. This preview includes ACME 01 and 02.

## Earlier preview

# ACME 02 · Evolving SHAPE

Development preview built on ACME 01. Open ACME-Shape.html in Chrome, choose a composition in Layered mode, switch on Evolving SHAPE and press Play. The current public build remains Seven Silk.

## Try it

1. Start Pocket with Velvet, seed 1986, Metamorphosis off and Amount 100. Open Guitar under Shape. Compare the tone and vibrato around bar 9 with the first phrase. Compare Shape-Off.mp3 and Shape-On.mp3 at about 0:27. Both previews last 16 bars, use the same gain and approximate the bass and drums without the live Rhodes room.
2. Try Still Water with both switches on. Metamorphosis controls the arrangement. Evolving SHAPE varies the individual instruments. Changing the seed changes both sets of decisions. The existing Evolution control still governs melodic changes.
3. Select a track to see base → current values before global Mood and Energy adjustments. Move a SHAPE slider to hold it at your chosen value for this song. Release holds clears all holds for the current song. Reset clears the selected instrument’s holds and restores its factory settings. Restore song mix clears that song’s holds and turns off both switches.
4. Turn Evolving SHAPE off or set Amount to zero. Variation fades back at up to five slider points per bar, within five bars. The mixer, tempo and base values stay under your control. The switch starts off, defaults to 60% Amount, follows song changes and is bypassed in Original mode.

## Implementation and tests

Each active instrument draws two target fields per eight-bar cycle, with independent start offsets and smooth movement separated by pauses. Some previous targets can still be returning. At full amount, excursions are capped by field, from five points for swing to 25 for tone. Manual holds, zero density, muted parts, solo and zero track levels are respected. Only parameters used by the active synthesis and score affect the sound. Changes to density can cross note thresholds. Stop and replay with unchanged settings for repeatable decisions.

Run node standalone.mjs under Node 24. Run node tests/evolving.mjs and node tests/switch.mjs for bounds and simulated controls. Run node tests/shape-preview.mjs Shape- for two 32 kHz stereo float32 PCM files. Desktop Chrome and Pixel listening are pending.

## Earlier preview

# ACME 01 · Metamorphosis across Seven

Run `node standalone.mjs` under Node 24 and open ACME-Seven.html. Choose any song in Layered mode, turn on Metamorphosis and press Play. The switch starts off and follows playback through the album. Each song gets its own mix and reserves its own manual track choices. Original mode bypasses automation. Seven Silk v0.5.0 remains the public release during review.

## Listening guide

ACME-Seven.mp3 contains seven 40-second excerpts with seed 1986. Each begins in Stillness, then moves among Ripples, Current, Bloom, Drifting and Stillness. Guest parts are possibilities across takes. They do not all appear in every excerpt.

| Start | Composition | Arrangement and available guests |
|---|---|---|
| 0:00 | Pocket | Bass and kit hold the groove with occasional pad and udu |
| 0:40 | Midnight Windows | Rhodes and guitar with soft frame drum and pad |
| 1:20 | Amber Coast | Flute and congas joined by handpan or guitar |
| 2:00 | Afterglow | Swells and drum entrances with singing bowl and Rhodes |
| 2:40 | Sunday Morning | Soul rhythm section with flute and frame drum |
| 3:20 | Distant Satellites | Guitar and pad with handpan and udu |
| 4:00 | Still Water | Handpan and breath with frame drum, kit and congas |

The preview uses approximate bass and drums, omits the live Rhodes room and normalizes excerpts separately. Run `node tests/seven-preview.mjs album.raw` to render 32 kHz stereo float32 PCM.

## Controls and checks

- AUTO lets the arrangement shape the volume of new notes around the track fader. A song may invite a guest omitted from its preset. Tap AUTO to mute a player and tap again to keep that player on. Solo takes priority. Resume automation clears these overrides only for the selected song.
- Turn the switch off for a gradual return to your own lineup. Restore song mix resets the selected song and turns automation off. Full Suspension fades guest tracks away and preserves the underlying atmospheric texture.
- Run `node tests/metamorphosis.mjs` and `node tests/switch.mjs` to check profiles, return behavior, independent overrides and simulated playback. Browser and Pixel listening pending.

## Earlier Still Water prototype

# ACME 01 · Metamorphosis

Development preview for v0.6.0. The public player remains Seven Silk v0.5.0.

Run `node standalone.mjs` with Node 24 and open ACME-Metamorphosis.html in Chrome. Select **Try Still Water**, turn **Metamorphosis** on, then press **Play**. It starts off by default and only operates on composition 07. For a direct comparison, switch it off while playing. The mix returns over up to two bars without stopping the transport. The existing Evolution and Improvisation controls stay independent.

## Listen with seed 1986

| Time | Passage | What to hear |
|---|---|---|
| 0:00 | Stillness | Handpan and flute over a thinning bass and pad |
| 0:18 | Ripples | Udu and frame drum enter |
| 0:37 | Current | Drum kit and congas join |
| 0:55 | Stillness | Percussion recedes over two bars |
| 1:05 | Stillness | The sparse arrangement settles |

New seed varies the path and four- or six-bar holds. Bloom is a fifth possible passage. The demo ends after 18 bars. Render with `node tests/water.mjs water.raw` for stereo 32 kHz float PCM. Bass and drum sounds are approximations.

## Mixer behavior

- AUTO indicates permission to vary a track. A guest kit, congas or frame drum may join even though the original song preset omitted them. User mutes override automation. Tap an AUTO track to mute it and tap again to pin it on. Resume automation releases pins and restores the preset on/off choices for those tracks. Restore song mix also resets levels and disables this feature.
- Track levels stay under manual control. Solo takes priority. Full Suspension removes the automatic guest percussion. The existing Suspension engine controls the underlying texture.
- Changes scale new note attacks using eased interpolation. Existing notes and reverb finish naturally. No automatic SHAPE or band rotation yet.
- Run `node tests/metamorphosis.mjs` for seeded transitions and `node tests/switch.mjs` for a simulated DOM and audio transport. Chrome and Pixel listening checks remain open.

## Proposed ACME sequence

1. Metamorphosis on Still Water, then review before extending.
2. Bounded SHAPE movement around user settings.
3. Percussion rotation across song-specific palettes.
4. Cover arrangements with distinct band interpretations.
5. Continuous lineup rotation including repeated songs.
6. Guest musicians and role-aware instrument substitutions.
7. Coordinate ensemble decisions, time remaining and listener preferences.

## Previous release

# Endless Music · Seven Silk

[Public player](https://neurocosm.github.io/infinite-music-generator/) · [v0.5.0 release notes and checks](RELEASE.md)

To try this revision locally, run `node standalone.mjs Seven-Silk.html` with Node 24 and open the generated file in Chrome. Alternatively, serve the repository with `python -m http.server 8000 --bind 127.0.0.1` and open [the player](http://127.0.0.1:8000/). Start playback with Play. The app uses the browser's Web Audio API.

Run the automated suite with `for test in tests/*.mjs; do node "$test" || exit 1; done` in Bash. Pull requests run the checks and build a standalone review artifact. Publishing runs only from main.

## AISME 09 · Ensemble

Open the player and press Play. All seven compositions now expose the Band menu, Improvisation, Evolution, seed controls and Decision trace in Layered mode. Start with Still Water, then try full Suspension. Use the trace to find a reply and the bar it came from. Set Improvisation to zero for the written arrangement.

## Listening guide

Seven-Ensemble.mp3 contains eight 20-second excerpts at default settings, seed 1986. They are individually peak-normalized stereo previews. Drums and bass are approximate, and the offline Rhodes omits live reverb. These excerpts do not demonstrate the live transition engine.

| Start | Song | Lead and reply |
|---|---|---|
| 0:00 | Pocket | Guitar and Rhodes, with tom echoes |
| 0:20 | Midnight Windows | Guitar to Rhodes |
| 0:40 | Amber Coast | Pan flute to Rhodes |
| 1:00 | Afterglow | Guitar to pad |
| 1:20 | Sunday Morning | Rhodes to guitar |
| 1:40 | Distant Satellites | Guitar to bowl |
| 2:00 | Still Water | Pan flute to handpan |
| 2:20 | Still Water in Suspension | The same players use floating attacks |

## Scope

Pocket keeps its full metered planner. The other six charts and full Suspension use a lighter planner. It holds up to three relative pitches for five bars, maps a reply to the current harmony within the responder's range and preserves attack times and the rhythm section. Velvet and Spark influence patience, response likelihood, touch and sustain. For these charts the Silk menu option selects neutral phrasing. The deeper Pocket transformations and drum echoes remain specific to Pocket. Partial Suspension bypasses new dialogue while the texture changes. Switching compositions starts a fresh performance. Continuous ACME lineup rotation remains future work.

## Verification

With Node 24, run node standalone.mjs to rebuild, node tests/ensemble.mjs for seven charts and node tests/audition.mjs preview.raw for interleaved stereo float32 at 32 kHz. The suite covers register boundaries, score replay, muted parts, resets, rapid changes, protected rests and three simulated hours per song. Live Chrome and Pixel listening and transition review are pending before public release.

## Development history

The guides below describe earlier builds.
# Seven · AISME 08 · Conductor controls

Open Seven-Conductor-08.html in Chrome. Select Pocket and Layered. The Band section includes two sliders, a seed and an expandable decision trace. Edits apply at the next uncommitted bar. Reset globals restores 65 Improvisation and 50 Evolution.

- Improvisation sets the chance of playing another guitar chord tone on an existing attack and admitting conversational passages. At 0 all Stage 01–07 alterations are bypassed. At 100 eligible guitar attacks are rewritten. Bass excursions, phrase breaks, closing and Suspension are protected.
- Evolution changes the preferred direction of guitar substitutions every 32, 24, 16 or 8 bars. Zero holds the initial direction. This is independent of Energy (density) and Interaction (responsiveness).
- Replay seed restarts the composition using the displayed number and current controls. New seed starts a new take. To reproduce the same score, use the same settings and the same sequence of live edits. The seed does not record slider moves or audio. Decision trace shows the active bar, seed, band, settings, direction, substitutions and ensemble action.
- Stage 06 in the Band menu disables personality weighting. The new controls still apply. Other songs retain their previous arrangements.

Compare the 16-bar previews with Velvet, seed 1986, Energy 15, Interaction 0, Evolution 100 and Improvisation 0 versus 100. Listen to the guitar before and after bar 9. The offline renderer approximates the bass and drums and omits live piano reverb.

Run node tests/director.mjs for control extremes, determinism and bypass checks. Add a filename prefix argument to generate two mono 32 kHz float32 files at common gain. Run node standalone.mjs to rebuild the single page. Node 24 was used for testing.

# Seven · AISME 07 · Musical personalities

Open Seven-Personalities.html, choose Pocket in Layered mode and select Band. Velvet is the default. Switch to Spark while playing for a change on the next available bar. Stop and Play to repeat the opening. Stage 06 restores the earlier approach. Original mode, Suspension, Interaction zero, closing and other compositions bypass personalities.

Velvet favors sustained, later guitar and Rhodes attacks and descending toms. Spark favors shorter attacks, offbeat emphasis and rising toms. The first 14 bars use the same underlying arrangement at default settings. Compare the guitar in bars 1–3, Rhodes in 5–6 and the toms in bar 13. The clips end just before the players begin making different arrangement choices.

From bar 15, initiative and patience shape invitations and timing. Sociability changes reply and tom probabilities. Curiosity and memory govern motif exploration and recall. Risk influences approaches and articulation. Discipline limits timing variation. Generosity changes cooldown and extension. A completed resolution or drum echo adds 0.09 to a shared response bias, capped at 0.16. It decays by 18 percent each bar, encourages replies and eases guitar initiative. Changing lineups clears this bias but keeps phrase memory. The score still assigns guitar calls, Rhodes answers and drum echoes. Bass and conga retain their existing behavior.

Run node tests/players.mjs for seeded checks or node tests/players.mjs ../ for the two raw previews. Each is mono float32 at 32 kHz. Match RMS and apply a shared peak ceiling before MP3 encoding. The preview approximates bass and drums and omits live piano reverb. Run node standalone.mjs to build the single page. Test environment uses Node 24.

# Seven · AISME 06 · Tension and release

Start Pocket in Layered mode at defaults. Around 17.7 seconds the Rhodes steps from F to G. Around 39.2 seconds its recalled phrase descends through B to A. The arrangement status marks the approach and landing. Both examples use a quiet note before an existing attack. The second changes the landing pitch too.

The planner measures repeated destinations over eight bars, offbeat attacks and upper register. Higher pressure shortens the approach from two sixteenths to one. Humanization gives the approach a small seeded timing variation. The landing is a triad tone booked inside the same committed bar. No pending notes carry across a boundary. Manual stop, mute and immediate track changes can still interrupt playback. Original mode, Suspension, closing cues, protected rests, bass excursions and other songs bypass this layer.

Run node tests/tension.mjs and node standalone.mjs with Node 24. Run node tests/compare06.mjs compare to generate compare5.raw and compare6.raw at shared gain, mono float32 at 32 kHz. The preview approximates drums and bass and omits live piano reverb. Browser listening review pending.

# Seven · AISME 05 · Musical memory

Play Pocket in Layered mode with defaults. Follow the status near the arrangement selector. Bars 1–2 introduce the guitar phrase. Rhodes recalls it over the chord in bar 12 and toms pick up three accents in bar 13. The listening preview renders 16 bars with approximate drums and bass and no live piano reverb.

The planner ranks up to eight original guitar phrases by length, interval variety, age, prior uses and seeded variation. After ten bars a phrase can return in a free turn. Retire it after two recalls or 40 bars. Each return records its parent and source bar. Map pitches to the current chord within MIDI 64–79. Fit longer lines into one bar, stretch short fragments, and shift the tom figure as a unit to avoid bass, kick and snare attacks. Skip it if no space exists. Interaction zero disables the feature. This experiment is limited to Pocket and resets between songs.

Run node tests/memory.mjs for the Stage 05 checks and node standalone.mjs to rebuild the single page. Earlier listening guides describe their respective versions.

# Seven · AISME 04 · Musical Intention

Start Pocket in Layered mode with default settings. Watch the status beside the arrangement selector. Guitar initiates using an existing two-note gesture. Keys can answer immediately in the next bar, wait an extra bar, or decline. During a wait or reply, guitar leaves space. A second, softer answer develops the interval over the new chord. Piano then settles back into accompaniment. The duo waits at least two full bars before another invitation. Ordinary accompaniment continues throughout.

Interaction controls the likelihood of invitations and follow-ups. Zero bypasses the exchange when the applied value reaches zero. At 50 or above, the opening invitation is favored in bar 3. Decisions repeat with the same seed and settings. Mutes, zero levels, excursions, phrase breaks, closing, Original and Suspension cancel pending dialogue. Only Pocket uses this experiment. Roles are currently guitar to keys. SHAPE automation remains future work.

Listen for the opening in bars 3–7, an unanswered gesture in bar 14, and the pause between bars 22 and 24. The 90-second offline sample uses approximate drums and bass and omits live piano reverb. Run node tests/intention.mjs for deterministic traces, role exclusivity, cooldown, replay and cancellation checks. The Stage 03 comparison remains available in tests/conversation.mjs.

## Earlier experiments

# Seven · AISME 03 · Answer once

Open the standalone build and start Pocket in Layered mode with the default mix. The first eight bars take about 27 seconds. Listen first for the guitar around seconds 8–9, then for the electric piano during seconds 14–19. The exchange happens once per start. Stop and Play reset it.

The planner reads the eligible guitar score in bars 3–4, including the rest in bar 4. Two notes from each piano downbeat in bars 5–6 are reassigned to form an answer. Other tracks are unchanged. The reply is suppressed when the required players are unavailable at their respective turns, during bass excursions, protected rests, closing and Suspension. The response is a fixed experiment using the first usable interval and onset spacing. It does not yet choose when to converse freely.

Run `node tests/conversation.mjs` and `node tests/listen.mjs preview-` with Node 24. The latter writes two mono 32 kHz float PCM files. The offline comparison uses the app's piano, guitar and conga synthesis and approximate drum and bass rendering, without the live piano reverb. The two clips have equal note counts and matched gain. Keep the listening verdict separate from the automated checks.

## Previous milestones

# Seven · AISME 02 · Musical Recognition

This development version analyzes the scheduled score locally. It produces no new notes. A match is evidence of similar musical structure. It cannot establish musical intention or tell whether the listener heard the phrase.

At each bar commit, the recognizer looks at eligible tracks, omitting zero-velocity notes, full Suspension, ambient events, Original mode and closing bars. Guitar, bass, flute, handpan and the top of piano chords provide melodic lines. Drums and congas provide attack rhythms. For simultaneous strikes the strongest hit represents that step.

It keeps up to eight attacks per candidate and sixteen recent candidates per performance. It considers a second adjacent bar for sparse lines. Each record includes source ID, chord, timing, relative pitch, accents and articulation. Match priority is exact intervals, shared contour, then rhythm only. The comparison uses relative sixteenth positions and ignores microtiming. Reconstruction restores the offsets. Two-note candidates count as rhythm cues only. Rising or falling endings receive tentative question or answer labels. No response is scheduled yet.

In the debugger, examine session.performance.motifs after the second bar is committed. Run `node tests/recognition.mjs` for the extraction checks. An optional filename writes a 20-second mono float32 clip at 44.1 kHz. Pocket bars 1–2 contain B4, D5, E5, D5 at relative sixteenths 0, 6, 13 and 19. Listen to the guitar, tap the rhythm, then compare with the combined pass. Ignore the softer echo repeats.

# Seven · AISME 01 · Awareness

Development branch for [issue #3](https://github.com/neurocosm/infinite-music-generator/issues/3). This stage makes no musical or interface changes. It records what the scheduler planned, including silent tracks. It cannot tell which samples actually reached the speakers or whether a listener liked a phrase.

Each playback session owns one history. Only the scheduling queue commits a bar. Display and preview calls remain read-only. Look at `session.performance.history` at a debugger breakpoint in the queue to inspect the last 64 plans. Stop and song changes discard session state. Nothing is uploaded or persisted.

Each entry includes the zero-based absolute song bar, harmony, event list, effective conductor values, instrument settings, closing flag, mix, eligible players and deterministic initiative draws. Eligibility uses mixer settings at commit time. Later volume changes do not revise that snapshot. The default seed is 1986. Stage 01 draws do not alter the notes or select the next song.

Run with Node 24 from this directory.

- `node tests/awareness.mjs` compares 32 bars per song against SHA-256 fingerprints of the full serialized plans from v0.4.3, commit 1878906. These fixtures are frozen. It also exercises replay, independent draws and history eviction.
- `node standalone.mjs` builds the standalone test file. Compare the same eight bars of Pocket against the published version, with identical settings. Listen through a stop and restart. Record listening results separately.
- `replay(entry)` reconstructs the scheduled score from the applied inputs. It does not render audio. A changed seed should affect only the logged draws until later stages.

# Endless Music · Seven · 04.2 / 04.3

Run `py -m http.server 8000` on Windows or `python3 -m http.server 8000` elsewhere. Open http://localhost:8000/ in Chrome. The standalone HTML edition also runs directly.

Start in Layered mode. The six new voices start muted. **Solo** temporarily auditions a part even when muted. Stack solos to compare players, then Clear solos to restore the mix. Click a track name to toggle mute. Use Shape to edit Density, Tone, Decay and Space. Each song recalls its own levels, mutes and player edits until you close or reload the page. Master level and Suspension carry across the set. Restore song mix reloads that song’s defaults.

## Listening guide

| Start in sampler | Song | Key | BPM | Arrangement |
| --- | --- | --- | ---: | --- |
| 0:00 | Pocket | C major | 72 | Original lounge groove |
| 0:12 | Midnight Windows | D minor | 64 | Delayed piano chords and brushed-back dynamics |
| 0:24 | Amber Coast | F major | 78 | 3 + 3 + 2 accents, flute and clay percussion |
| 0:36 | Afterglow | A minor | 62 | Swells, frame drum and sustained pads |
| 0:48 | Sunday Morning | E♭ major | 70 | Syncopated electric piano and swung hats |
| 1:00 | Distant Satellites | B minor | 54 | Long bass tones and ringing bowl |
| 1:12 | Still Water | D Dorian | 52 | Handpan, flute, udu and D minor sixth |

The sampler uses an offline approximation of the bass and percussion and a separate mix. Run `node tests/sampler.mjs sampler.raw` for stereo 32 kHz float PCM. Run `node tests/album.mjs` for the seven scores and virtual timer checks.

## Player

The default is three minutes per composition in sequence. Resolve waits for the next four-bar boundary and adds a one-bar tonic ending. The clock displays Finishing phrase and Resolving during this extension. Crossfade overlaps the trailing sound with a 1.6 second fade into the next piece. Immediate uses a short anti-click ramp. Manual selection and arrows skip without waiting for resolution. Next uses shuffle when selected, otherwise it advances even in Repeat. Previous moves back in album order.

Custom song length accepts 0.1 to 1440 minutes. Infinite leaves advancement to you. Session time starts at Play and includes transitions and manual changes. Its deadline takes priority over any ending. Stop resets both clocks. Use a foreground tab. Original mode is reserved for Pocket.

## Instrument Studio

Suspension loosens melodic entrances and removes the frame drum and udu at full depth. The handpan follows chord tones rather than a fixed physical tuning.

Run `node tests/library.mjs` to test arrangements and render the six parts. Supply an output filename for stereo float32 PCM at 44.1 kHz. Each instrument gets seven seconds in registry order.

Imagine a late set in a small lounge. The drummer and bassist settle into a two-bar conversation. The piano gradually opens up its voicings. A guitar note hangs in the air as the band slips into another key. You can leave it playing, steer it with two sliders, or mute a musician and take their chair.

**First musical test** — Can you keep playing the same groove with your eyes closed as the band moves from C to G and back?

Run `py -m http.server 8000` on Windows (or `python3 -m http.server 8000` elsewhere) in this folder. Open http://localhost:8000/ in Chrome and press Play. Click a track to mute it. Layered starts the electric piano immediately over drums, bass and congas at 72 BPM. Original recalls the first drums and bass prototype.

Open http://localhost:8000/tests/ for an offline audio render. Look for PASS or inspect the developer console for failures. Listen through two loops, checking bars 19 and 31 and the restart. Try ten Play/Stop cycles. The remaining features below are planned. The values below are starting points for listening tests.

## Pocket 03.2 · Suspension

Choose Layered, press Play, then switch on Suspension. Depth moves by up to 25 points each new bar. Turn it off to recover the groove. Setting it before Play starts at the chosen depth. Reset globals switches it off. Original mode bypasses it.

The audio clock keeps advancing through Pocket’s chord cycle. Pulse attacks fade faster than pitched notes. At full depth only loosely timed, overlapping synthesized tones remain. Bass supplies a soft foundation, keys spread the harmony, guitar swells above it and the percussion channels supply occasional resonant accents. At full depth the ambient score replaces regular patterns, so some performance sliders apply only to the rhythmic layer. Track levels and mutes affect both layers. Energy shapes density and Mood shapes reflections.

Run `node tests/suspension.mjs` for score checks and a stereo render. An optional filename writes 44.1 kHz stereo float PCM. This experiment uses Pocket only.

## Pocket 03.1 · Continuity

Use Layered mode. The fifth Conductor slider controls how often individual players leave beat four open. At 75 the band plays through bars 2 and 4. In bar 6 the bass releases while the hi-hat carries the pulse. Watch the Beat 4 indicator for upcoming rests in the current measure.

| Continuity | Shared beat-four break |
| --- | --- |
| 0–29 | Every 8 bars |
| 30–64 | Every 16 bars |
| 65–89 | Every 32 bars |
| 90–100 | None |

Between boundaries, independent rests thin out as the slider rises. At 100 the parts play their full patterns with no added rests. The arrangement can still contain natural gaps. Delay and reverb decay through breaks. No beat is removed from the clock. Changes move up to 20 points per bar. Original mode retains the early two-instrument reference with its even-bar rest. Run `node tests/flow.mjs` for coverage.

## Pocket 03 · Clean electric guitar

Press Play in Layered mode. The guitar answers the electric piano in single notes. Mute the Keys track to isolate the guitar against the rhythm section. For a solo, also mute Drums, Congas and Bass. The score continues to account for muted parts.

The guitar uses a fractional delay string model. Pick shifts the pluck toward the bridge and increases the pick transient. Tone changes high-frequency damping. Slide sets the approach to a phrase. Vibrato grows after the attack. Sustain sets note length, Swell softens the attack and Echo adds two dotted-eighth repeats. Busyness adds replies. For a post-rock texture try Swell 80, Echo 65 and Sustain 95.

Mood affects swell and echo. Energy changes the number of notes. At the center Interaction setting the guitarist leaves bass excursions open and avoids attacking with the keys. Higher settings leave wider gaps. The fourth bar of each phrase is usually a rest. The guitar uses the existing harmonic cycle.

Run `node tests/guitar.mjs` for pitch, note scheduling and rhythm preservation. Pass an optional output prefix for solo and duet PCM renders at 44.1 kHz. The duet uses dry piano and a preview mix.

## Pocket 02.5 · Conductor

Start in Layered mode. The five controls above the mixer act on copies of the individual player settings. Reset globals restores 72 BPM and three centered sliders plus Continuity at 75. Track levels, mutes and edits stay intact. Original mode follows Tempo only.

- Tempo ranges from 48 to 120 BPM. While playing the shared clock changes by up to 4 BPM per bar. Bars 17–20 and 29–32 hold the current tempo through each modulation. The number by the slider is the target. The header shows the current tempo.
- Mood changes keyboard spacing, sustain, brightness and ambience along with bass length.
- Energy changes percussion density, bass and keyboard activity and rhythm-section dynamics.
- Interaction at 0 lets the piano play independently during a bass run. At 50 the piano holds back as in Pocket 02. At 100 the congas also yield to the bass and the piano avoids extra attacks near conga hits. Decisions use the planned parts even when muted.

The three expression settings move up to 20 points per bar. For a listening test set Bass to Mellow jazz, Keys Busyness to 75 and Interaction to 100 before pressing Play. Listen to bar 7. Repeat with Interaction at 0.

Run `node tests/conductor.mjs` for neutral comparisons, global extremes and two three-hour virtual-clock queue tests. This does not simulate real device latency. The original roadmap below describes future work. The score retains the 32-bar harmonic cycle.

## Pocket 02 · Electric piano

The Keys tab controls Busyness (extra chord attacks), Voicing (octave spread), Brightness (tine overtones), Sustain (gate length), Humanization (timing and attack), Variation (inversion frequency) and Reverb (room send). Level and mute affect both direct and reverberated sound. Reset applies only to the selected performance panel.

Select Bass → Mellow jazz and return to Keys. Set keyboard Busyness to 75. Listen around bar 7 for a single softer three-note chord under the bass run. Normal comping returns at bar 8. The guitar is deferred for this listening pass.

Run `node tests/keys.mjs` for harmony, rhythm preservation and waveform tests. An optional output path writes dry mono float32 PCM at 44.1 kHz from bars 15–22.

## Pocket 01.8 · Bass excursions

In Layered mode select Bass, then Mellow jazz. The first run starts at bar 7 (20 seconds at 72 BPM). Listen to the chromatic pickup into bar 8. Reset on the Bass tab restores the reference line.

Busyness controls note count. At zero the original line plays. Movement changes pitch range, leaving the attack pattern alone. Variation changes the notes and how often one or two bars of higher activity occur near the end of an eight-bar phrase. An excursion adds 45 points of Busyness capped at 100. The first one is guaranteed with positive Busyness. Length shapes sustain. Dynamics and Humanization control accents and timing. The downbeat and the and of three remain locked to the kick.

## Pocket 01.7 · Independent controls

Click a track name by its grid to mute it. Each Level slider works immediately. In Layered mode choose a Shape tab to edit only that player. Changes take effect on a bar boundary. Reset restores the selected performance settings while preserving the mix. Original mode bypasses the performance settings.

Bass begins with the 01.6 line. See the 01.8 controls above.

The track registry defines levels, editor defaults and labels. Future voices also need a grid row, planner and audio routing.

## Pocket 01.6 · Conga experiment

Layered mode replaces the brush wash with a five-bar tumba and quinto conversation. Listen for the open low tone in bar 1, the high slap in bar 3 and the empty conga part in bar 5. The cycle continues across the 32-bar harmony loop. The two colors show low and high strokes. Density, Swing, Humanization, Dynamics and Variation affect this part.

Toggle **Congas** to hear the kit without brushes or hand percussion. Level controls both congas independently of Drums and Bass. Original mode recalls the first prototype with brushes. To audition only congas, mute Drums and Bass in Layered mode.

### Listen for the layers

Choose Layered or Original during playback to compare the same bass line. Changes land on the next unscheduled bar. Reset restores the five drum controls. The kit display marks attacks on the nominal grid. Swing and humanization are audible between grid lines.

- Density introduces offbeats, ghost notes, auxiliary percussion and sixteenths in stages.
- Swing delays eligible offbeat eighths toward triplet time. Kick and bass stay locked.
- Humanization varies auxiliary timing by up to 12.5 ms and velocities by up to 15%.
- Dynamics changes accent contrast. Variation raises the chance of omitted offbeats and fills every eighth bar.
- Listen for the ride from bar 5 and the first default fill in bar 8. The base patterns span 2, 4, 3, 8 and 5 bars. Their phases align every 120 bars while seeded variations continue.

Run `node tests/layers.mjs` with Node 24 for score and mocked scheduling checks. The browser tests render the default layered kit.

## The instrument

| Control | Left · 0 | Center · 50 | Right · 100 |
| --- | --- | --- | --- |
| **Mood** | Intimate · close electric piano, little ambience | Warm · soft chords and occasional swells | Expansive · open voicings, long guitar tails |
| **Rhythm** | Spacious · essential hits and rests | Pocket · brushed backbeat, occasional answer | Active · syncopated replies and more brush detail |

**Tempo** sets the pulse from 48 to 120 BPM in whole beats per minute. Start at 72. Try raising Rhythm first, then Tempo, to hear the difference between playing more notes and playing faster.

Keep both expressive axes independent. A spacious rhythm can fill a huge room. An active rhythm can sound like two players sitting three feet away. Neither slider changes tempo, meter, master level or key directly.

Start at **Mood 40 · Rhythm 35 · 72 BPM · 4/4 · C major**. Play until stopped. Repetition is welcome. Let the listener recognize a phrase before varying it.

### A first session

1. Press **Play**. Hear bass and brushes together on the first downbeat. The opening eight bars give the listener time to find the pocket.
2. Bring Mood to 85. Listen for the piano notes spreading apart and a slow guitar swell over the same groove once the supporting parts enter.
3. Raise Rhythm to 75. Hear the brush subdivisions fill in and the bass occasionally answer the kick. Tap the original pulse through the change.
4. Mute Bass and play along. The muted part keeps its place. Bring it back on the next phrase without restarting playback.

## One-screen interface

Use a charcoal background (#10171D), warm white text (#F5F1E7), amber Mood (#F4BE77) and sea-glass Rhythm (#80D8C7). Use system type, large chord symbols and tabular numerals. Keep the screen quiet enough to read from a music stand.

| Screen region | Contents and behavior |
| --- | --- |
| Header | Endless Music · Concept One, playback state, small Settings disclosure |
| Now playing | Large current chord, key, bar number, four beat marks, current BPM. During a bridge show C → G or G → C until resolution. |
| Performance | Three wide (Mood, Rhythm, Tempo) horizontal sliders, stacked. Show endpoint words, numeric target and a short description of the audible effect. Mark the current applied value with a second tick. |
| Ensemble | Five track strips for Drums, Percussion, Bass, Keys and Guitar. Show Playing, Resting or Muted in text. A muted channel stays muted across key changes. |
| Transport | Persistent Play and Stop buttons, master volume starting at 60%. Stop is always reachable while starting or playing. |
| Settings | Integer seed (default 1986), New seed, Endless / Reference mode and Reset sliders. Seed and mode are editable while stopped. Reset returns Mood, Rhythm and Tempo to defaults. |

On desktop center a panel up to 820 px wide. Fit primary controls at 1280 × 720 with Settings closed. On phones use a single-column track list and a sticky transport with safe-area padding. At 360 px wide allow vertical scrolling without hiding controls behind the transport.

Use native labeled ranges (0–100, step 1 unless specified), visible focus, keyboard arrows, Home/End and touch targets at least 44 px high. Use pressed states for mute buttons. Announce playback failures and state changes through a polite live region. Keep beats out of that region. Respect reduced motion with a static beat number. Avoid autoplay.

**States** — Idle → Starting → Playing → Stopped. Disable duplicate starts. If audio is interrupted, show Resume and restart the interrupted bar from its saved plan on a user gesture. If initialization fails, silence all buses, show a readable error and provide Retry. Stop clears pending changes by adopting the latest slider targets for the next start. Play from Stopped begins at bar 1 with the selected seed and current mix.

## How the sliders conduct the band

For Mood and Rhythm, read targets immediately and display them on every input. Sample the latest target when the scheduler commits a new bar. Display “Next bar” while waiting, or “After key change” during a locked bridge. Move each applied value at most 20 points per bar toward its target. On a fresh start use targets directly. Ramp continuous effects over one beat. Finish notes already sounding.

Let m and r be applied Mood and Rhythm divided by 100. The earlier Space and Movement ideas are folded into these two controls.

| Parameter | Rule |
| --- | --- |
| Piano | Use close voicings below Mood 50. At 50 and above raise the second-lowest piano note one octave. Hold for 1.5 + 2m beats, releasing before the next chord. |
| Guitar | At each eligible two-bar start, swell with probability 0.10 + 0.65m. Attack over 0.5 + m beats. Hold only across compatible chords. |
| Ambience | Piano and guitar send gain = 0.04 + 0.24m into a fixed 3-second reverb. Keep bass and kick dry. |
| Brushes | Quarter-note sweeps always. Add each eligible offbeat eighth with probability r. Accent beats 2 and 4 gently as r increases, respecting the shared rest. |
| Replies | Once per two-bar pair, probability 0.05 + 0.65r. Choose either a bass answer or a drum ghost note with equal probability. Never add both. |

Keep key movement on its own longer cycle. During bridges freeze applied values, repeat the last two-bar drum and bass rhythm twice, remap pitches to the new chords and fade guitar before the first bridge downbeat (use a short final release on every two-bar swell). Mute, Stop and volume remain immediate. Resume slider changes on the first stable bar.

### Tempo and the shared clock

While stopped, set the starting BPM directly. In Endless playback commit the newest target at the next unscheduled bar. Move by at most 4 BPM per bar until reached. Show both current and requested BPM, for example **72 → 84 BPM**. A request for 84 at 72 produces 76, 80 and 84 on successive downbeats. Hold the current tempo throughout a bridge and resume toward the latest target afterward.

Store each committed bar's start time and BPM. For step k use `barStart + k * 15 / barBPM` seconds. Advance the next bar start by `240 / barBPM`. Never recalculate elapsed time from the newest BPM. All tracks share this timeline. Tempo changes only event timing. Preserve pitches, pattern steps and random decisions. For multi-bar swells schedule the attack once and commit the release when its final bar is planned. Keep a reference to the active voice across the boundary. Keep reverb decay in seconds.

### Tracks and synthesis

Each strip has a name, level slider, Mute, Solo and an expandable instrument panel. Level runs from 0 to 100 with gain equal to the squared normalized value. Allow multiple solos. Mute wins over Solo. Ramp mix changes over 20 ms and keep every planner running. Show when another solo silences a track. The track list can scroll while transport and performance controls remain available.

| Track ID | Starting level | Web Audio voice | Musical job |
| --- | ---: | --- | --- |
| drums | 80 | Sine pitch sweep and filtered noise | Kick, snare and brushes from the score |
| percussion | 45 | Short high-pass noise bursts | Optional shaker answers |
| bass | 80 | Triangle oscillator through low-pass filter | Root, fifth and occasional third |
| keys | 65 | Sine fundamental with fading overtone | Electric piano chords or melodic replies |
| guitar | 55 | Plucked tone with filter and gain envelope | Swells or melodic replies |

In Endless mode allow percussion from bar 9 on stable phrases. On bar A try steps 3 and 11 independently with probability 0.5r and velocity 0.16. Rest on B and during bridges. Keep it silent in Reference. Give percussion its own random stream.

**Melody** — Let the player select Off (default), Keys or Guitar in the instrument panel. Only one instrument leads at a time. Apply changes at the next stable two-bar boundary after the opening duo. On the last pair of each stable eight-bar vamp, replace that instrument's accompaniment with a short answer. Play the current chord's third, fifth and ninth on A steps 2, 6 and 10 for 3 steps each at velocity 0.35, folding pitches into MIDI 60–76. Rest on B. Use a fast attack for lead guitar. Keep the other instrument accompanying. Disable lead selection in Reference. Consume normal accompaniment draws even when replacing the part.

**Adding instruments** — Define each track by stable ID, label, role, default mix, pattern function and voice factory. Generate mixer rows from this registry. Each factory receives the shared audio context and its own output bus. The planner emits events tagged by track ID. Adding a second guitar later should require only a registry entry and a pattern or preset. No track owns a timer.

## Musical score

### Rhythm section

Use 16 steps per bar, numbered 0 through 15. Each step lasts 60 / barBPM / 4 seconds. Start straight. Use the same clock and event times for kick and bass.

| Part | Bar A | Bar B |
| --- | --- | --- |
| Kick | Steps 0, 10 | Steps 0, 10 |
| Bass | Root at 0 for 6 steps, fifth at 10 for 6 | Root at 0 for 6, fifth at 10 for 2 |
| Brush | Steps 0, 4, 8, 12 plus optional 2, 6, 10, 14 | Steps 0, 4, 8 plus optional 2, 6, 10 |
| Optional reply | Bass third at 7 for 2 steps or soft snare at 9 | None |

In Original mode only, leave beat four of B empty in drums and bass. End envelopes inside the indicated gates. Start with normalized velocities of 0.72 for kick, 0.65 for bass, 0.28 for sweeps, 0.18 for offbeats and 0.24 for replies. Add 0.12r to brush backbeats. Tune by ear.

### Harmony and register

Use MIDI note numbers with middle C = 60. Piano plays once on beat one of each enabled bar. The bass supplies the root. Use the closest chord third and fifth above the listed bass root. For guitar use the listed pitch, with a maximum two-bar gate and a short fade before any incompatible chord.

| Chord | Bass root | Piano notes, low to high | Guitar |
| --- | ---: | --- | ---: |
| Cmaj9 | 36 | 52, 55, 59, 62 | 64 |
| Am9 | 33 | 48, 52, 55, 59 | 64 |
| D9 | 38 | 54, 57, 60, 64 | 64 |
| Gmaj9 | 31 | 47, 50, 54, 57 | 62 |
| Em9 | 40 | 55, 59, 62, 66 | 62 |
| Dm9 | 38 | 53, 57, 60, 64 | 64 |
| G13 | 31 | 47, 53, 57, 64 | 64 |

### Reference mode · the repeatable listening test

Repeat this 32-bar score. Disable random choices and lock Mood, Rhythm and Tempo at 40/35/72 BPM in this mode, preserving Endless settings. Use quarter sweeps and the offbeat at step 6 in both bars. No replies except the marked bass answers. Mixer controls stay live.

| Bars | One chord per bar unless marked | Arrangement |
| --- | --- | --- |
| 1–8 | Cmaj9 × 2, Am9 × 2, repeat | Drums and bass only |
| 9–16 | Same as 1–8 | Add piano. Swell guitar E4 at bars 9 and 13 for two bars each. |
| 17–20 | Am9, D9, Gmaj9, Gmaj9 | Hold groove. Resolve to G at 19. |
| 21–28 | Gmaj9 × 2, Em9 × 2, repeat | Reduce piano velocity by 20%. Bass answers at 21 and 25. Swell D4 at 27 and fade before 29. |
| 29–32 | Dm9, G13, Cmaj9, Cmaj9 | Restore piano velocity. Resolve to C at 31. Release piano before the restart. |

### Endless mode · the default

Start with the first eight bars of the C vamp as a duo. Enable piano and guitar from bar 9. Use the eight-bar C and G vamps above. Count completed vamps since landing, excluding bridge bars.

- Stay for at least two vamps. After the second and third, take the outbound bridge with probability 0.40. After the fourth, always take it.
- Use bars 17–20 to enter G and 29–32 to enter C. Update the displayed key on the third bridge bar. Reset the vamp count after the fourth. Continue with the full ensemble.
- On a stay, repeat the harmony and generate new two-bar decisions. Keep the opening duo unique to the start. Never restart the transport at a phrase boundary.

## Engineering plan

Use static HTML, CSS and vanilla JavaScript ES modules with Web Audio. No build step, account, remote audio, AI service or backend logic. Target foreground Chrome on Windows and Android first. Serve the repository root over local HTTP or StackBlitz once the entry point exists.

| Proposed path | Responsibility |
| --- | --- |
| `index.html`, `styles.css` | Accessible markup, responsive layout and visual states |
| `src/main.js`, `src/ui.js` | Lifecycle, controls and audible-time display |
| `src/score.js`, `src/planner.js` | Chord tables, seeded decisions, bar plans and bridge locks |
| `src/transport.js` | Single audio clock, scheduling, cancellation and recovery |
| `src/voices.js`, `src/mixer.js` | Track registry, synthesis voices, sends, fades, output and cleanup |
| `tests/index.html`, `tests/checks.js` | Browser assertions for pure plans and transport behavior |

Keep composition separate from rendering. A planner takes prior state and committed controls and returns a new state and ordered events. Example opening events and their bar context follow.

```json
{
  "bar": 1, "key": "C", "chord": "Cmaj9", "section": "vamp",
  "mood": 40, "rhythm": 35, "seed": 1986, "barBPM": 72,
  "events": [
    {"part":"drums","voice":"kick","step":0,"durationSteps":1,"velocity":0.72},
    {"part":"bass","note":36,"step":0,"durationSteps":6,"velocity":0.65}
  ]
}
```

Use a seeded 32-bit generator such as Mulberry32 with separate streams for harmony, brushes, replies and guitar. Draw once per eligible decision even if a part is muted. Commit pair decisions on bar A. Brush probabilities use each bar's applied value. Save the last 128 bar plans with applied controls and generator states for debugging. Identical seed, mode and bar-indexed inputs must produce identical plans. Mutes affect only audio.

**Timing** — Create or resume one AudioContext on Play. Choose an origin 100 ms ahead. Wake every 25 ms and queue events up to 100 ms ahead using the bar timeline below. Display the audible bar using audio time. Never use animation frames to trigger notes. On a missed scheduling window skip stale attacks and resume on the grid. Log the miss.

**Sound** — Generate every sound locally with Web Audio nodes and reusable noise buffers. Start with synthesized loops so a clean checkout can play. Use a short falling sine kick, filtered noise brushes, rounded triangle bass, soft sine electric piano with a decaying overtone and a filtered plucked tone through a swell envelope. Keep samples outside Concept One.

**Mix** — Route each part through its own gain and mute before sends. Begin piano at velocity 0.45 and guitar at 0.30. Use 20 ms gain ramps, a shared wet return and master gain with headroom. Bound polyphony to 32 active sources, releasing oldest non-anchor voices first. On Stop fade the entire session including tails over 40 ms, cancel scheduled sources, clear the timer and disconnect old buses. Guard asynchronous startup with a session ID.

## Optional PWA milestone

Keep the core playable as a static website. Use relative asset URLs throughout so hosting under a repository subpath works. No installation is required. Keep the app shell separate from the audio engine.

- Add `manifest.webmanifest` with name Endless Music, short name Endless, start URL and scope `./`, standalone display, matching theme and background, and local 192 and 512 px PNG icons. Link it from the page.
- Register `./sw.js` on HTTPS or localhost when supported. Precache the complete local shell including all imported modules and icons in a versioned, app-specific cache. Serve cached assets offline after one successful installation. Restrict handling to same-origin app requests. Remove only obsolete caches for this app.
- Let updates wait during playback. Offer reload when stopped. If registration fails, keep normal web playback available. Store versioned preferences locally with validated defaults and tolerate unavailable storage. Restore controls without starting sound.
- Test at a subpath in desktop Chrome and on a Pixel. Install where available, close, enable airplane mode, reopen and start audio by tapping Play. Test an update during a session. Do not promise uninterrupted playback under screen lock or background suspension.

## Build order and definition of done

- [ ] **01 · Pocket.** Build Play, Stop, the clock and the reference bass and drum parts. Play through two cycles (about 3:33). Reject clicks, drift, lost downbeats or a filled B-bar rest.
- [ ] **02 · Harmony.** Add piano and guitar. Verify all 32 bars, especially the resolutions at 19 and 31. Mute bass and then drums and play each part live.
- [ ] **03 · Endless arrangement.** Generate 1,000 bars in browser tests. Assert valid pitches, step bounds, bridge lengths, two to four vamps per stay and identical plans on replay. Confirm muting cannot change the next chord.
- [ ] **04 · Performance UI.** Build Mood and Rhythm first. Test the four slider corners and midpoint with the same seed. With Rhythm fixed, Mood must leave drum and bass events unchanged. With Mood fixed, Rhythm must preserve harmony and guitar decisions. Drag both during a bridge and verify queued changes.
- [ ] **05 · Reliability.** Run 30 minutes in a foreground tab. Check bounded sources and history, no missed events under ordinary load, no clipping and no doubled ensemble after ten rapid stop/start cycles at 72 BPM. Test keyboard, touch, narrow layout and audio interruption.

- [ ] **06 · Tempo and tracks.** Implement the variable clock before enabling Tempo. Test 48, 72 and 120 BPM (5, 3.333… and 2 seconds per bar), mid-bar reversals and bridge holds. Verify identical kick and bass timestamps, unchanged pitch, all five levels, multi-solo, mute precedence and both lead choices.
- [ ] **07 · Optional PWA.** Pass the offline launch and update checks above after the web version is stable. Repeat the reliability run with all tracks active.

Record browser, seed, bar and what you heard for each failure. Mark a milestone complete only after its checks pass. Leave saved tempo curves, more keys, recording, MIDI and model-generated material for later experiments.

## First coding task

Implement milestone 01 only. Create the static entry point, minimal transport UI, a shared bar clock parameterized by BPM but fixed initially at 72, score tables, synthesized rhythm section and browser checks. Include a local launch command and test instructions in this README. Report which checks ran and which listening judgments remain open. Keep the groove easy to hear before adding the rest of the ensemble.

