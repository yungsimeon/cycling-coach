-- Second batch of library workouts (user_id stays null = library), now using
-- repeat blocks. Each entry in steps is either
--   a step:         {"type": "step", "kind", "durationS", "pctFtp"}
--   a repeat block: {"type": "repeat", "repetitions", "steps": [ ...steps ]}
-- Blocks don't nest, so "3 sets of 13 x (30 s, 15 s)" is written as three
-- blocks with a recovery step between them.

insert into workouts (name, focus, steps)
values
  -- 85 min: 4 x 10 min sweet spot, 5 min easy between
  ('Sweet spot 4x10', 'sweet_spot', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 90},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 71 min: 3 sets of 4 x (2 min just under FTP, 1 min just over), 5 min easy
  -- between sets. Teaches riding through surges at threshold.
  ('Over-unders', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 95},
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 105}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 95},
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 105}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 95},
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 105}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 69 min: race pattern "attack, then hold": 1 min hard to get away,
  -- 5 min at FTP to stay away, 5 min easy. 4 times.
  ('Attack and hold', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 130},
      {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 60 min: Rønnestad-style 30/15s, 3 sets of 13 x (30 s hard, 15 s easy),
  -- 3 min easy between sets. Lots of time near VO2max with short recoveries.
  ('30/15 intervals', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 13, "steps": [
      {"type": "step", "kind": "interval", "durationS": 30, "pctFtp": 120},
      {"type": "step", "kind": "recovery", "durationS": 15, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 50},
    {"type": "repeat", "repetitions": 13, "steps": [
      {"type": "step", "kind": "interval", "durationS": 30, "pctFtp": 120},
      {"type": "step", "kind": "recovery", "durationS": 15, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 50},
    {"type": "repeat", "repetitions": 13, "steps": [
      {"type": "step", "kind": "interval", "durationS": 30, "pctFtp": 120},
      {"type": "step", "kind": "recovery", "durationS": 15, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 58 min: 3 sets of a 15-30-45-60-45-30-15 s pyramid (each hard effort plus
  -- its easy part makes a full minute, except the 60/60 at the top), 3 min easy
  -- after each set. The last one leads into the cool-down.
  ('VO2max pyramid', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 15,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 45,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 30,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 30,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 45,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 15,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 60,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 45,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 15,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 30,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 30,  "pctFtp": 65},
      {"type": "step", "kind": "interval", "durationS": 15,  "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 45,  "pctFtp": 65},
      {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 44 min: the final kilometre. 2 sets of 4 x (1 min building from 115 to
  -- 125 %, 20 s easy), 8 min easy between. The build is approximated with
  -- three 20 s steps until ramps exist.
  ('Final kilometre', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 115},
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 120},
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 125},
      {"type": "step", "kind": "recovery", "durationS": 20, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 480, "pctFtp": 55},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 115},
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 120},
      {"type": "step", "kind": "interval", "durationS": 20, "pctFtp": 125},
      {"type": "step", "kind": "recovery", "durationS": 20, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 90 min: race simulation. Endurance riding with 3 x 2 min VO2max early on,
  -- and a 5 min hard finale on tired legs at the end.
  ('Race finale', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 600, "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 65},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 65},
    {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 105},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 55 min: 6 short sprints with full recovery, so every one can be maximal.
  ('Sprints 6x15s', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 6, "steps": [
      {"type": "step", "kind": "interval", "durationS": 15,  "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 285, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- Long rides: mostly endurance pace, with a few efforts so the hours
  -- also build fatigue resistance.

  -- 2 h, steady aerobic riding
  ('Endurance 2h', 'endurance', '[
    {"type": "step", "kind": "warmup",   "durationS": 600,  "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 6000, "pctFtp": 65},
    {"type": "step", "kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 3 h: endurance with 3 x 15 min tempo in the middle
  ('Endurance 3h with tempo', 'tempo', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,  "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 2700, "pctFtp": 65},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 80},
      {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 65}
    ]},
    {"type": "step", "kind": "interval", "durationS": 2100, "pctFtp": 65},
    {"type": "step", "kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 4 h: long endurance ride with 2 x 20 min sweet spot in the second half,
  -- so the efforts come on tired legs
  ('Long ride 4h with sweet spot', 'sweet_spot', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,  "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 6300, "pctFtp": 65},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 88},
      {"type": "step", "kind": "interval", "durationS": 600,  "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 2700, "pctFtp": 65},
    {"type": "step", "kind": "cooldown", "durationS": 900,  "pctFtp": 50}
  ]'),

  -- Race mixes: the whole intensity range in the order a race throws it at
  -- you. Attacks at the start, a tempo chase, VO2max bridges to the break,
  -- threshold in the break, a hard finale and sprints.

  -- 90 min race mix
  ('Breakaway mix 90', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 30, "pctFtp": 150},
      {"type": "step", "kind": "recovery", "durationS": 90, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 80},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 55}
    ]},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 480, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 80},
    {"type": "step", "kind": "interval", "durationS": 180, "pctFtp": 110},
    {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 55},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 15, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 45, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 480, "pctFtp": 50}
  ]'),

  -- 3 h 30 min race mix: the same race story, with long endurance stretches
  -- between the moves, a third break effort and a tempo chase before the finale
  ('Breakaway mix 3h30', 'vo2max', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,  "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 2400, "pctFtp": 65},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 30, "pctFtp": 150},
      {"type": "step", "kind": "recovery", "durationS": 90, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 900,  "pctFtp": 80},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1560, "pctFtp": 65},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 480, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 65},
    {"type": "step", "kind": "interval", "durationS": 900,  "pctFtp": 85},
    {"type": "step", "kind": "recovery", "durationS": 300,  "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 180,  "pctFtp": 110},
    {"type": "step", "kind": "recovery", "durationS": 120,  "pctFtp": 55},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 15, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 45, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- More threshold: the long classics, and variations with surges and sprints.

  -- 75 min: the FTP classic, 2 x 20 min just under FTP, 10 min easy between
  ('Threshold 2x20', 'threshold', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,  "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 98},
    {"type": "step", "kind": "recovery", "durationS": 600,  "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 98},
    {"type": "step", "kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 55 min: one unbroken 30 min block just under FTP
  ('Threshold 1x30', 'threshold', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,  "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 96},
    {"type": "step", "kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 64 min: 3 blocks that each get harder: 4 min tempo, 3 min at FTP,
  -- 1 min VO2max, then 5 min easy
  ('Progressive blocks 3x8', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 240, "pctFtp": 85},
      {"type": "step", "kind": "interval", "durationS": 180, "pctFtp": 100},
      {"type": "step", "kind": "interval", "durationS": 60,  "pctFtp": 120},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 67 min: race pattern: sprint to get away, hold 5 min at FTP, sprint again
  -- at the end. 4 times, 5 min easy between.
  ('Sprint-threshold-sprint', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 12,  "pctFtp": 200},
      {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 100},
      {"type": "step", "kind": "interval", "durationS": 12,  "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 65 min: 2 x 15 min climbing at threshold, with a 30 s surge every 3 min
  -- (like accelerating out of each hairpin bend). Surges standing if you like.
  ('Hairpin climbs', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 150, "pctFtp": 95},
      {"type": "step", "kind": "interval", "durationS": 30,  "pctFtp": 130}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 600, "pctFtp": 55},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 150, "pctFtp": 95},
      {"type": "step", "kind": "interval", "durationS": 30,  "pctFtp": 130}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- More VO2max and long rides.

  -- 55 min: the simple VO2max base, 5 x 3 min, 3 min easy between
  ('VO2max 5x3', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 180, "pctFtp": 118},
      {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 50 min: 2 sets of 10 x (10 s sprint, 50 s easy), 5 min easy between
  ('10-50s', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 10, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 50, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 10, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 50, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 4 h: long endurance ride with a sharp finish of 10 x (10 s sprint, 50 s easy)
  ('Long ride 4h with 10-50s', 'endurance', '[
    {"type": "step", "kind": "warmup",   "durationS": 900,   "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 12000, "pctFtp": 65},
    {"type": "repeat", "repetitions": 10, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 50, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 900, "pctFtp": 50}
  ]'),

  -- 67 min race chaos: 5 min at FTP, a set of 40/20s, two sprints, and a
  -- 5 min hard finale on tired legs
  ('Race chaos', 'vo2max', '[
    {"type": "step", "kind": "warmup",   "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 100},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 8, "steps": [
      {"type": "step", "kind": "interval", "durationS": 40, "pctFtp": 120},
      {"type": "step", "kind": "recovery", "durationS": 20, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 65},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 50, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 55},
    {"type": "step", "kind": "interval", "durationS": 300, "pctFtp": 110},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]');
