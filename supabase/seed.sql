-- Kolathur Kural · seed (§9.8). Local/dev only. Rows marked demo = true must be deleted before launch:
--   delete from public.grievances where demo; delete from public.activities where demo;

------------------------------------------------------------------ categories
insert into public.categories (slug, name_ta, name_en, icon, sla_hours, sort) values
  ('water',        'குடிநீர்',                     'Drinking water',           'water',        72,  1),
  ('drainage',     'கழிவுநீர் / வடிகால்',           'Drainage & sewage',        'drainage',     72,  2),
  ('waterlogging', 'மழைநீர் தேக்கம்',               'Waterlogging',             'waterlogging', 24,  3),
  ('roads',        'சாலை & பள்ளங்கள்',              'Roads & potholes',         'roads',        168, 4),
  ('streetlights', 'தெருவிளக்கு',                   'Streetlights',             'streetlights', 72,  5),
  ('garbage',      'குப்பை & தூய்மை',               'Garbage & cleanliness',    'garbage',      48,  6),
  ('electricity',  'மின்சாரம்',                     'Electricity',              'electricity',  48,  7),
  ('ration',       'ரேஷன் / பொது விநியோகம்',         'Ration / PDS',             'ration',       168, 8),
  ('welfare',      'ஓய்வூதியம் & சான்றிதழ்கள்',      'Pensions & certificates',  'welfare',      336, 9),
  ('education',    'கல்வி',                         'Education',                'education',    336, 10),
  ('health',       'மருத்துவம்',                    'Health',                   'health',       72,  11),
  ('safety',       'பொது பாதுகாப்பு',               'Public safety',            'safety',       48,  12),
  ('other',        'மற்றவை',                        'Other',                    'other',        168, 13);

------------------------------------------------------------------ areas
-- [PLACEHOLDER] Starting list only. The office must confirm the exact areas and ward numbers inside
-- Kolathur constituency (some neighbourhoods are split between constituencies). verified = false until then.
-- Ward numbers and coordinates are intentionally left empty: never invent them.
insert into public.areas (name_ta, name_en, pincode, sort, verified) values
  ('கொளத்தூர்',          'Kolathur',            '600099', 1,  false),
  ('பெரியார் நகர்',      'Periyar Nagar',       null,     2,  false),
  ('ஜவஹர் நகர்',        'Jawahar Nagar',       null,     3,  false),
  ('பெரவள்ளூர்',         'Peravallur',          null,     4,  false),
  ('அகரம்',             'Agaram',              null,     5,  false),
  ('செம்பியம்',          'Sembium',             null,     6,  false),
  ('சிறுவள்ளூர்',        'Siruvallur',          null,     7,  false),
  ('திரு.வி.க. நகர்',     'Thiru. Vi. Ka. Nagar', null,    8,  false),
  ('ரெட்டேரி',           'Retteri',             null,     9,  false),
  ('கிரிஜா நகர்',        'Girija Nagar',        null,     10, false),
  ('பொன்னியம்மன்மேடு',    'Ponniammanmedu',      null,     11, false);

------------------------------------------------------------------ CMS strings (office must approve; editable in admin)
insert into public.site_content (key, value_ta, value_en) values
  ('welcome',
   'கொளத்தூர் குரலுக்கு வருக! நான் உங்கள் எம்.டி.சி. என். தணிகா. கொளத்தூரின் ஒவ்வொரு தெருவின் பிரச்சனையும் எனக்கு முக்கியம். குடிநீர், சாலை, கழிவுநீர், தெருவிளக்கு — எதுவாக இருந்தாலும் இங்கே பதிவு செய்யுங்கள். உங்களுக்கு ஒரு டிக்கெட் எண் கிடைக்கும். தீர்வு வரும் வரை நானும் என் குழுவும் உங்களுடன் இருப்போம்.',
   'Welcome to Kolathur Kural! I''m your MTC N. Thanika. Every street''s problem in Kolathur matters to me. Water, roads, drainage, streetlights — whatever it is, register it here. You''ll get a ticket number, and my team and I will stay with you until it''s solved.'),
  ('guide_step_1', 'முதலில் பிரச்சனையை சொல்லுங்கள்.', 'First, tell us the problem.'),
  ('guide_step_2', 'எந்த தெரு? சரியான இடம் தெரிந்தால் விரைவில் வருவோம்.', 'Which street? If we know the exact spot, we can come sooner.'),
  ('guide_step_3', 'உங்கள் விவரங்கள் பாதுகாப்பாக இருக்கும்.', 'Your details will be kept safe.'),
  ('guide_success', 'நன்றி! நாங்கள் பயணத்தைத் தொடங்கிவிட்டோம்.', 'Thank you! We have started the journey.'),
  ('home_stop_message',
   'உங்கள் குறைக்கு இங்கே ஒரு நிறுத்தம், தீர்வு வரை எங்கள் பயணம்.',
   'Your stop for every problem — we ride with you till it''s solved.');

