-- 015_iitgtic_certificate_full.sql
-- Run AFTER 014_iitgtic_short_description.sql. Safe to re-run.
-- Paste into Supabase Dashboard -> SQL Editor -> Run.
--
-- Timeline sliders now size themselves to each image and never crop it, so the
-- internship shows the plain portrait certificate instead of the padded copy.

update public.timeline_events
set images = '["/assets/timeline/iitgtic-certificate-full.webp", "/assets/timeline/iitgtic-website.webp", "/assets/timeline/iitgtic-admin-console.webp"]'::jsonb
where title = 'Internship at IIT Guwahati Technology Incubation Centre';
