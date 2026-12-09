/**
 * Lightweight block parser for blog article content.
 *
 * Article bodies are stored as plain strings, one string per paragraph, and the
 * prerender script reads that array out of the source text. To add structure
 * without changing the stored shape, a few line markers are recognised:
 *
 *   "## heading"        -> h2
 *   "### heading"       -> h3
 *   "| a | b |" lines   -> table (first row is the header)
 *
 * Anything else, including a marker this parser does not know, is kept as
 * plain text. Unknown blocks must degrade to visible text, never disappear.
 */
export type BlogBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'table'; rows: string[][] };

function isTableRow(line: string): boolean {
  return line.trimStart().startsWith('|');
}

function tableCells(line: string): string[] {
  const trimmed = line.trim();
  const cells = trimmed.split('|').map((cell) => cell.trim());
  // A row written as "| a | b |" splits to ['', 'a', 'b', ''].
  if (cells.length && cells[0] === '') cells.shift();
  if (cells.length && cells[cells.length - 1] === '') cells.pop();
  return cells;
}

export function parseBlogBlocks(source: string): BlogBlock[] {
  const lines = source.split('\n');
  const blocks: BlogBlock[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length === 0) return;
    const text = paragraph.join('\n');
    if (text.trim() !== '') blocks.push({ kind: 'p', text });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      flush();
      blocks.push({ kind: 'h2', text: line.slice(3).trim() });
      continue;
    }

    if (line.startsWith('### ')) {
      flush();
      blocks.push({ kind: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (isTableRow(line)) {
      flush();
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        const cells = tableCells(lines[i]);
        if (cells.length > 0) rows.push(cells);
        i += 1;
      }
      i -= 1;
      if (rows.length > 0) blocks.push({ kind: 'table', rows });
      continue;
    }

    paragraph.push(line);
  }

  flush();
  return blocks;
}
