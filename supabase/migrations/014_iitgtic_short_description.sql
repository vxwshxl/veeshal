-- 014_iitgtic_short_description.sql
-- Run AFTER 013_iitgtic_internship.sql. Safe to re-run.
-- Paste into Supabase Dashboard -> SQL Editor -> Run.
--
-- The internship entry now shows a one-line summary; the role, duration,
-- stipend, team, stack and so on are label/value rows in lib/timeline.ts.

update public.timeline_events
set description = 'Rebuilt the IIT Guwahati Technology Incubation Centre''s web platform as a two-intern team. I owned the staff side: the admin console, its backend and the database.'
where title = 'Internship at IIT Guwahati Technology Incubation Centre';
