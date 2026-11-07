/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Table, 
  Plus, 
  Trash2, 
  Calculator, 
  FileSpreadsheet, 
  Download, 
  Printer, 
  Save, 
  Check, 
  RefreshCw 
} from 'lucide-react';

interface XlsxEditorViewerProps {
  initialData?: any;
  isEditMode: boolean;
  theme?: 'dark' | 'light';
  titleAr: string;
  referenceNumber: string;
  archivalCode: string;
  onDataChange?: (newData: any) => void;
}

export const XlsxEditorViewer: React.FC<XlsxEditorViewerProps> = ({
  initialData,
  isEditMode,
  theme = 'dark',
  titleAr,
  referenceNumber,
  archivalCode,
  onDataChange,
}) => {
  const [activeSheet, setActiveSheet] = useState<number>(0);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>({ row: 0, col: 1 });
  const [formulaValue, setFormulaValue] = useState<string>('6,500,000');

  // Multi-sheet data
  const [sheets, setSheets] = useState([
    {
      name: 'الميزانية التقديرية 2025',
      columns: ['A - م', 'B - البيان المحاسبي', 'C - القيمة المعتمدة (ج.م)', 'D - نسبة الإنجاز', 'E - مركز التكلفة'],
      rows: [
        ['1', 'إجمالي الإيرادات الاستثمارية', '32,000,000', '100%', 'قطاع المشروعات'],
        ['2', 'المصروفات التشغيلية والمشروعات', '14,000,000', '43.7%', 'إدارة المشروعات'],
        ['3', 'المصروفات الإدارية والعمومية', '6,200,000', '19.3%', 'الإدارة العامة'],
        ['4', 'مصروفات الصيانة والتجهيزات', '2,800,000', '8.7%', 'إدارة الأصول'],
        ['5', 'إجمالي المصروفات (المباشرة وغير المباشرة)', '23,000,000', '71.8%', 'الإدارة المالية'],
        ['6', 'صافي الأرباح المحققة بعد الضريبة', '9,000,000', '28.1%', 'الأرباح المحتجزة'],
      ],
    },
    {
      name: 'كشف التدفقات النقدية (Q1-Q4)',
      columns: ['A - الربع المالي', 'B - التدفق الداخلي', 'C - التدفق الخارجي', 'D - صافي السيولة', 'E - الرصيد البنكي'],
      rows: [
        ['الربع الأول Q1', '6,500,000', '4,200,000', '2,300,000', '18,500,000'],
        ['الربع الثاني Q2', '7,500,000', '4,800,000', '2,700,000', '21,200,000'],
        ['الربع الثالث Q3', '8,200,000', '5,600,000', '2,600,000', '23,800,000'],
        ['الربع الرابع Q4', '9,800,000', '8,400,000', '1,400,000', '25,200,000'],
      ],
    },
    {
      name: 'سجل الفواتير والمستخلصات',
      columns: ['A - رقم المستخلص', 'B - الجهة / المقاول', 'C - القيمة الإجمالية', 'D - تاريخ الاستحقاق', 'E - حالة السداد'],
      rows: [
        ['INV-2025-001', 'شركة المستقبل للتوريدات الصناعية', '1,050,000', '2025-03-20', 'مسدد بالكامل ✓'],
        ['INV-2025-002', 'شركة الريادة لإدارة المشروعات', '416,666', '2025-06-30', 'مسدد بالكامل ✓'],
        ['INV-2025-003', 'شركة التمويل المتقدم للاستثمار', '666,666', '2025-09-15', 'معتمد وقيد الصرف'],
      ],
    },
  ]);

  const currentSheet = sheets[activeSheet];

  const handleCellClick = (rIdx: number, cIdx: number) => {
    setSelectedCell({ row: rIdx, col: cIdx });
    setFormulaValue(currentSheet.rows[rIdx][cIdx]);
  };

  const handleCellChange = (rIdx: number, cIdx: number, value: string) => {
    const updatedSheets = [...sheets];
    updatedSheets[activeSheet].rows[rIdx][cIdx] = value;
    setSheets(updatedSheets);
    setFormulaValue(value);
    if (onDataChange) onDataChange(updatedSheets);
  };

  const handleFormulaChange = (val: string) => {
    setFormulaValue(val);
    const updatedSheets = [...sheets];
    updatedSheets[activeSheet].rows[selectedCell.row][selectedCell.col] = val;
    setSheets(updatedSheets);
    if (onDataChange) onDataChange(updatedSheets);
  };

  const addRow = () => {
    const updatedSheets = [...sheets];
    const newRow = new Array(currentSheet.columns.length).fill('');
    newRow[0] = String(currentSheet.rows.length + 1);
    updatedSheets[activeSheet].rows.push(newRow);
    setSheets(updatedSheets);
    if (onDataChange) onDataChange(updatedSheets);
  };

  const colLetter = String.fromCharCode(65 + selectedCell.col);
  const cellCoord = `${colLetter}${selectedCell.row + 1}`;

  return (
    <div className={`flex flex-col h-full rounded-2xl border overflow-hidden ${
      theme === 'dark' ? 'bg-[#0A120E] border-[#24382D] text-[#A6B7AC]' : 'bg-[#F0F3F0] border-[#DCE3DC] text-[#29352E]'
    }`}>
      {/* Top Controls & Formula Bar */}
      <div className={`p-2.5 border-b space-y-2 ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-white border-[#DCE3DC]'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#176B45]/20 text-[#176B45] dark:text-[#7de3c6] border border-[#176B45]/30 flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>MICROSOFT EXCEL (XLSX)</span>
            </span>
            <span className="text-xs font-bold text-[#29352E] dark:text-white">
              {titleAr} ({referenceNumber})
            </span>
          </div>

          {isEditMode && (
            <div className="flex items-center gap-2">
              <button
                onClick={addRow}
                className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-[#176B45] text-white hover:bg-[#34835E] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة صف جديد</span>
              </button>
            </div>
          )}
        </div>

        {/* Formula Bar */}
        <div className="flex items-center gap-2">
          <div className={`px-2.5 py-1 rounded border text-xs font-mono font-bold w-16 text-center ${
            theme === 'dark' ? 'bg-[#132019] border-[#24382D] text-[#D4AF37]' : 'bg-slate-100 border-[#DCE3DC] text-[#B18A35]'
          }`}>
            {cellCoord}
          </div>
          <div className="text-slate-400 font-mono text-xs">fx</div>
          <input
            type="text"
            value={formulaValue}
            disabled={!isEditMode}
            onChange={(e) => handleFormulaChange(e.target.value)}
            placeholder="شريط الصيغ والقيم (Formula Bar)..."
            className={`flex-1 px-3 py-1 rounded text-xs font-mono border outline-none ${
              theme === 'dark'
                ? 'bg-[#132019] border-[#24382D] focus:border-[#176B45] text-white'
                : 'bg-slate-50 border-[#DCE3DC] focus:border-[#176B45] text-[#29352E]'
            }`}
          />
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-auto p-4">
        <div className={`border rounded-xl overflow-hidden shadow-md ${
          theme === 'dark' ? 'border-[#24382D] bg-[#0A120E]' : 'border-[#DCE3DC] bg-white'
        }`}>
          <table className="w-full text-xs text-start border-collapse">
            <thead>
              <tr className={theme === 'dark' ? 'bg-[#132019] text-[#7de3c6]' : 'bg-[#E5EEE7] text-[#176B45]'}>
                {currentSheet.columns.map((col, idx) => (
                  <th key={idx} className="p-2.5 border border-[#24382D]/40 font-bold text-center">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentSheet.rows.map((row, rIdx) => (
                <tr 
                  key={rIdx}
                  className={`transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-[#132019]/60' 
                      : 'hover:bg-slate-50'
                  }`}
                >
                  {row.map((cell, cIdx) => {
                    const isSelected = selectedCell.row === rIdx && selectedCell.col === cIdx;
                    return (
                      <td
                        key={cIdx}
                        onClick={() => handleCellClick(rIdx, cIdx)}
                        className={`p-2 border border-[#24382D]/30 transition-all font-medium ${
                          isSelected ? 'ring-2 ring-[#176B45] z-10' : ''
                        } ${cIdx === 0 ? 'text-center font-mono w-14' : ''}`}
                      >
                        {isEditMode ? (
                          <input
                            type="text"
                            value={cell}
                            onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                            className={`w-full bg-transparent outline-none font-medium ${
                              cIdx >= 2 && cIdx <= 3 ? 'text-end font-mono' : ''
                            }`}
                          />
                        ) : (
                          <span className={`block truncate ${cIdx >= 2 && cIdx <= 3 ? 'text-end font-mono font-bold' : ''}`}>
                            {cell}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sheet Tabs Bar */}
      <div className={`flex items-center gap-1 px-4 py-2 border-t overflow-x-auto text-xs ${
        theme === 'dark' ? 'bg-[#0E1713] border-[#24382D]' : 'bg-[#F6F8F5] border-[#DCE3DC]'
      }`}>
        <span className="text-[11px] font-bold text-[#626D65] shrink-0 me-2">أوراق العمل:</span>
        {sheets.map((s, idx) => (
          <button
            key={idx}
            onClick={() => setActiveSheet(idx)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 border cursor-pointer ${
              activeSheet === idx
                ? 'bg-[#176B45] text-white border-[#176B45] shadow-xs'
                : theme === 'dark'
                  ? 'bg-[#132019] text-[#A6B7AC] hover:bg-[#17231C] border-[#24382D]'
                  : 'bg-white text-[#29352E] hover:bg-[#E5EEE7] border-[#DCE3DC]'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
};
