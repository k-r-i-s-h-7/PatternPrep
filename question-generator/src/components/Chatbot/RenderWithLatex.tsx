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
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export function MarkdownLaTeX({ text }: { text: string }) {
  if (!text) return null;

  return (
    <div className="prose prose-indigo dark:prose-invert max-w-none leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          p: ({ children }) => <p className="mb-3">{children}</p>,
          code: ({ className, children }) => {
            const isInline = !className;
            return isInline ? (
              <code className="px-1 py-0.5 bg-gray-200 rounded text-sm">
                {children}
              </code>
            ) : (
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-sm overflow-x-auto border border-gray-700">
                <code>{children}</code>
              </pre>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
