export interface Question {
  id?: string;
  question_text: string;
  options: string[];
  difficulty: number;
  answer: string;
  solution: string;
  diagram_code?: string;
  diagram_image?: string;
  subject?: string;
  chapter?: string;
  topic?: string;
  subtopic?: string;
  embedding?: number[];
  created_at?: string;
}

export interface ApiQuestionResponse {
  results: Question[];
}

export interface SearchFilters {
  difficulty: string;
  subject: string;
  sortBy: string;
}

export interface Message {
  id: string;
  type: "user" | "question" | "feedback";
  content: Question | string;
  showSolution?: boolean;
  userAnswer?: string;
  isCorrect?: boolean;
  timeSpent?: number;
}