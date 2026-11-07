/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  Heading1, 
  Heading2, 
  List, 
  ListOrdered, 
  AlignRight, 
  AlignCenter, 
  AlignLeft, 
  Table as TableIcon, 
  FileText, 
  Save, 
  Undo, 
  Redo,
  Sparkles,
  Download,
  Printer
} from 'lucide-react';

interface DocxEditorViewerProps {
  initialContent?: string;
  isEditMode: boolean;
  theme?: 'dark' | 'light';
  titleAr: string;
  referenceNumber: string;
  archivalCode: string;
  onContentChange?: (newContent: string) => void;
}

export const DocxEditorViewer: React.FC<DocxEditorViewerProps> = ({
  initialContent,
  isEditMode,
  theme = 'dark',
  titleAr,
  referenceNumber,
  archivalCode,
  onContentChange,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [content, setContent] = useState<string>(
    initialContent || `
<h2>${titleAr}</h2>
<p><strong>الرقم المرجعي:</strong> ${referenceNumber} &nbsp;&bull;&nbsp; <strong>الرمز الأرشيفي:</strong> ${archivalCode}</p>
<hr />
<h3>تمهيد تعاقدي وإجرائي:</h3>
<p>بناءً على الصلاحيات الممنوحة من مجلس إدارة شركة أفق للاستثمار والتنمية، ووفقاً للوائح والقوانين المعمول بها في جمهورية مصر العربية، تم تحرير هذا المستند المعتمد لحفظ كافة الحقوق والالتزامات التعاقدية والمالية.</p>

<h3>البنود والشروط الأساسية:</h3>
<ul>
  <li><strong>البند الأول:</strong> يلتزم الطرفان التزاماً تاماً بكافة المعايير الفنية والمالية المعتمدة في الخطة التنفيذية.</li>
  <li><strong>البند الثاني:</strong> تخضع كافة التدفقات المالية للمراجعة والتدقيق المحاسبي الدوري واعتماد الإدارة المالية المختصة.</li>
  <li><strong>البند الثالث:</strong> لا يجوز التنازل عن أي من الحقوق التعاقدية للغير إلا بموافقة كتابية صريحة وموثقة.</li>
</ul>

<h3>جدول البيانات والالتزامات:</h3>
<table border="1" style="width:100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 10px;">
  <thead>
    <tr style="background-color: #176B45; color: white;">
      <th style="padding: 8px;">م</th>
      <th style="padding: 8px;">البيان التفصيلي</th>
      <th style="padding: 8px;">الجهة المسؤولة</th>
      <th style="padding: 8px;">الحالة التنفيذية</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 6px; text-align: center;">1</td>
      <td style="padding: 6px;">مراجعة الصياغة القانونية والتوثيق الأرشيفي</td>
      <td style="padding: 6px;">الإدارة القانونية</td>
      <td style="padding: 6px; text-align: center;">معتمد ومطابق ✓</td>
    </tr>
    <tr>
      <td style="padding: 6px; text-align: center;">2</td>
      <td style="padding: 6px;">التدقيق المالي والمطابقة الحسابية المعتمدة</td>
      <td style="padding: 6px;">الإدارة المالية والمحاسبية</td>
      <td style="padding: 6px; text-align: center;">ساري وقيد الصرف ✓</td>
    </tr>
  </tbody>
</table>

<p><strong>التوقيع والاعتماد الرقمي:</strong> حرر هذا المستند وتم تشفيره وفق منظومة الأرشيف المالي والقانوني السيادية (FINARCH) لشركة أفق للاستثمار والتنمية.</p>
`
  );

  const executeCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (editorRef.current && onContentChange) {
      onContentChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      setContent(html);
      if (onContentChange) {
        onContentChange(html);
      }
    }
  };

  const handleInsertTable = () => {
    const tableHtml = `
      <table border="1" style="width:100%; border-collapse: collapse; margin: 10px 0;">
        <thead>
          <tr style="background-color: #176B45; color: white;">
            <th style="padding: 6px;">العمود الأول</th>
            <th style="padding: 6px;">العمود الثاني</th>
            <th style="padding: 6px;">العمود الثالث</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 6px;">بيان 1</td>
            <td style="padding: 6px;">بيان 2</td>
            <td style="padding: 6px;">بيان 3</td>
          </tr>
        </tbody>
      </table>
    `;
    executeCommand('insertHTML', tableHtml);
  };

  return (
    <div className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
      theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
    }`}>
      {/* DOCX Editor Toolbar (Active when isEditMode is true) */}
      {isEditMode ? (
        <div className={`flex flex-wrap items-center gap-1 p-2 border-b z-10 ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}>
          <div className="flex items-center gap-1 border-e pe-2 me-1 border-slate-300 dark:border-slate-700">
            <span className="text-[11px] font-bold text-[#176B45] dark:text-[#25A66A] flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              <span>محرر مستندات DOCX</span>
            </span>
          </div>

          <button
            onClick={() => executeCommand('bold')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="عريض (Bold)"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('italic')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="مائل (Italic)"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('underline')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="تسطير (Underline)"
          >
            <Underline className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={() => executeCommand('formatBlock', 'h2')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="عنوان رئيسي (H1)"
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('formatBlock', 'h3')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="عنوان فرعي (H2)"
          >
            <Heading2 className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={() => executeCommand('insertUnorderedList')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="قائمة نقطية"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('insertOrderedList')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="قائمة رقمية"
          >
            <ListOrdered className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={() => executeCommand('justifyRight')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="محاذاة لليمين"
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('justifyCenter')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="توسيط"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            onClick={() => executeCommand('justifyLeft')}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer"
            title="محاذاة لليسار"
          >
            <AlignLeft className="w-4 h-4" />
          </button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1"></div>

          <button
            onClick={handleInsertTable}
            className="p-1.5 rounded hover:bg-[#176B45]/20 cursor-pointer flex items-center gap-1 text-xs"
            title="إدراج جدول بيانات"
          >
            <TableIcon className="w-4 h-4" />
            <span className="hidden sm:inline">إدراج جدول</span>
          </button>
        </div>
      ) : (
        <div className={`flex items-center justify-between px-4 py-2 border-b text-xs ${
          theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
        }`}>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30">
              DOCX DOCUMENT
            </span>
            <span className="font-bold text-[#29352E] dark:text-white truncate">
              {titleAr}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg border border-transparent hover:border-[#176B45] cursor-pointer"
              title="طباعة"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Document Body (Page Style) */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex justify-center">
        <div className={`w-full max-w-4xl p-8 sm:p-12 rounded-xl shadow-xl min-h-[700px] border transition-all ${
          theme === 'dark'
            ? 'bg-[#0D1511] border-[#24382D] text-slate-100'
            : 'bg-white border-[#DCE3DC] text-[#29352E]'
        }`}>
          <div
            ref={editorRef}
            contentEditable={isEditMode}
            onInput={handleInput}
            dangerouslySetInnerHTML={{ __html: content }}
            className={`outline-none leading-relaxed prose prose-sm max-w-none ${
              isEditMode ? 'ring-1 ring-[#176B45]/40 p-2 rounded-lg' : ''
            }`}
            style={{ direction: 'rtl' }}
          />
        </div>
      </div>

      {/* Status Bar */}
      <div className={`px-4 py-2 border-t flex items-center justify-between text-[11px] font-mono ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D] text-[#626D65]' : 'bg-[#F6F8F5] border-[#DCE3DC] text-[#626D65]'
      }`}>
        <span>المحرر: Microsoft Word (DOCX Engine) • تنسيق معتمد</span>
        <span>{isEditMode ? 'وضع التحرير نشط (انقر لتعديل النصوص والجداول)' : 'وضع القراءة والعرض المعتمد'}</span>
      </div>
    </div>
  );
};
