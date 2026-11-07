/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Copy, Check, Table as TableIcon } from 'lucide-react';

interface Props {
  content: string;
}

export const AiMarkdownRenderer: React.FC<Props> = ({ content }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Helper to parse simple markdown blocks
  const parseBlocks = (text: string) => {
    const lines = text.split('\n');
    const blocks: React.ReactNode[] = [];
    let currentTableLines: string[] = [];
    let inCodeBlock = false;
    let codeContent = '';
    let codeLanguage = '';

    const flushTable = () => {
      if (currentTableLines.length > 0) {
        blocks.push(renderTable(currentTableLines, blocks.length));
        currentTableLines = [];
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code blocks
      if (line.trim().startsWith('```')) {
        flushTable();
        if (inCodeBlock) {
          // end of code block
          const codeToRender = codeContent;
          blocks.push(
            <div key={`code_${i}`} className="my-3 rounded-xl overflow-hidden border border-[#24382D] bg-[#070D0A]">
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#121E18] border-b border-[#24382D] text-[11px] font-mono text-emerald-400">
                <span>{codeLanguage || 'FINARCH CODE / DATA'}</span>
                <button
                  onClick={() => handleCopy(codeToRender)}
                  className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {copiedCode === codeToRender ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode === codeToRender ? 'تم النسخ' : 'نسخ'}</span>
                </button>
              </div>
              <pre className="p-3.5 text-xs font-mono text-emerald-200 overflow-x-auto whitespace-pre">
                {codeToRender}
              </pre>
            </div>
          );
          inCodeBlock = false;
          codeContent = '';
          codeLanguage = '';
        } else {
          inCodeBlock = true;
          codeLanguage = line.trim().slice(3).trim();
        }
        continue;
      }

      if (inCodeBlock) {
        codeContent += (codeContent ? '\n' : '') + line;
        continue;
      }

      // Tables Detection (lines containing '|')
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        currentTableLines.push(line);
        continue;
      } else {
        flushTable();
      }

      // Headings
      if (line.startsWith('### ')) {
        blocks.push(
          <h3 key={`h3_${i}`} className="text-sm sm:text-base font-black text-white mt-4 mb-2 flex items-center gap-2 border-b border-[#24382D] pb-1.5 text-emerald-400">
            {formatInline(line.replace('### ', ''))}
          </h3>
        );
        continue;
      }
      if (line.startsWith('#### ')) {
        blocks.push(
          <h4 key={`h4_${i}`} className="text-xs sm:text-sm font-bold text-amber-300 mt-3 mb-1.5">
            {formatInline(line.replace('#### ', ''))}
          </h4>
        );
        continue;
      }

      // Horizontal dividers
      if (line.trim() === '---' || line.trim() === '***') {
        blocks.push(<hr key={`hr_${i}`} className="my-3 border-[#24382D]" />);
        continue;
      }

      // Blockquotes
      if (line.startsWith('> ')) {
        blocks.push(
          <blockquote key={`quote_${i}`} className="my-2 p-2.5 ps-3.5 rounded-r-xl border-r-4 border-amber-400 bg-amber-500/10 text-amber-200 text-xs italic">
            {formatInline(line.replace('> ', ''))}
          </blockquote>
        );
        continue;
      }

      // Bullet points
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const itemText = line.trim().substring(2);
        blocks.push(
          <div key={`li_${i}`} className="flex items-start gap-2 my-1 text-xs text-slate-200 ps-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
            <div className="flex-1 leading-relaxed">{formatInline(itemText)}</div>
          </div>
        );
        continue;
      }

      // Numbered items
      const numMatch = line.trim().match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        blocks.push(
          <div key={`num_${i}`} className="flex items-start gap-2 my-1 text-xs text-slate-200 ps-1">
            <span className="font-mono text-emerald-400 font-bold shrink-0">{numMatch[1]}.</span>
            <div className="flex-1 leading-relaxed">{formatInline(numMatch[2])}</div>
          </div>
        );
        continue;
      }

      // Empty line
      if (!line.trim()) {
        blocks.push(<div key={`sp_${i}`} className="h-1.5" />);
        continue;
      }

      // Regular Paragraph
      blocks.push(
        <p key={`p_${i}`} className="text-xs sm:text-sm text-slate-200 leading-relaxed my-1">
          {formatInline(line)}
        </p>
      );
    }

    flushTable();
    return blocks;
  };

  // Helper to format inline elements: **bold**, `code`, etc.
  const formatInline = (text: string) => {
    // Split by ** for bold and ` for inline code
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-black text-white px-0.5">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={idx} className="font-mono px-1.5 py-0.5 rounded bg-black/40 text-emerald-300 border border-emerald-500/30 text-[11px] mx-0.5">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  // Render responsive financial tables
  const renderTable = (lines: string[], keyIdx: number) => {
    if (lines.length < 2) return null;

    const parseRow = (line: string) => 
      line
        .split('|')
        .slice(1, -1)
        .map(cell => cell.trim());

    const header = parseRow(lines[0]);
    // row 1 is delimiter (| :--- | :--- |)
    const dataRows = lines.slice(2).map(parseRow);

    return (
      <div key={`table_${keyIdx}`} className="my-4 rounded-2xl overflow-hidden border border-[#24382D] bg-[#0B1410] shadow-xl">
        <div className="px-3.5 py-2 bg-[#121E18] border-b border-[#24382D] flex items-center gap-2 text-xs font-bold text-amber-300">
          <TableIcon className="w-3.5 h-3.5 text-amber-400" />
          <span>جدول البيانات المالية المعتمدة</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs border-collapse">
            <thead>
              <tr className="bg-[#15231C] border-b border-[#24382D]">
                {header.map((col, idx) => (
                  <th key={idx} className="px-3.5 py-2.5 font-black text-emerald-400 text-start whitespace-nowrap">
                    {formatInline(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D3025]">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5 text-slate-200 text-start font-normal whitespace-nowrap">
                      {formatInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return <div className="space-y-1">{parseBlocks(content)}</div>;
};
