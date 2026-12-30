---
title: Twin
description: "Synth đa âm kiểu analog hai phần, biến hình được: mỗi tham số âm thanh có giá trị A và B, Morph quét giữa hai bên."
---

Twin là synth đa âm có sẵn, xoay quanh việc biến hình (morph). Mỗi tham số âm thanh của một phần có hai bản, giá trị A và giá trị B, và núm Morph của phần đó quét giữa hai bên. Một patch có tối đa hai phần, Lower và Upper, chơi kiểu Single, Layer hoặc Split, dùng chung 12 giọng. Mỗi phần có hai oscillator và noise, một filter multimode và một filter ladder, ba envelope, ba LFO, ma trận điều biến 64 ô, tám macro và hiệu ứng riêng. Có sẵn sequencer hoặc arpeggiator.

## Các núm điều khiển

### Morph và các phần

| Núm | Khoảng | Tác dụng |
| --- | --- | --- |
| Morph | 0 đến 100 % | Quét âm thanh của phần từ bên A sang bên B. |
| A / B | A, B | Các núm đang sửa bên nào (automation và MIDI learn cũng ghi vào bên đó). A→B, B→A và Swap chép hoặc đổi chỗ hai bên. |
| Layout | Single, Layer, Split | Một phần, hai phần chồng lên nhau, hoặc hai phần chia đôi bàn phím. |
| Lower / Upper | Lower, Upper | Các thẻ đang sửa phần nào. |
| Split key | MIDI 0 đến 127 | Điểm chia bàn phím ở chế độ Split. |
| Voice share | — | Phần Lower được bao nhiêu giọng ở Layer và Split. |
| Octave | −2 đến +2 oct | Dời quãng tám cho phần. |

### Thẻ Osc và Filter (theo từng bên)

| Núm | Khoảng | Tác dụng |
| --- | --- | --- |
| Wave (Osc 1, Osc 2) | tri → saw → square | Dạng sóng chuyển liên tục. |
| Width | 5 đến 95 % | Độ rộng xung. |
| Metal | 0 đến 100 % | Gập sóng phần tam giác của dạng sóng, cho tiếng cứng, ánh kim. |
| Coarse | −24 đến +24 st | Cao độ oscillator theo nửa cung. |
| Fine | −50 đến +50 c | Chỉnh cao độ tinh. |
| Level, Filter balance | 0 đến 100 % | Mức oscillator, và cách chia giữa filter multimode với filter ladder. |
| Sync, FM, Filter FM, Low freq (Osc 2) | — | Osc 2 hard-sync Osc 1, điều tần Osc 1 hoặc cutoff multimode, hoặc chạy ở tần số thấp. |
| Noise: Level, Colour | 0 đến 100 %; white, pink, red | Mức và màu noise. |
| Multimode: Mode | LP, BP, HP, notch | Kiểu filter chuyển liên tục. |
| Cutoff (cả hai filter) | 20 Hz đến 20 kHz | Cutoff của filter. |
| Resonance, KeyTrack | 0 đến 100 % | Độ cộng hưởng và mức theo phím đàn. |
| Env (cả hai filter) | −8.0 đến +8.0 oct | Envelope filter đẩy cutoff đi bao xa. |
| Ladder slope | 12, 24 | Độ dốc của ladder, tính bằng dB/oct. |
| Route | series, parallel | Multimode nối tiếp vào ladder, hoặc hai filter song song. |
| Brute, Drive | 0 đến 100 % | Hồi tiếp và độ drive giữa hai filter. |

### Thẻ Env, LFO và Matrix

