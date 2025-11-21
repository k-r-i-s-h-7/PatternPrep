import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { Pattern } from "@/types/pattern";

type ChapterMap = {
  [slug: string]: string; // slug -> json filename
};

const CHAPTER_MAP: ChapterMap = {
  "laws-of-motion": "LawsofMotion_patterns.json",
  "motion-in-a-plane": "MotionInAPlane_patterns.json",
  "motion-in-a-straight-line": "MotionInAStraightLine_patterns.json",
  "units-and-measurements": "UnitsAndMeasurements_patterns.json",
  "final-patterns": "FINAL_PATTERNS_OUTPUT.json"
};

function normalizeJsonToPattern(json: any, classNumber: string, chapterSlug: string): Pattern {
  const chapterName = chapterSlug.replace(/-/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase());

  const patternsArr = Array.isArray(json.patterns) ? json.patterns : (json && Array.isArray(json) ? json : [json]);
  const candidate = (patternsArr.find((p: any) => p.pattern_name || p.name || p.pattern_id) || patternsArr[0]) || {};

  const metadata = {
    pattern_id: candidate.pattern_id || candidate.id || `${classNumber}_${chapterSlug}_pattern_001`,
    chapter: chapterName,
    subject: candidate.subject || "Physics",
    class: classNumber === "11" ? "Class 11" : "Class 12",
    difficulty:
      candidate.difficulty === undefined || candidate.difficulty === null
        ? (candidate.average_difficulty !== undefined && typeof candidate.average_difficulty === 'number'
            ? (candidate.average_difficulty > 0.66 ? "High" : candidate.average_difficulty > 0.33 ? "Medium" : "Low")
            : "Medium")
        : (typeof candidate.difficulty === 'number'
            ? (candidate.difficulty > 0.66 ? "High" : candidate.difficulty > 0.33 ? "Medium" : "Low")
            : (typeof candidate.difficulty === 'string' ? (candidate.difficulty.toLowerCase() === 'hard' ? 'High' : candidate.difficulty.toLowerCase() === 'easy' ? 'Low' : 'Medium') : 'Medium')),
    risk_of_wrong_answer: (candidate.risk_level || candidate.risk_level || "medium").toString().charAt(0).toUpperCase() + (candidate.risk_level || "medium").toString().slice(1),
    expected_time_sec: candidate.expected_time_sec || 120,
    validation_status: (candidate.validation && candidate.validation.is_valid) ? "validated" : "pending",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const solving_technique = {
    core_method: {
      name: candidate.pattern_name || candidate.name || "Pattern Core Method",
      description: candidate.analysis_summary || candidate.description || candidate.solving_technique?.repeatable_trick || "No summary available"
    },
    steps: (candidate.solving_technique && candidate.solving_technique.steps)
      ? candidate.solving_technique.steps.map((s: any, idx: number) => ({
          step_number: s.step || s.step_number || idx + 1,
          title: s.title || `Step ${s.step || idx + 1}`,
          description: s.description || s.summary || "",
          substeps: s.substeps || [],
          warnings: s.warnings || []
        }))
      : [],
    common_approach: candidate.solving_technique?.common_approach || candidate.repeatable_trick_method || "",
    time_saving_tips: candidate.solving_technique?.time_saving_tips || []
  };

  const tricks = (candidate.tricks || []).map((t: any, idx: number) => ({
    trick_id: t.trick_id || `trick_${idx + 1}`,
    title: t.title || t.name || `Trick ${idx + 1}`,
    description: t.description || t.principle || "",
    when_to_use: t.when_to_use || t.application || "",
    example: t.example || t.example_question || "",
    time_saved_sec: t.time_saved_sec || t.time_saved || undefined
  }));

  const failure_cases = (candidate.failure_cases || []).map((f: any, idx: number) => ({
    case_id: f.case_id || `fail_${idx + 1}`,
    mistake_description: f.mistake_description || f.description || "",
    why_it_happens: f.why_it_happens || f.reason || "",
    how_to_avoid: f.how_to_avoid || f.correction || ""
  }));

  const variations = (candidate.variations || []).map((v: any, idx: number) => ({
    variation_id: v.variation_id || `var_${idx + 1}`,
    title: v.title || v.name || `Variation ${idx + 1}`,
    description: v.description || v.difference_from_main_pattern || "",
    difference_from_main_pattern: v.difference_from_main_pattern || "",
    additional_steps: v.additional_steps || [],
    example_question: v.example_question || v.example || ""
  }));

  const evidence_questions = (candidate.questions_analyzed || candidate.evidence_questions || []).map((q: any, idx: number) => ({
    question_id: q.question_id || `evid_${idx + 1}`,
    question_text: q.question_text || q || "",
    source: q.source || "",
    exam_type: q.exam_type || q.exam_type || "Practice",
    difficulty: q.difficulty || (q.average_difficulty ? (q.average_difficulty > 0.66 ? "Hard" : q.average_difficulty > 0.33 ? "Medium" : "Easy") : "Medium")
  }));

  const normalized: Pattern = {
    metadata,
    pattern_name: candidate.pattern_name || candidate.name || `Pattern for ${chapterName}`,
    pattern_summary: candidate.analysis_summary || candidate.pattern_description || candidate.description || "",
    solving_technique,
    tricks,
    failure_cases,
    variations,
    evidence_questions,
    tags: candidate.tags || [],
    related_patterns: []
  };

  return normalized;
}

export async function GET(
  request: NextRequest,
  context: { params: any }
) {
  // In Next.js app routes params may be a Promise — unwrap it
  const params = await context.params;
  const { class: classNumber, chapter: chapterId } = params as { class: string; chapter: string };

  try {
    const slug = chapterId;
    const filename = CHAPTER_MAP[slug];
    if (!filename) {
      return NextResponse.json({ error: "Pattern not found" }, { status: 404 });
    }

    // Look for json-api in a few likely locations: current working dir, parents, repo root
    const possibleRoots: string[] = [process.cwd()];

    // Walk up to find package.json or .git as repo root (limit to 6 levels)
    let cur = process.cwd();
    for (let i = 0; i < 6; i++) {
      const pkg = path.join(cur, "package.json");
      const git = path.join(cur, ".git");
      try {
        // fs.statSync is allowed in server runtime
        const s1 = await fs.stat(pkg).then(() => true).catch(() => false);
        const s2 = await fs.stat(git).then(() => true).catch(() => false);
        if (s1 || s2) {
          possibleRoots.push(cur);
          break;
        }
      } catch (e) {
        // ignore
      }
      cur = path.resolve(cur, "..");
      possibleRoots.push(cur);
    }

    let raw: string | null = null;
    let triedPaths: string[] = [];

    for (const root of possibleRoots) {
      const p = path.join(root, "json-api", filename);
      triedPaths.push(p);
      try {
        raw = await fs.readFile(p, "utf-8");
        break;
      } catch (e: any) {
        // continue trying
      }
    }

    if (!raw) {
      console.error("Tried json paths:", triedPaths);
      throw new Error(`Pattern JSON file not found: ${filename}`);
    }
    const parsed = JSON.parse(raw);

    const normalized = normalizeJsonToPattern(parsed, classNumber, slug);

    return NextResponse.json(normalized);
  } catch (err: any) {
    console.error("Error loading pattern JSON:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
