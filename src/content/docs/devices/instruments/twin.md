---
title: Twin
description: "A two-part morphing analog-style poly synth where every sound parameter has an A and a B value and Morph sweeps between them."
---

Twin is a built-in polyphonic synth built around morphing. Every sound parameter of a part exists twice, as an A value and a B value, and the part's Morph knob sweeps between them. A patch has up to two parts, Lower and Upper, played as Single, Layer or Split, sharing 12 voices. Each part has two oscillators and noise, a multimode filter and a ladder filter, three envelopes, three LFOs, a 64-slot mod matrix, eight macros and its own effects. A sequencer or arpeggiator is built in.

## Controls

### Morph and parts

| Control | Range | What it does |
| --- | --- | --- |
| Morph | 0 to 100 % | Sweeps the part's sound from side A to side B. |
| A / B | A, B | Which side the knobs edit (and so where automation and MIDI learn write). A→B, B→A and Swap copy or swap sides. |
| Layout | Single, Layer, Split | One part, two parts stacked, or two parts split on the keyboard. |
| Lower / Upper | Lower, Upper | Which part the tabs edit. |
| Split key | MIDI 0 to 127 | Where Split divides the keyboard. |
| Voice share | — | How many of the voices the Lower part gets in Layer and Split. |
| Octave | −2 to +2 oct | The part's transpose. |

### Osc and Filter tabs (per side)

| Control | Range | What it does |
| --- | --- | --- |
| Wave (Osc 1, Osc 2) | tri → saw → square | Continuous wave shape. |
| Width | 5 to 95 % | Pulse width. |
| Metal | 0 to 100 % | Wave-folds the triangle part of the wave for a harder, metallic tone. |
| Coarse | −24 to +24 st | Oscillator tuning in semitones. |
| Fine | −50 to +50 c | Fine tuning. |
| Level, Filter balance | 0 to 100 % | Oscillator level, and how it divides between the multimode and the ladder filter. |
| Sync, FM, Filter FM, Low freq (Osc 2) | — | Osc 2 hard-syncs Osc 1, frequency-modulates Osc 1 or the multimode cutoff, or runs at low frequency. |
| Noise: Level, Colour | 0 to 100 %; white, pink, red | Noise level and colour. |
| Multimode: Mode | LP, BP, HP, notch | Continuous filter mode. |
| Cutoff (both filters) | 20 Hz to 20 kHz | Filter cutoff. |
| Resonance, KeyTrack | 0 to 100 % | Filter resonance and keyboard tracking. |
| Env (both filters) | −8.0 to +8.0 oct | How far the filter envelope moves the cutoff. |
| Ladder slope | 12, 24 | Ladder slope in dB/oct. |
| Route | series, parallel | Multimode into ladder, or both side by side. |
| Brute, Drive | 0 to 100 % | Feedback and drive between the filters. |

### Env, LFO and Matrix tabs

| Control | Range | What it does |
| --- | --- | --- |
| Attack | 0.5 ms to 10 s | Envelope attack (filter, amp and mod envelopes). |
| Decay, Release | 3 ms to 15 s | Envelope decay and release. |
| Sustain, Velocity, Curve | 0 to 100 % | Sustain level, velocity amount and curve. |
| Mod env: Delay, Loop | off, 1 ms to 5 s; On / Off | Start delay and looping of the mod envelope. |
| LFO 1–3: Shape | Sine, Tri, Saw, Square, S&H, Smooth | LFO shape. |
| LFO 1–3: Rate | 0.02 to 40 Hz, or 8 bars to 1/32 | LFO speed, free or synced. |
| LFO 1–3: Mode | Voice, Global | One LFO per voice, or one shared. |
| LFO 1–3: Retrigger, Fade, Amount | — | Restart per note, fade-in time (off to 10 s), depth. |
| LFO 3: Symmetry, Curve | 0 to 100 % | Extra shaping for LFO 3. |
| Vibrato: Depth | — | LFO 1 to pitch, scaled by the mod wheel. |
| Matrix | up to 64 routes | Source → destination routes with a depth per side, so the depth morphs too. |
| Macro 1–8 | 0 to 100 % | The part's macros, usable as matrix sources. |

### FX, Seq and Voice tabs

| Control | Range | What it does |
| --- | --- | --- |
| Mod FX: Type | Chorus, Flanger, Phaser, Ensemble | Modulation effect, with Rate, Depth and Mix. |
| Delay: Time | 1 ms to 2 s, or 1/16 to 1/2 | Delay time, free or synced; with Feedback, Ping-pong and Mix. |
| Reverb: Size, Damping, Mix | 0 to 100 % | Reverb. |
| Effects On | On / Off | Bypasses the part's whole effects section. |
| Seq kind | Seq, Arp | Step sequencer or arpeggiator. |
| Rate | 1/4, 1/8, 1/8T, 1/16, 1/16T, 1/32 | Step length. |
| Swing, Latch, Transpose | — | Sequencer swing, latch, and transpose from the keyboard. |
| Target | Lower, Upper, Both | Which part the sequencer plays. |
| Arp mode | Up, Down, Up/down, Random, As played, Chord | Arpeggio order. |
| Arp Octaves, Gate, Hold | — | Arpeggio range, note length and hold. |
| Voice mode | Poly, Mono, Legato, Unison | How the part plays notes. |
| Voices | 4 to 12 | Voice cap for the patch. |
| Glide | off, 5 ms to 5 s | Pitch slide time. |
| UniDetune | 0 to 50 c | Unison detune. |
| Spread, Spread mode | 0 to 100 %; Voice, Key, Unison | Stereo spread and how it is assigned. |
| Drift | 0 to 100 % | Analog-style drift. |
| Bend range | ±2, ±5, ±12, ±24 | Pitch wheel range. |
| Volume, Pan | — | The part's level and stereo position. |
| Pad X, Y, Z | 0 to 100 % | Expression pad: X to the multimode cutoff, Y to Morph, Z to vibrato depth, until the matrix routes them elsewhere. |

## Good to know

- A and B values are ordinary parameters, so an automation lane, a MIDI-learned knob or a macro on one side moves exactly that side.
- The card has two sizes: L shows every tab; S is a performance view with Morph, the side switch, the pad and four sound knobs.
- The sequencer has pattern steps on a sixteen-step grid with note, velocity, gate or tie, and a "To clip" action that writes the pattern into a clip.
