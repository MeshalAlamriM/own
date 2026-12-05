export default function BlogArticleContent({ content }: { content: string }) {
  const paragraphs = content.trim().split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="space-y-5 text-[16px] leading-[2.1] text-ink-700 sm:text-[17px]">
      {paragraphs.map((paragraph, index) => {
        const lines = paragraph.split('\n').map((line) => line.trim()).filter(Boolean);
        if (lines.length === 1 && lines[0].startsWith('## ')) {
          return (
            <h2 key={index} className="pt-3 text-xl font-black leading-relaxed text-ink-950 sm:text-2xl">
              {lines[0].slice(3)}
            </h2>
          );
        }
        if (lines.length && lines.every((line) => line.startsWith('- '))) {
          return (
            <ul key={index} className="list-disc space-y-2 pe-6 marker:text-saffron-600">
              {lines.map((line, lineIndex) => <li key={lineIndex}>{line.slice(2)}</li>)}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        );
      })}
    </div>
  );
}
