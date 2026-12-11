-- Fourth batch of library workouts: long rides with structured blocks inside.
-- Indoor sessions keep the hard part to about an hour; outdoors and on
-- weekends the same intervals are often embedded in a long endurance ride, so
-- they are done on tired legs, like late in a race or a gran fondo. Each
-- focus now also has a long option, so swapping works on long days too.

insert into workouts (name, focus, steps)
values
  -- THRESHOLD -----------------------------------------------------------

  -- 85 min: 3 x 15 min at threshold, 5 min easy between (indoor classic)
  ('Threshold 3x15', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 97},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2:04 h: endurance ride with 3 x 12 min threshold in the middle
  ('Threshold 2h with 3x12', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1500, "pctFtp": 68},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 720, "pctFtp": 98},
      {"type": "step", "kind": "recovery", "durationS": 360, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2:40 h: endurance ride with 2 x 20 min threshold
  ('Threshold 2h40 with 2x20', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 1200, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 68},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 97},
      {"type": "step", "kind": "recovery", "durationS": 600, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 2400, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 3:36 h: 2 blocks of 4 x 8 min threshold, 1 h endurance between them;
  -- the second block is done on tired legs
  ('Double threshold 3h36', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 1800, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 480, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 3600, "pctFtp": 68},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 480, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 1800, "pctFtp": 55}
  ]'),

  -- 4 h: 2 blocks of 4 x 10 min threshold, 1 h endurance between them
  ('Double threshold 4h', 'threshold', '[
    {"type": "step", "kind": "warmup", "durationS": 1800, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 3600, "pctFtp": 68},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 100},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 1800, "pctFtp": 55}
  ]'),

  -- OTHER FOCUSES: long options -----------------------------------------

  -- 4 h: long steady Z2
  ('Endurance 4h', 'endurance', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 12600, "pctFtp": 67},
    {"type": "step", "kind": "cooldown", "durationS": 900, "pctFtp": 50}
  ]'),

  -- 2:30 h: endurance ride with 3 x 20 min tempo
  ('Tempo 2h30 with 3x20', 'tempo', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 68},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 83},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2:05 h: endurance ride with 3 x 20 min sweet spot
  ('Sweet spot 2h with 3x20', 'sweet_spot', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 68},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 90},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 600, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2 h: endurance ride with 5 x 4 min VO2max
  ('VO2max 2h with 5x4', 'vo2max', '[
    {"type": "step", "kind": "warmup", "durationS": 1200, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 68},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 240, "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 3 h: endurance ride with 6 x 45 s hill efforts in the middle
  ('Endurance 3h with hill repeats', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 3600, "pctFtp": 68},
    {"type": "repeat", "repetitions": 6, "steps": [
      {"type": "step", "kind": "interval", "durationS": 45, "pctFtp": 135},
      {"type": "step", "kind": "recovery", "durationS": 255, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 3600, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 900, "pctFtp": 50}
  ]'),

  -- 3 h: endurance ride with 8 x 10 s sprints in the middle
  ('Endurance 3h with sprints', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 3600, "pctFtp": 68},
    {"type": "repeat", "repetitions": 8, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 290, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 3000, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 900, "pctFtp": 50}
  ]');