| Núm | Khoảng | Tác dụng |
| --- | --- | --- |
| Attack | 0.5 ms đến 10 s | Attack của envelope (envelope filter, âm lượng và mod). |
| Decay, Release | 3 ms đến 15 s | Decay và release của envelope. |
| Sustain, Velocity, Curve | 0 đến 100 % | Mức sustain, lượng velocity và đường cong. |
| Mod env: Delay, Loop | off, 1 ms đến 5 s; On / Off | Độ trễ lúc bắt đầu và chế độ lặp của envelope mod. |
| LFO 1–3: Shape | Sine, Tri, Saw, Square, S&H, Smooth | Dạng sóng LFO. |
| LFO 1–3: Rate | 0.02 đến 40 Hz, hoặc 8 bars đến 1/32 | Tốc độ LFO, chạy tự do hoặc khớp tempo. |
| LFO 1–3: Mode | Voice, Global | Mỗi giọng một LFO, hoặc một LFO dùng chung. |
| LFO 1–3: Retrigger, Fade, Amount | — | Chạy lại ở mỗi nốt, thời gian hiện dần (off đến 10 s), độ sâu. |
| LFO 3: Symmetry, Curve | 0 đến 100 % | Chỉnh thêm hình dạng cho LFO 3. |
| Vibrato: Depth | — | LFO 1 vào cao độ, nhân theo cần mod. |
| Matrix | tối đa 64 đường | Đường nguồn → đích, mỗi bên một độ sâu, nên độ sâu cũng biến hình theo. |
| Macro 1–8 | 0 đến 100 % | Các macro của phần, dùng làm nguồn trong ma trận. |

### Thẻ FX, Seq và Voice

| Núm | Khoảng | Tác dụng |
| --- | --- | --- |
| Mod FX: Type | Chorus, Flanger, Phaser, Ensemble | Hiệu ứng điều biến, kèm Rate, Depth và Mix. |
| Delay: Time | 1 ms đến 2 s, hoặc 1/16 đến 1/2 | Thời gian delay, tự do hoặc khớp tempo; kèm Feedback, Ping-pong và Mix. |
| Reverb: Size, Damping, Mix | 0 đến 100 % | Reverb. |
| Effects On | On / Off | Tạm tắt toàn bộ phần hiệu ứng của phần. |
| Seq kind | Seq, Arp | Step sequencer hoặc arpeggiator. |
| Rate | 1/4, 1/8, 1/8T, 1/16, 1/16T, 1/32 | Độ dài một step. |
| Swing, Latch, Transpose | — | Swing, giữ chuỗi chạy, và dời cao độ theo phím đàn. |
| Target | Lower, Upper, Both | Sequencer chơi phần nào. |
| Arp mode | Up, Down, Up/down, Random, As played, Chord | Thứ tự rải hợp âm. |
| Arp Octaves, Gate, Hold | — | Tầm rải, độ dài nốt và giữ nốt. |
| Voice mode | Poly, Mono, Legato, Unison | Cách phần chơi nốt. |
| Voices | 4 đến 12 | Số giọng tối đa của patch. |
| Glide | off, 5 ms đến 5 s | Thời gian lướt cao độ. |
| UniDetune | 0 đến 50 c | Độ lệch cao độ unison. |
| Spread, Spread mode | 0 đến 100 %; Voice, Key, Unison | Độ trải stereo và cách chia. |
| Drift | 0 đến 100 % | Độ trôi kiểu analog. |
| Bend range | ±2, ±5, ±12, ±24 | Tầm của cần pitch bend. |
| Volume, Pan | — | Mức và vị trí stereo của phần. |
| Pad X, Y, Z | 0 đến 100 % | Pad biểu cảm: X vào cutoff multimode, Y vào Morph, Z vào độ sâu vibrato, cho đến khi ma trận định tuyến lại. |

## Nên biết

- Giá trị A và B là tham số bình thường, nên làn automation, núm gán MIDI hay macro trên một bên chỉ di chuyển đúng bên đó.
- Thẻ thiết bị có hai cỡ: L hiện mọi thẻ; S là khung biểu diễn gồm Morph, công tắc bên, pad và bốn núm âm thanh.
- Sequencer có các step trên lưới mười sáu ô với nốt, velocity, gate hoặc tie, và lệnh "To clip" để ghi mẫu ra một clip.
