interface DifficultyBadgeProps {
  difficulty: number;
}

export default function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return "bg-green-100 text-green-800 border-green-200";
    if (difficulty <= 6) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return "Easy";
    if (difficulty <= 6) return "Medium";
    return "Hard";
  };

  return (
    <span
      className={`text-xs font-bold px-3 py-1 rounded-full border ${getDifficultyColor(difficulty)}`}
    >
      {getDifficultyLabel(difficulty)} ({difficulty}/10)
    </span>
  );
}