/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import DOMPurify from 'dompurify';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { ParsedSheet, SupportedFileType } from '../types';

export const MAX_UPLOAD_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

export interface FileValidationResult {
  valid: boolean;
  fileType?: SupportedFileType;
  mimeType?: string;
  errorAr?: string;
  errorEn?: string;
}

const MIME_BY_EXT: Record<string, { fileType: SupportedFileType; mimeType: string }> = {
  pdf: { fileType: 'pdf', mimeType: 'application/pdf' },
  docx: {
    fileType: 'docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  xlsx: {
    fileType: 'xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  jpg: { fileType: 'image', mimeType: 'image/jpeg' },
  jpeg: { fileType: 'image', mimeType: 'image/jpeg' },
  png: { fileType: 'image', mimeType: 'image/png' },
};

const VALID_MIME_MAP: Record<string, SupportedFileType> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'image/jpeg': 'image',
  'image/png': 'image',
};

export function validateUploadFile(file: File): FileValidationResult {
  if (!file) {
    return {
      valid: false,
      errorAr: 'لم يتم اختيار أي ملف.',
      errorEn: 'No file selected.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      errorAr: 'الملف المختار فارغ (0 بايت). يرجى اختيار ملف صالح.',
      errorEn: 'The selected file is empty (0 bytes). Please choose a valid file.',
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      errorAr: `حجم الملف (${formatFileSize(file.size)}) يتجاوز الحد الأقصى المسموح به وهو 50 ميجابايت.`,
      errorEn: `File size (${formatFileSize(file.size)}) exceeds the 50 MB maximum limit.`,
    };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const extMatch = MIME_BY_EXT[ext];
  const mimeMatch = VALID_MIME_MAP[file.type];

  if (!extMatch && !mimeMatch) {
    return {
      valid: false,
      errorAr: `صيغة الملف غير مدعومة (${ext || file.type || 'unknown'}). الصيغ المدعومة فقط: PDF, DOCX, XLSX, JPG, PNG.`,
      errorEn: `Unsupported file format (${ext || file.type || 'unknown'}). Allowed types: PDF, DOCX, XLSX, JPG, PNG.`,
    };
  }

  const resolvedType = mimeMatch || extMatch.fileType;
  const resolvedMime = VALID_MIME_MAP[file.type] ? file.type : extMatch.mimeType;

  return {
    valid: true,
    fileType: resolvedType,
    mimeType: resolvedMime,
  };
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function computeFileSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file bytes'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.readAsDataURL(file);
  });
}

export async function extractDocxContent(file: File): Promise<{
  plainText: string;
  sanitizedHtml: string;
}> {
  const arrayBuffer = await file.arrayBuffer();
  const [textRes, htmlRes] = await Promise.all([
    mammoth.extractRawText({ arrayBuffer }),
    mammoth.convertToHtml({ arrayBuffer }),
  ]);

  const sanitizedHtml = DOMPurify.sanitize(htmlRes.value || '', {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h1', 'h2', 'h3', 'h4',
      'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote',
    ],
    ALLOWED_ATTR: [],
  });

  return {
    plainText: (textRes.value || '').trim(),
    sanitizedHtml: sanitizedHtml.slice(0, 350000),
  };
}

export async function extractXlsxContent(file: File): Promise<{
  plainText: string;
  sheets: ParsedSheet[];
}> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const sheets: ParsedSheet[] = [];
  const textChunks: string[] = [];

  for (const sheetName of workbook.SheetNames.slice(0, 10)) {
    const ws = workbook.Sheets[sheetName];
    if (!ws) continue;
    const rawRows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, defval: '' });
    const rows = rawRows
      .slice(0, 200)
      .map((row) =>
        Array.isArray(row)
          ? row.slice(0, 25).map((cell) => (cell === null || cell === undefined ? '' : String(cell)))
          : []
      );
    sheets.push({ name: sheetName, rows });
    textChunks.push(
      `[Sheet: ${sheetName}]\n` +
        rows
          .filter((r) => r.some((c) => c.trim().length > 0))
          .slice(0, 80)
          .map((r) => r.join(' | '))
          .join('\n')
    );
  }

  return {
    plainText: textChunks.join('\n\n').trim(),
    sheets,
  };
}
