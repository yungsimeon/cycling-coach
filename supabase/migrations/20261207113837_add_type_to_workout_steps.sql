-- Workout steps now carry a "type" ("step" or "repeat"), so the code can tell
-- single steps from repeat blocks. Workouts saved before that change have no
-- type on their steps; this adds "type": "step" to each of them.

update workouts
set steps = (
  -- Unpack the array (one row per step, with its position), add the type,
  -- and pack it back together in the original order.
  -- The existing step is on the right of ||, so a step that already has a
  -- type keeps it.
  select jsonb_agg('{"type": "step"}' || step order by position)
  from jsonb_array_elements(steps) with ordinality as t(step, position)
)
-- jsonb_agg of zero rows is null, which "steps not null" would reject, so
-- workouts without steps are left alone.
where jsonb_array_length(steps) > 0;
