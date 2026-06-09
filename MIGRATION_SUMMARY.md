# Migration to 700.json - Summary

## Changes Made

### 1. Updated `src/utils/questions.ts`
- **Changed data source**: Now loads from `assets/700.json` instead of `700baza.json` and `700baza2.json`
- **New JSON structure**: Adapted to the new format with:
  - `task_info` (global_id, ticket_num, order)
  - `media_url` (direct image filename like "u516uz.webp")
  - `content` object with language-specific data:
    - `uz_lat` (Uzbek Latin)
    - `uz_cyr` (Uzbek Cyrillic)
    - `ru` (Russian)
  - Each language has `text` and `options` array
  - Options have `id`, `text`, and `is_correct` fields

- **Image loading**: Now uses `rasmlarImages` from `utils/rasmlarImages.ts`
  - Images are loaded from `assets/rasm2/` folder
  - The `getImageSource()` function maps media_url to the correct image

- **Language parameter**: Changed from `'latin' | 'cyrillic'` to `'uz_lat' | 'uz_cyr' | 'ru'`

### 2. Updated `app/exam.tsx`
- **Language mapping**: 
  - 'lotin' → 'uz_lat'
  - 'kirill' → 'uz_cyr'
  - 'russian' → 'ru'

- **Question processing**: Adapted to new structure
  - Accesses `q.content[lang]` for language-specific content
  - Maps option IDs: 1→'a', 2→'b', 3→'c', etc.
  - Uses `opt.is_correct` instead of `c.answer`
  - Uses `q.task_info.global_id` as question ID
  - Uses `getImageSource(q.media_url)` for images

- **Removed**: Unused `examImages` import

## How It Works

1. **Random Selection**: Questions are randomly selected from 700.json
2. **Language Support**: Each question contains text in 3 languages (uz_lat, uz_cyr, ru)
3. **Images**: Loaded from `assets/rasm2/` using the `rasmlarImages` mapping
4. **Question Format**: 
   - Question text
   - Optional image (if media_url is present)
   - Multiple choice options (typically 4-5 options)
   - One correct answer marked with `is_correct: true`

## Testing Recommendations

1. Test with all three languages (Lotin, Кирилл, Russian)
2. Verify images load correctly
3. Test with both 20 and 50 question modes
4. Ensure correct answers are properly identified
5. Check that random selection works (different questions each time)

## File Structure

```
assets/
  ├── 700.json              # New question database
  ├── rasm2/                # Image folder
  │   ├── u516uz.webp
  │   ├── u375uz.webp
  │   └── ...
  └── ...

utils/
  └── rasmlarImages.ts      # Image mappings

src/utils/
  └── questions.ts          # Question loading logic

app/
  └── exam.tsx              # Exam screen
```

## Migration Complete ✓

The app now uses the new 700.json structure with proper image loading from rasmlarImages.ts.
