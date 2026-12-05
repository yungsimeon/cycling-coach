-- The shared workout library. user_id is left out, so it stays null:
-- null = library workout, readable by everyone, changeable by no one (see RLS).
-- Steps use the same keys as the TypeScript WorkoutStep type:
-- kind, durationS (seconds), pctFtp (105 = 105 % of FTP).

insert into workouts (name, focus, steps)
values
  -- 30 min, all easy
  ('Recovery spin 30', 'recovery', '[
    {"kind": "recovery", "durationS": 1800, "pctFtp": 50}
  ]'),

  -- 90 min, steady aerobic riding
  ('Endurance 90', 'endurance', '[
    {"kind": "warmup",   "durationS": 600,  "pctFtp": 55},
    {"kind": "interval", "durationS": 4200, "pctFtp": 65},
    {"kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 65 min: 2 x 20 min tempo, 5 min easy between
  ('Tempo 2x20', 'tempo', '[
    {"kind": "warmup",   "durationS": 600,  "pctFtp": 60},
    {"kind": "interval", "durationS": 1200, "pctFtp": 80},
    {"kind": "recovery", "durationS": 300,  "pctFtp": 55},
    {"kind": "interval", "durationS": 1200, "pctFtp": 80},
    {"kind": "cooldown", "durationS": 600,  "pctFtp": 50}
  ]'),

  -- 46 min: 2 x 8 min sweet spot, 5 min easy between (beginner-friendly entry)
  ('Sweet spot 2x8', 'sweet_spot', '[
    {"kind": "warmup",   "durationS": 900, "pctFtp": 60},
    {"kind": "interval", "durationS": 480, "pctFtp": 89},
    {"kind": "recovery", "durationS": 300, "pctFtp": 55},
    {"kind": "interval", "durationS": 480, "pctFtp": 89},
    {"kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 62 min: 2 x 15 min at FTP, 7 min easy between
  ('Threshold 2x15', 'threshold', '[
    {"kind": "warmup",   "durationS": 900, "pctFtp": 60},
    {"kind": "interval", "durationS": 900, "pctFtp": 100},
    {"kind": "recovery", "durationS": 420, "pctFtp": 55},
    {"kind": "interval", "durationS": 900, "pctFtp": 100},
    {"kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]'),

  -- 50 min: 4 x 4 min VO2max, 3 min easy between
  ('Norwegian 4x4', 'vo2max', '[
    {"kind": "warmup",   "durationS": 900, "pctFtp": 60},
    {"kind": "interval", "durationS": 240, "pctFtp": 115},
    {"kind": "recovery", "durationS": 180, "pctFtp": 55},
    {"kind": "interval", "durationS": 240, "pctFtp": 115},
    {"kind": "recovery", "durationS": 180, "pctFtp": 55},
    {"kind": "interval", "durationS": 240, "pctFtp": 115},
    {"kind": "recovery", "durationS": 180, "pctFtp": 55},
    {"kind": "interval", "durationS": 240, "pctFtp": 115},
    {"kind": "cooldown", "durationS": 600, "pctFtp": 50}
  ]');
