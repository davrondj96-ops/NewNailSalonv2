import React from 'react';

interface FormattedTextProps {
  content: string;
  className?: string;
}

/**
 * Parses plain text content with line breaks into semantic paragraphs and list items.
 * Empty lines define paragraph breaks.
 * Lines starting with «•», «-», «*» or «1.» / «1)» are rendered as bulleted or numbered items.
 * Absolutely NO dangerouslySetInnerHTML — pure React elements.
 */
export const FormattedText: React.FC<FormattedTextProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Split into paragraph blocks separated by one or more blank lines
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const isListItem = (line: string) => /^([•\-*]|\d+[\.)])\s+/.test(line);

  return (
    <div className={`space-y-4 text-sm sm:text-base text-[var(--text)] leading-relaxed font-normal ${className}`}>
      {blocks.map((block, bIdx) => {
        const rawLines = block.split('\n').map((l) => l.trim()).filter(Boolean);

        // Check if every line in the block is a list item
        const allListItems = rawLines.length > 0 && rawLines.every(isListItem);

        if (allListItems) {
          return (
            <ul key={bIdx} className="space-y-2 pl-2">
              {rawLines.map((line, lIdx) => {
                const bulletMatch = line.match(/^(\d+[\.)]|[•\-*])\s+/);
                const prefix = bulletMatch ? bulletMatch[1] : '•';
                const cleanText = line.replace(/^([•\-*]|\d+[\.)])\s+/, '');
                const isNumeric = /^\d+[\.)]/.test(prefix);

                return (
                  <li key={lIdx} className="flex items-start gap-3">
                    {isNumeric ? (
                      <span className="font-mono text-xs font-semibold text-[var(--accent)] mt-0.5 shrink-0 min-w-5">
                        {prefix}
                      </span>
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0 shadow-[0_0_8px_var(--glow)]" />
                    )}
                    <span>{cleanText}</span>
                  </li>
                );
              })}
            </ul>
          );
        }

        // If block has mixed lines
        const anyListItem = rawLines.some(isListItem);
        if (anyListItem) {
          return (
            <div key={bIdx} className="space-y-2">
              {rawLines.map((line, lIdx) => {
                if (isListItem(line)) {
                  const bulletMatch = line.match(/^(\d+[\.)]|[•\-*])\s+/);
                  const prefix = bulletMatch ? bulletMatch[1] : '•';
                  const cleanText = line.replace(/^([•\-*]|\d+[\.)])\s+/, '');
                  const isNumeric = /^\d+[\.)]/.test(prefix);

                  return (
                    <div key={lIdx} className="flex items-start gap-3 pl-2">
                      {isNumeric ? (
                        <span className="font-mono text-xs font-semibold text-[var(--accent)] mt-0.5 shrink-0 min-w-5">
                          {prefix}
                        </span>
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-2 shrink-0 shadow-[0_0_8px_var(--glow)]" />
                      )}
                      <span>{cleanText}</span>
                    </div>
                  );
                }
                return (
                  <p key={lIdx}>
                    {line}
                  </p>
                );
              })}
            </div>
          );
        }

        // Standard paragraph
        return (
          <p key={bIdx}>
            {block.split('\n').map((line, lIdx, arr) => (
              <React.Fragment key={lIdx}>
                {line}
                {lIdx < arr.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
};
