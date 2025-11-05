// src/components/renderWithLatex.tsx
import React from "react";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";

export const renderWithLatex = (text: any) => {
  if (typeof text !== "string") {
    if (text === null || text === undefined) return null;
    text = String(text);
  }

  if (!text.trim()) return null;

  const blockParts = text.split(/(\$\$[^$]+\$\$)/g);

  return blockParts.map((block: string, i: number) => {
    if (block.startsWith("$$") && block.endsWith("$$")) {
      const math = block.slice(2, -2);
      return <BlockMath key={i} math={math} />;
    }

    const inlineParts = block.split(/(\$[^$]+\$)/g);
    return inlineParts.map((part: string, j: number) => {
      if (part.startsWith("$") && part.endsWith("$")) {
        const math = part.slice(1, -1);
        return <InlineMath key={`${i}-${j}`} math={math} />;
      }
      return <span key={`${i}-${j}`}>{part}</span>;
    });
  });
};
