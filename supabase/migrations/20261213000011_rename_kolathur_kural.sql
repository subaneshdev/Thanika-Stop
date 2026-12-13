-- The site is now called "Kolathur Kural / கொளத்தூர் குரல்" (office decision, 2026-12-13).
-- Updates any CMS text that still uses the old name; safe to run more than once.
update public.site_content
set value_ta = replace(replace(replace(replace(value_ta,
      'தணிகா ஸ்டாப்புக்கு', 'கொளத்தூர் குரலுக்கு'),
      'தணிகா ஸ்டாப்பில்', 'கொளத்தூர் குரலில்'),
      'தணிகா ஸ்டாப்பின்', 'கொளத்தூர் குரலின்'),
      'தணிகா ஸ்டாப்', 'கொளத்தூர் குரல்'),
    value_en = replace(value_en, 'Thanika Stop', 'Kolathur Kural')
where value_ta like '%தணிகா ஸ்டாப்%' or value_en like '%Thanika Stop%';
