// Pattern Type Definitions for PatternPrep API

export interface PatternMetadata {
  pattern_id: string;
  chapter: string;
  subject: string;
  class: string;
  difficulty: "Low" | "Medium" | "High";
  risk_of_wrong_answer: "Low" | "Medium" | "High";
  expected_time_sec: number;
  validation_status: "validated" | "pending" | "draft";
  created_at: string;
  updated_at: string;
}

export interface CoreMethod {
  name: string;
  description: string;
  key_equations?: string[];
  diagrams?: string[];
}

export interface SolvingStep {
  step_number: number;
  title: string;
  description: string;
  substeps?: string[];
  warnings?: string[];
}

export interface SolvingTechnique {
  core_method: CoreMethod;
  steps: SolvingStep[];
  common_approach: string;
  time_saving_tips?: string[];
}

export interface Trick {
  trick_id: string;
  title: string;
  description: string;
  when_to_use: string;
  example?: string;
  time_saved_sec?: number;
}

export interface FailureCase {
  case_id: string;
  mistake_description: string;
  why_it_happens: string;
  how_to_avoid: string;
  example_question?: string;
}

export interface Variation {
  variation_id: string;
  title: string;
  description: string;
  difference_from_main_pattern: string;
  additional_steps?: string[];
  example_question?: string;
}

export interface EvidenceQuestion {
  question_id: string;
  question_text: string;
  source: string;
  year?: number;
  exam_type: "NEET" | "JEE Mains" | "JEE Advanced" | "State CET" | "NCERT" | "Practice";
  difficulty: "Easy" | "Medium" | "Hard";
  solution_approach?: string;
}

export interface Pattern {
  metadata: PatternMetadata;
  pattern_name: string;
  pattern_summary: string;
  solving_technique: SolvingTechnique;
  tricks: Trick[];
  failure_cases: FailureCase[];
  variations: Variation[];
  evidence_questions: EvidenceQuestion[];
  tags?: string[];
  related_patterns?: string[];
}

// API Response type
export interface PatternApiResponse {
  success: boolean;
  data: Pattern;
  message?: string;
}

// Loading State type
export interface PatternLoadingState {
  isLoading: boolean;
  progress: number;
  currentStep: string;
}
