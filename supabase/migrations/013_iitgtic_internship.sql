-- 013_iitgtic_internship.sql
-- Run AFTER 012_dreams_nbss.sql. Safe to re-run: the insert and the shift are
-- skipped once the internship row exists, and the image order is an absolute set.
-- Paste into Supabase Dashboard -> SQL Editor -> Run.
--
-- 1. Adds the IITG-TIC internship (paid, 13 Jul - Oct 2026) to the top of the
--    timeline and pushes the existing events down one slot. Its images are served
--    from /public/assets/timeline; the site link and the certificate PDF button
--    come from lib/timeline.ts (keyed on the title).
-- 2. OCTAVATE: the certificate first, the photo holding it second.

update public.timeline_events set sort = sort + 1
where not exists (
  select 1 from public.timeline_events where title = 'Internship at IIT Guwahati Technology Incubation Centre'
);

insert into public.timeline_events (title, description, tag, date_label, images, sort, visible)
select
  'Internship at IIT Guwahati Technology Incubation Centre',
  'Paid internship with a stipend at the IIT Guwahati Technology Incubation Centre, 13 July to October 2026 (4 months). Jeu Machahary and I rebuilt the centre''s web platform: a public website the staff can edit themselves, a founder console with an 8-step incubation application, a scored review with Google Meet screening calls, a job board and a role-based admin console. My part was the admin console, its backend and the database (Supabase, 21 tables with Row Level Security and audit triggers). Handed over in October and certified by the CEO of IITG-TIC.',
  'Paid Internship',
  'Jul - Oct 2026',
  '["/assets/timeline/iitgtic-certificate.webp", "/assets/timeline/iitgtic-website.webp", "/assets/timeline/iitgtic-admin-console.webp"]'::jsonb,
  0,
  true
where not exists (
  select 1 from public.timeline_events where title = 'Internship at IIT Guwahati Technology Incubation Centre'
);

update public.timeline_events
set images = '["https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%201.webp", "https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%200.webp", "https://pub-fe9b85f97c6a4773bbf0ceb5f53c430b.r2.dev/achievement/NEST%20-%202.webp"]'::jsonb
where title = 'OCTAVATE Hackathon, NEST Cluster at IIT Guwahati';