------------------------------------------------------------------ settings (all modes off; contact facts are placeholders)
insert into public.site_settings (key, value) values
  ('monsoon_mode', 'false'),
  ('election_mode', 'false'),
  ('maintenance_mode', 'false'),
  ('leader_title', jsonb_build_object('ta', 'சென்னை வடமேற்கு மாவட்டக் கழகச் செயலாளர், கொளத்தூர் சட்டமன்றத் தொகுதி', 'en', 'Chennai North-West District Party Secretary, Kolathur Assembly Constituency')),
  ('office_phone', 'null'),
  ('office_whatsapp', 'null'),
  ('office_email', 'null'),
  ('office_address', jsonb_build_object('ta', null, 'en', null)),
  ('office_hours', jsonb_build_object('ta', null, 'en', null)),
  ('office_location', 'null'),
  ('emergency_helplines', '[]'),
  ('social_links', '[]'),
  ('retention', jsonb_build_object('media_months_after_close', 12, 'anonymise_years_after_close', 3));

------------------------------------------------------------------ civic contacts
-- [PLACEHOLDER] Intentionally empty: only verified numbers may be added (admin → CMS → Civic contacts).

------------------------------------------------------------------ demo users (local only; fake numbers in the reserved +91 00000 range)
insert into auth.users (instance_id, id, aud, role, phone, phone_confirmed_at, email, encrypted_password,
                        email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change_token_new, email_change)
