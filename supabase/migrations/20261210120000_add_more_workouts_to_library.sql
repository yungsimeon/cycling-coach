-- Third batch of library workouts, filling the thin categories so that
-- swapping always has alternatives: anaerobic (had 0), recovery and sprint
-- (had 1 each), tempo, endurance and sweet spot. Each category now spans short
-- and long options, because swap suggestions are picked by focus and duration.
-- Structures follow common coaching practice (e.g. anaerobic efforts at
-- 115-140 % FTP with long rests, sprints with 5 min easy between); names are
-- our own. Same step format as the previous batches.

insert into workouts (name, focus, steps)
values
  -- RECOVERY ------------------------------------------------------------

  -- 20 min: short leg flush after a hard day or a race
  ('Leg flush 20', 'recovery', '[
    {"type": "step", "kind": "warmup", "durationS": 300, "pctFtp": 50},
    {"type": "step", "kind": "recovery", "durationS": 600, "pctFtp": 55},
    {"type": "step", "kind": "cooldown", "durationS": 300, "pctFtp": 45}
  ]'),

  -- 45 min: easy spin, never above Z1
  ('Recovery spin 45', 'recovery', '[
    {"type": "step", "kind": "warmup", "durationS": 300, "pctFtp": 50},
    {"type": "step", "kind": "recovery", "durationS": 2100, "pctFtp": 55},
    {"type": "step", "kind": "cooldown", "durationS": 300, "pctFtp": 45}
  ]'),

  -- 60 min: longer easy spin for a rest day with time to ride
  ('Recovery spin 60', 'recovery', '[
    {"type": "step", "kind": "warmup", "durationS": 600, "pctFtp": 50},
    {"type": "step", "kind": "recovery", "durationS": 2400, "pctFtp": 55},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 45}
  ]'),

  -- ENDURANCE -----------------------------------------------------------

  -- 60 min: short steady Z2
  ('Endurance 60', 'endurance', '[
    {"type": "step", "kind": "warmup", "durationS": 600, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 2400, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2:30 h: Z2 that builds slowly from low to high endurance
  ('Endurance 2h30 progressive', 'endurance', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 2700, "pctFtp": 65},
    {"type": "step", "kind": "interval", "durationS": 2700, "pctFtp": 70},
    {"type": "step", "kind": "interval", "durationS": 2100, "pctFtp": 73},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 3 h: long steady Z2
  ('Endurance 3h', 'endurance', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 9000, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 900, "pctFtp": 50}
  ]'),

  -- TEMPO ---------------------------------------------------------------

  -- 60 min: one steady 40 min tempo block
  ('Tempo 40', 'tempo', '[
    {"type": "step", "kind": "warmup", "durationS": 600, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 2400, "pctFtp": 80},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 80 min: 5 x 8 min upper tempo, 3 min easy between
  ('Tempo 5x8', 'tempo', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 480, "pctFtp": 85},
      {"type": "step", "kind": "recovery", "durationS": 180, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 85 min: 3 x 15 min tempo, 5 min easy between
  ('Tempo 3x15', 'tempo', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 83},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 95 min: 2 x 30 min tempo, 5 min easy between
  ('Tempo 2x30', 'tempo', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 80},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- SWEET SPOT ----------------------------------------------------------

  -- 70 min: one long 45 min sweet spot block
  ('Sweet spot 1x45', 'sweet_spot', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 2700, "pctFtp": 88},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 75 min: 2 x 20 min sweet spot, 5 min easy between
  ('Sweet spot 2x20', 'sweet_spot', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 2, "steps": [
      {"type": "step", "kind": "interval", "durationS": 1200, "pctFtp": 90},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 85 min: 3 x 15 min sweet spot, 5 min easy between
  ('Sweet spot 3x15', 'sweet_spot', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 90},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- ANAEROBIC -----------------------------------------------------------
  -- Efforts of 40 s to 2 min well above FTP, with long rests so each one
  -- can be done at full quality.

  -- 54 min: 2 sets of 4 x 1 min hard, 2 min easy; 5 min between sets
  ('Anaerobic 2x4x1', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60, "pctFtp": 130},
      {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 50},
    {"type": "repeat", "repetitions": 4, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60, "pctFtp": 130},
      {"type": "step", "kind": "recovery", "durationS": 120, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 65 min: 10 x 40 s steep-hill efforts, 3:20 easy between
  ('Short hill repeats 10x40s', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 10, "steps": [
      {"type": "step", "kind": "interval", "durationS": 40, "pctFtp": 140},
      {"type": "step", "kind": "recovery", "durationS": 200, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 65 min: 8 x 1 min hard, 4 min easy between
  ('Anaerobic 8x1', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 8, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60, "pctFtp": 125},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 67 min: 6 x 2 min hard, 5 min easy between
  ('Anaerobic 6x2', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 6, "steps": [
      {"type": "step", "kind": "interval", "durationS": 120, "pctFtp": 115},
      {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 2 h: endurance ride with 5 x 1 min hard in the middle
  ('Endurance 2h with 1-min efforts', 'anaerobic', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 68},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60, "pctFtp": 125},
      {"type": "step", "kind": "recovery", "durationS": 240, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "interval", "durationS": 2400, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- SPRINT --------------------------------------------------------------
  -- Short maximal efforts; the % FTP is only a floor, sprint all out.

  -- 53 min: 3 sets of 3 x 8 s sprints, 5 min easy between sets
  ('Sprint sets 3x3', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 8, "pctFtp": 220},
      {"type": "step", "kind": "recovery", "durationS": 112, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 8, "pctFtp": 220},
      {"type": "step", "kind": "recovery", "durationS": 112, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"type": "repeat", "repetitions": 3, "steps": [
      {"type": "step", "kind": "interval", "durationS": 8, "pctFtp": 220},
      {"type": "step", "kind": "recovery", "durationS": 112, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 55 min: race-style lead-out, 1 min fast then a 15 s sprint, 5 times
  ('Lead-out sprints', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 5, "steps": [
      {"type": "step", "kind": "interval", "durationS": 60, "pctFtp": 105},
      {"type": "step", "kind": "interval", "durationS": 15, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 285, "pctFtp": 50}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 65 min: 8 x 10 s sprints, almost 5 min easy between
  ('Sprints 8x10s', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 900, "pctFtp": 60},
    {"type": "repeat", "repetitions": 8, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 290, "pctFtp": 55}
    ]},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 95 min: endurance ride with 6 x 10 s sprints in the middle
  ('Endurance 95 with sprints', 'sprint', '[
    {"type": "step", "kind": "warmup", "durationS": 600, "pctFtp": 60},
    {"type": "step", "kind": "interval", "durationS": 1800, "pctFtp": 68},
    {"type": "repeat", "repetitions": 6, "steps": [
      {"type": "step", "kind": "interval", "durationS": 10, "pctFtp": 200},
      {"type": "step", "kind": "recovery", "durationS": 290, "pctFtp": 60}
    ]},
    {"type": "step", "kind": "interval", "durationS": 900, "pctFtp": 68},
    {"type": "step", "kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]');
