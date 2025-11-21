# Pattern Feature - Quick Start Guide

## ✅ What's Been Built

The complete Learn Patterns feature is now ready with:

1. **3 new pages:**
   - Class selection (`/patterns`)
   - Chapter selection (`/patterns/11` or `/patterns/12`)
   - Pattern display (`/patterns/11/laws-of-motion`)

2. **3 new components:**
   - `PatternLoadingAnimation` - Beautiful 6-second loading animation
   - `PatternHeader` - Pattern title, difficulty, risk, metadata display
   - `PatternTabs` - 6 tabs for technique, tricks, failures, variations, evidence, info

3. **API route:**
   - `GET /api/patterns/[class]/[chapter]` - Returns pattern data (currently mock)

4. **TypeScript types:**
   - Complete type definitions in `/types/pattern.ts`

5. **Dashboard integration:**
   - "Learn Patterns" button added to `/profile` page

---

## 🚀 How to Test (Frontend Only)

### 1. Start the Next.js dev server:
```bash
cd question-generator
npm run dev
```

### 2. Navigate to the feature:
1. Go to `http://localhost:3000/profile` (or your dev server URL)
2. Click the orange "Learn Patterns" button
3. Select either "Class 11th" or "Class 12th"
4. Choose a subject tab (Physics, Chemistry, Math)
5. Click any chapter card
6. **Watch the stunning loading animation** (6 seconds)
7. Explore the pattern display with all 6 tabs

### 3. Test different chapters:
Try these URLs directly:
- `/patterns/11/laws-of-motion`
- `/patterns/12/current-electricity`
- `/patterns/11/hydrocarbons`

All will show the same mock pattern data currently.

---

## 🎨 Optional: Install ShadCN UI

The feature works with temporary placeholder components, but for production quality:

```bash
cd question-generator
npx shadcn-ui@latest init  # If not already initialized
npx shadcn-ui@latest add card badge tabs separator
```

Then delete these temporary files:
- `src/components/ui/card.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/separator.tsx`

The real ShadCN components will replace them automatically.

---

## 🔌 Backend Integration (When Ready)

### Replace the mock API with real data:

**File:** `src/app/api/patterns/[class]/[chapter]/route.ts`

Replace lines 11-175 with:

