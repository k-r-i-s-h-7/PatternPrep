
export interface Question {
    id: string;
    question_text: string;
    options: string[];
    difficulty: number;
    answer: string;
    solution: string;
    diagram_code: string;
    diagram_image?: string;
}

export interface Message {
    id: string;
    type: "user" | "question" | "feedback" | "chat";
    content: Question | string;
    showSolution?: boolean;
    userAnswer?: string;
    isCorrect?: boolean;
    timeSpent?: number;
    isComplete?: boolean;
}
