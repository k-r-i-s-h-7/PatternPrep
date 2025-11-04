import { BlockMath, InlineMath } from "react-katex";

interface LatexRendererProps {
  text: string;
}

export default function LatexRenderer({ text }: LatexRendererProps) {
  if (!text) return null;

  const blockParts = text.split(/(\$\$[^$]+\$\$)/g);

  return (
    <>
      {blockParts.map((block, i) => {
        if (block.startsWith("$$") && block.endsWith("$$")) {
          const math = block.slice(2, -2);
          return <BlockMath key={i} math={math} />;
        }

        const inlineParts = block.split(/(\$[^$]+\$)/g);
        return inlineParts.map((part, j) => {
          if (part.startsWith("$") && part.endsWith("$")) {
            const math = part.slice(1, -1);
            return <InlineMath key={`${i}-${j}`} math={math} />;
          }
          return <span key={`${i}-${j}`}>{part}</span>;
        });
      })}
    </>
  );
}