values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
   '910000000001', now(), null, null, null, '{"provider":"phone","providers":["phone"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
   '910000000002', now(), null, null, null, '{"provider":"phone","providers":["phone"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'authenticated', 'authenticated',
   null, null, 'admin@demo.local', extensions.crypt('demo-admin-password', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'authenticated', 'authenticated',
   null, null, 'coordinator@demo.local', extensions.crypt('demo-coordinator-password', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'authenticated', 'authenticated',
   null, null, 'volunteer@demo.local', extensions.crypt('demo-volunteer-password', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'phone', u.phone),
       case when u.email is null then 'phone' else 'email' end, now(), now(), now()
  from auth.users u
 where u.id in ('11111111-1111-1111-1111-111111111111','22222222-2222-2222-2222-222222222222',
                'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
                'cccccccc-cccc-cccc-cccc-cccccccccccc');

insert into public.profiles (id, full_name, phone, preferred_lang) values
  ('11111111-1111-1111-1111-111111111111', 'Demo Citizen A', '910000000001', 'ta'),
  ('22222222-2222-2222-2222-222222222222', 'Demo Citizen B', '910000000002', 'en');

insert into public.staff (user_id, role, display_name, area_ids) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'super_admin', 'Demo Admin', '{}'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'coordinator', 'Demo Coordinator', '{1,2,3,4,5,6}'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'volunteer', 'Demo Volunteer', '{}');

------------------------------------------------------------------ 15 demo grievances across statuses
with rows (n, citizen, cat, area, street, title, descr, urg, status, days_ago, assignee) as (values
  (1,  '11111111-1111-1111-1111-111111111111', 'water',        1, 'DEMO Street 1', 'DEMO: No drinking water for 3 days', 'DEMO record for testing. No supply in the morning slot for three days.', 'high', 'received', 1, null),
  (2,  '22222222-2222-2222-2222-222222222222', 'streetlights', 2, 'DEMO Street 2', 'DEMO: Streetlight not working', 'DEMO record for testing. The lamp at the corner has been off for a week.', 'normal', 'assigned', 3, 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
  (3,  '11111111-1111-1111-1111-111111111111', 'drainage',     3, 'DEMO Street 3', 'DEMO: Drain overflowing onto road', 'DEMO record for testing. Sewage overflow near the bus stop after rain.', 'high', 'in_progress', 5, 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
  (4,  '22222222-2222-2222-2222-222222222222', 'roads',        4, 'DEMO Street 4', 'DEMO: Large pothole near school', 'DEMO record for testing. Two-wheelers are falling in the pothole.', 'normal', 'resolved', 20, null),
  (5,  '11111111-1111-1111-1111-111111111111', 'garbage',      5, 'DEMO Street 5', 'DEMO: Garbage not collected', 'DEMO record for testing. Bin at the corner overflowing for days.', 'normal', 'resolved', 14, null),
  (6,  '22222222-2222-2222-2222-222222222222', 'waterlogging', 1, 'DEMO Street 6', 'DEMO: Water stagnating after rain', 'DEMO record for testing. Knee-deep water stays for two days.', 'emergency', 'in_progress', 2, null),
  (7,  '11111111-1111-1111-1111-111111111111', 'electricity',  6, 'DEMO Street 7', 'DEMO: Frequent power cuts at night', 'DEMO record for testing. Power goes off every night around 10 pm.', 'normal', 'closed', 40, null),
  (8,  '22222222-2222-2222-2222-222222222222', 'ration',       7, 'DEMO Street 8', 'DEMO: Ration shop closed on working days', 'DEMO record for testing. Shop shuttered during announced hours.', 'normal', 'received', 0, null),
  (9,  '11111111-1111-1111-1111-111111111111', 'welfare',      8, 'DEMO Street 9', 'DEMO: Pension application pending', 'DEMO record for testing. Elderly pension application pending for months.', 'normal', 'assigned', 8, 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
  (10, '22222222-2222-2222-2222-222222222222', 'education',    9, 'DEMO Street 10', 'DEMO: School toilet needs repair', 'DEMO record for testing. Government school toilets broken.', 'normal', 'rejected', 30, null),
  (11, '11111111-1111-1111-1111-111111111111', 'health',       10, 'DEMO Street 11', 'DEMO: Mosquito fogging needed', 'DEMO record for testing. Mosquito menace after rains in the lane.', 'high', 'resolved', 60, null),
  (12, '22222222-2222-2222-2222-222222222222', 'safety',       11, 'DEMO Street 12', 'DEMO: Dark lane unsafe at night', 'DEMO record for testing. No lighting on the lane to the station.', 'high', 'in_progress', 12, null),
  (13, '11111111-1111-1111-1111-111111111111', 'roads',        2, 'DEMO Street 13', 'DEMO: Road dug up and left open', 'DEMO record for testing. Road dug for pipeline and never closed.', 'normal', 'resolved', 90, null),
  (14, '22222222-2222-2222-2222-222222222222', 'water',        3, 'DEMO Street 14', 'DEMO: Contaminated tap water', 'DEMO record for testing. Water smells and is yellowish.', 'emergency', 'received', 0, null),
  (15, '11111111-1111-1111-1111-111111111111', 'other',        4, 'DEMO Street 15', 'DEMO: Stray cattle on main road', 'DEMO record for testing. Cattle blocking traffic at peak hours.', 'normal', 'closed', 120, null)
)
insert into public.grievances (citizen_id, category_id, area_id, street, title, description, urgency, status,
                               assigned_to, lang, consent_at, demo, created_at)
select r.citizen::uuid, c.id, r.area, r.street, r.title, r.descr, r.urg::public.urgency_level,
       'received', r.assignee::uuid, 'ta', now() - make_interval(days => r.days_ago), true,
       now() - make_interval(days => r.days_ago)
  from rows r join public.categories c on c.slug = r.cat
 order by r.n;

-- Move demo tickets to their target status with realistic timestamps
with d(street, status, days) as (values
  ('DEMO Street 1', 'received', 1), ('DEMO Street 2', 'assigned', 3), ('DEMO Street 3', 'in_progress', 5),
  ('DEMO Street 4', 'resolved', 20), ('DEMO Street 5', 'resolved', 14), ('DEMO Street 6', 'in_progress', 2),
  ('DEMO Street 7', 'closed', 40), ('DEMO Street 8', 'received', 0), ('DEMO Street 9', 'assigned', 8),
  ('DEMO Street 10', 'rejected', 30), ('DEMO Street 11', 'resolved', 60), ('DEMO Street 12', 'in_progress', 12),
  ('DEMO Street 13', 'resolved', 90), ('DEMO Street 14', 'received', 0), ('DEMO Street 15', 'closed', 120)
)
update public.grievances g set
  status = d.status::public.grievance_status,
  created_at = now() - make_interval(days => d.days),
  due_at = now() - make_interval(days => d.days) + make_interval(hours => c.sla_hours)
from d, public.categories c
where g.street = d.street and g.demo and c.id = g.category_id;

update public.grievances g set citizen_phone = p.phone, citizen_name = p.full_name
  from public.profiles p where p.id = g.citizen_id and g.demo;
update public.grievances set resolved_at = created_at + interval '4 days' where demo and status in ('resolved','closed');
update public.grievances set rating = 5, feedback = 'DEMO feedback' where demo and street = 'DEMO Street 5';
update public.grievance_updates u set created_at = g.created_at from public.grievances g where u.grievance_id = g.id and g.demo;

insert into public.grievance_updates (grievance_id, status, note_ta, note_en, is_public, created_by, created_at)
select g.id, g.status,
       case g.status when 'assigned' then 'உங்கள் புகார் எங்கள் குழு உறுப்பினரிடம் ஒப்படைக்கப்பட்டது.'
                     when 'in_progress' then 'DEMO: பணி தொடங்கப்பட்டுள்ளது.'
                     when 'resolved' then 'DEMO: பிரச்சனை தீர்க்கப்பட்டது.'
                     when 'closed' then 'DEMO: புகார் மூடப்பட்டது.'
                     when 'rejected' then 'DEMO: இது எங்கள் எல்லைக்குள் வரவில்லை.' end,
       case g.status when 'assigned' then 'Your grievance has been assigned to a team member.'
                     when 'in_progress' then 'DEMO: Work has started.'
                     when 'resolved' then 'DEMO: The problem has been fixed.'
                     when 'closed' then 'DEMO: Grievance closed.'
                     when 'rejected' then 'DEMO: This is outside our scope.' end,
       true, 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', g.created_at + interval '1 day'
  from public.grievances g where g.demo and g.status <> 'received';

insert into public.grievance_updates (grievance_id, note_ta, is_public, created_by, created_at)
select g.id, 'DEMO internal note: called the citizen, waiting for contractor.', false,
       'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', g.created_at + interval '2 days'
  from public.grievances g where g.demo and g.street = 'DEMO Street 3';

------------------------------------------------------------------ 6 demo activities
insert into public.activities (kind, title_ta, title_en, body_ta, body_en, happened_on, published, demo) values
  ('field_visit', 'DEMO: தெரு ஆய்வு', 'DEMO: Street inspection', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 2, true, true),
  ('meeting', 'DEMO: குடியிருப்போர் சங்க கூட்டம்', 'DEMO: Residents association meeting', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 6, true, true),
  ('welfare', 'DEMO: நலத்திட்ட உதவி முகாம்', 'DEMO: Welfare assistance camp', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 10, true, true),
  ('event', 'DEMO: மரம் நடும் நிகழ்ச்சி', 'DEMO: Tree planting event', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 15, true, true),
  ('field_visit', 'DEMO: மழைநீர் வடிகால் ஆய்வு', 'DEMO: Storm-water drain check', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 21, true, true),
  ('welfare', 'DEMO: சமூக உணவு வழங்கல்', 'DEMO: Community meals', 'DEMO மாதிரி பதிவு. வெளியீட்டுக்கு முன் நீக்கவும்.', 'DEMO sample entry. Delete before launch.', current_date - 28, true, true);
