-- His confirmed title (supplied by the office, 2026-12-12). Only fills it in if the
-- office hasn't already set one in Admin → Site settings.
update public.site_settings
set value = jsonb_build_object(
  'ta', 'சென்னை வடமேற்கு மாவட்டக் கழகச் செயலாளர், கொளத்தூர் சட்டமன்றத் தொகுதி',
  'en', 'Chennai North-West District Party Secretary, Kolathur Assembly Constituency'
)
where key = 'leader_title' and coalesce(value->>'ta', '') = '' and coalesce(value->>'en', '') = '';

insert into public.site_settings (key, value)
select 'leader_title', jsonb_build_object(
  'ta', 'சென்னை வடமேற்கு மாவட்டக் கழகச் செயலாளர், கொளத்தூர் சட்டமன்றத் தொகுதி',
  'en', 'Chennai North-West District Party Secretary, Kolathur Assembly Constituency'
)
where not exists (select 1 from public.site_settings where key = 'leader_title');
