import React from 'react';

function renderInlineEmphasis(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^\s*\n](?:[^*\n]*[^\s*\n])?\*)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function isPipeTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.includes('|', 1);
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parsePipeCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

type BlockNode =
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

function parseBlocks(content: string): BlockNode[] {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Markdown pipe table block
    if (isPipeTableLine(line) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = parsePipeCells(line);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && isPipeTableLine(lines[i])) {
        const row = parsePipeCells(lines[i]);
        // Pad or normalize length to match headers
        const normalized = headers.map((_, colIdx) => row[colIdx] ?? '');
        rows.push(normalized);
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Bullet list block (- or •)
    if (/^\s*[-•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-•]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Paragraph block until blank line, pipe table, or bullet list
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !(isPipeTableLine(lines[i]) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) &&
      !/^\s*[-•]\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join('\n') });
    }
  }

  return blocks;
}

export function RichTextBlock({
  content,
  className = 'text-sm sm:text-base text-slate-700 leading-relaxed',
}: {
  content: string;
  className?: string;
}) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-3.5">
      {blocks.map((block, bIdx) => {
        if (block.type === 'table') {
          return (
            <div key={bIdx} className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 shadow-xs">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
                  <tr>
                    {block.headers.map((header, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                        {renderInlineEmphasis(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/70">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2 text-slate-700 tabular-nums align-top">
                          {renderInlineEmphasis(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={bIdx} className={`list-disc pl-5 space-y-1.5 ${className}`}>
              {block.items.map((item, idx) => (
                <li key={idx}>{renderInlineEmphasis(item)}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={bIdx} className={`whitespace-pre-line ${className}`}>
            {renderInlineEmphasis(block.text)}
          </p>
        );
      })}
    </div>
  );
}