```typescript
export async function GET(
  request: NextRequest,
  { params }: { params: { class: string; chapter: string } }
) {
  const { class: classNumber, chapter: chapterId } = params;

  try {
    // Option 1: Fetch from your Python backend
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/patterns/${classNumber}/${chapterId}`,
      {
        headers: {
          'Authorization': `Bearer ${request.headers.get('authorization')}`
        }
      }
    );
    
    if (!response.ok) {
      throw new Error('Pattern not found');
    }
    
    const pattern: Pattern = await response.json();
    return NextResponse.json(pattern);

    // Option 2: Direct database query (if using Supabase)
    // const { data, error } = await supabase
    //   .from('patterns')
    //   .select('*')
    //   .eq('chapter_id', chapterId)
    //   .eq('class', classNumber)
    //   .single();
    // 
    // if (error) throw error;
    // return NextResponse.json(data);

  } catch (error) {
    console.error('Error fetching pattern:', error);
    return NextResponse.json(
      { error: 'Failed to fetch pattern' },
      { status: 500 }
    );
  }
}
```

### Environment variables needed:
Add to `.env.local`:
```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8001  # Your Python backend URL
```

---

## 📊 Data Format

Your backend should return JSON matching this TypeScript interface:

```typescript
{
  "metadata": {
    "pattern_id": "11_physics_laws-of-motion_001",
    "chapter": "Laws of Motion",
    "subject": "Physics",
    "class": "Class 11",
    "difficulty": "Medium",
    "risk_of_wrong_answer": "Medium",
    "expected_time_sec": 180,
    "validation_status": "validated",
    "created_at": "2025-01-15T10:00:00Z",
    "updated_at": "2025-01-15T10:00:00Z"
  },
  "pattern_name": "Newton's Laws Application Pattern",
  "pattern_summary": "Master the systematic approach...",
  "solving_technique": {
    "core_method": {
      "name": "Free Body Diagram Method",
      "description": "Draw FBD, identify forces, apply ΣF=ma"
    },
    "steps": [
      {
        "step_number": 1,
        "title": "Draw Free Body Diagram",
        "description": "Isolate the object and draw all forces",
        "substeps": ["Choose object", "Draw all forces", "Label magnitudes"],
        "warnings": ["Don't forget normal force", "Check direction of friction"]
      }
    ],
    "common_approach": "Most students skip FBD - don't!",
    "time_saving_tips": ["Use vector components early", "Solve one axis at a time"]
  },
  "tricks": [
    {
      "trick_id": "trick_001",
      "title": "The Pulley Shortcut",
      "description": "For massless pulleys, tensions are equal",
      "when_to_use": "When pulley mass is not given",
      "example": "T1 = T2 for ideal pulley",
      "time_saved_sec": 30
    }
  ],
  "failure_cases": [
    {
      "case_id": "fail_001",
      "mistake_description": "Forgetting pseudo force in non-inertial frames",
      "why_it_happens": "Not recognizing accelerating reference frame",
      "how_to_avoid": "Always check if observer is accelerating"
    }
  ],
  "variations": [
    {
      "variation_id": "var_001",
      "title": "Inclined Plane Variant",
      "description": "Forces on inclined surface",
      "difference_from_main_pattern": "Resolve weight into components",
      "additional_steps": ["Resolve mg into mg sinθ and mg cosθ"],
      "example_question": "Block sliding down 30° incline..."
    }
  ],
  "evidence_questions": [
    {
      "question_id": "evid_001",
      "question_text": "A block of mass 5kg is pushed...",
      "source": "JEE Main 2023 January Shift 1",
      "exam_type": "JEE Mains",
      "difficulty": "Medium"
    }
  ],
  "tags": ["newtons-laws", "fbd", "forces", "acceleration"]
}
```

See `src/types/pattern.ts` for complete TypeScript definitions.

---

## 🎯 Key Features to Show Off

When demoing this feature, highlight:

1. **Stunning loading animation** - 5-step progression with particles and blobs
2. **Premium UI** - Clean ShadCN-style cards with perfect spacing
3. **6 comprehensive tabs** - Technique, Tricks, Failures, Variations, Evidence, Info
4. **Smart difficulty badges** - Color-coded (green/yellow/red)
5. **Time-saving indicators** - Shows seconds saved per trick
6. **Responsive design** - Works beautifully on mobile
7. **Smooth transitions** - All hover effects and animations are butter-smooth

---

## 📱 Mobile Experience

The UI is fully responsive:
- Tabs show icons only on mobile (saves space)
- Cards stack vertically on small screens
- Touch-friendly tap targets
- Smooth scrolling

---

## 🐛 Troubleshooting

### "Module not found: Can't resolve '@/components/ui/card'"
**Fix:** Run `npx shadcn-ui@latest add card` or the placeholder components should work.

### "Failed to fetch pattern"
**Fix:** Check that the API route is working. Visit `/api/patterns/11/laws-of-motion` directly in browser.

### Loading animation doesn't complete
**Fix:** Wait full 6 seconds. If stuck, check browser console for errors.

### TypeScript errors
**Fix:** All errors should be resolved. Run `npm run build` to verify.

---

## ✨ Next Steps

1. **Add authentication** - Protect pattern routes
2. **Track progress** - Save which patterns user has viewed
3. **Add search** - Let users search chapters
4. **Add favorites** - Bookmark important patterns
5. **Add notes** - Let users add personal notes to patterns
6. **Add practice mode** - Generate questions based on pattern

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify all files were created (see `PATTERN_FEATURE_COMPLETE.md`)
3. Make sure Next.js dev server is running
4. Check that you're on the correct route

---

**Status:** ✅ **READY FOR TESTING**

Test the feature now and provide actual pattern data when backend is ready!
