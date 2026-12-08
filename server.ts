/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, FunctionDeclaration, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

const MODEL_NAME = 'gemini-4-hydrogen';

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Status endpoint to inspect real Gemini configuration
app.get('/api/gemini/status', (_req: Request, res: Response) => {
  res.json({
    connected: !!aiClient,
    model: MODEL_NAME,
    hasApiKey: !!process.env.GEMINI_API_KEY,
    system: 'FINARCH Enterprise AI Engine',
  });
});

// =============================================================================
// REAL BILINGUAL OCR & STRUCTURED METADATA EXTRACTION (/api/ocr/extract)
// =============================================================================
const ALLOWED_OCR_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

app.post('/api/ocr/extract', async (req: Request, res: Response) => {
  if (!aiClient) {
    return res.status(503).json({
      success: false,
      error: 'GEMINI_API_KEY is not configured on the server. Add your key in Settings > Secrets or enter metadata manually.',
    });
  }

  try {
    const {
      fileName,
      mimeType,
      category,
      fileBase64,
      extractedText,
    } = req.body || {};

    if (!fileName || typeof fileName !== 'string') {
      return res.status(400).json({ success: false, error: 'fileName is required' });
    }
    if (!mimeType || typeof mimeType !== 'string' || !ALLOWED_OCR_MIMES.has(mimeType)) {
      return res.status(400).json({ success: false, error: 'Unsupported MIME type for OCR' });
    }

    const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];

    if (mimeType === 'application/pdf' || mimeType === 'image/jpeg' || mimeType === 'image/png') {
      if (!fileBase64 || typeof fileBase64 !== 'string') {
        return res.status(400).json({ success: false, error: 'Base64 document content is required for PDF/Image OCR' });
      }
      parts.push({
        inlineData: {
          mimeType,
          data: fileBase64,
        },
      });
    }

    const textPayload = typeof extractedText === 'string' ? extractedText.trim() : '';
    if (
      (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') &&
      !textPayload
    ) {
      return res.status(400).json({
        success: false,
        error: 'Extracted document text is empty for Office file',
      });
    }

    const extractionPrompt = `You are a bilingual Arabic & English financial/legal OCR engine for FINARCH.
File name: ${fileName}
Selected archive category: ${category || 'unknown'}
${textPayload ? `\nDocument text extracted from Office file:\n"""\n${textPayload.slice(0, 60000)}\n"""` : ''}

STRICT EXTRACTION RULES:
1. Extract ONLY facts, numbers, dates, entity names, and text that actually appear inside the provided document.
2. NEVER invent, fabricate, guess, or fill placeholder values (no fake companies, no fake numbers, no fake amounts).
3. If a field does NOT appear in the document, leave strings empty (""), amount as 0, and keywords as [].
4. Preserve original Arabic and English text faithfully in ocrTextAr and ocrTextEn.
5. For suggestedConfidentiality, return one of: "normal", "confidential", "top_secret" based strictly on sensitivity markers in the document (default "normal" if none).
6. For documentDate, normalize to YYYY-MM-DD if clearly written in the document, otherwise "".
7. For currency, extract ISO code such as "EGP", "USD", "EUR", "SAR", "AED" if stated, otherwise "".`;

    parts.push({ text: extractionPrompt });

    const response = await aiClient.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        systemInstruction:
          'Perform accurate OCR and structured metadata extraction strictly grounded in the input file without inventing missing facts.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            titleAr: { type: Type.STRING, description: 'Document title in Arabic if present or accurately translated from document title; empty if none' },
            titleEn: { type: Type.STRING, description: 'Document title in English if present or accurately translated from document title; empty if none' },
            referenceNumber: { type: Type.STRING, description: 'Official reference/contract/invoice number printed in the document, or empty string' },
            relatedPartyAr: { type: Type.STRING, description: 'Counterparty / organization / person name in Arabic as written in the document, or empty string' },
            relatedPartyEn: { type: Type.STRING, description: 'Counterparty / organization / person name in English as written in the document, or empty string' },
            amount: { type: Type.NUMBER, description: 'Primary monetary total stated in the document, or 0 if not present' },
            currency: { type: Type.STRING, description: 'Currency ISO code stated in the document (e.g. EGP, USD), or empty string' },
            documentDate: { type: Type.STRING, description: 'Document date in YYYY-MM-DD if found, or empty string' },
            summaryAr: { type: Type.STRING, description: 'Concise factual Arabic summary based strictly on the document content' },
            summaryEn: { type: Type.STRING, description: 'Concise factual English summary based strictly on the document content' },
            suggestedConfidentiality: { type: Type.STRING, description: 'normal | confidential | top_secret' },
            ocrTextAr: { type: Type.STRING, description: 'Full extracted Arabic text from the document' },
            ocrTextEn: { type: Type.STRING, description: 'Full extracted English text from the document' },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Up to 10 real keywords found in the document',
            },
          },
          required: [
            'titleAr',
            'titleEn',
            'referenceNumber',
            'relatedPartyAr',
            'relatedPartyEn',
            'amount',
            'currency',
            'documentDate',
            'summaryAr',
            'summaryEn',
            'suggestedConfidentiality',
            'ocrTextAr',
            'ocrTextEn',
            'keywords',
          ],
        },
      },
    });

    const rawJson = (response.text || '{}').trim();
    const parsed = JSON.parse(rawJson);

    const confidentiality =
      parsed.suggestedConfidentiality === 'top_secret' || parsed.suggestedConfidentiality === 'confidential'
        ? parsed.suggestedConfidentiality
        : 'normal';

    return res.json({
      success: true,
      modelUsed: MODEL_NAME,
      extracted: {
        titleAr: typeof parsed.titleAr === 'string' ? parsed.titleAr.trim() : '',
        titleEn: typeof parsed.titleEn === 'string' ? parsed.titleEn.trim() : '',
        referenceNumber: typeof parsed.referenceNumber === 'string' ? parsed.referenceNumber.trim() : '',
        relatedPartyAr: typeof parsed.relatedPartyAr === 'string' ? parsed.relatedPartyAr.trim() : '',
        relatedPartyEn: typeof parsed.relatedPartyEn === 'string' ? parsed.relatedPartyEn.trim() : '',
        amount: typeof parsed.amount === 'number' && Number.isFinite(parsed.amount) && parsed.amount >= 0 ? parsed.amount : 0,
        currency: typeof parsed.currency === 'string' ? parsed.currency.trim() : '',
        documentDate: typeof parsed.documentDate === 'string' ? parsed.documentDate.trim() : '',
        summaryAr: typeof parsed.summaryAr === 'string' ? parsed.summaryAr.trim() : '',
        summaryEn: typeof parsed.summaryEn === 'string' ? parsed.summaryEn.trim() : '',
        suggestedConfidentiality: confidentiality,
        ocrTextAr: typeof parsed.ocrTextAr === 'string' ? parsed.ocrTextAr.trim() : '',
        ocrTextEn: typeof parsed.ocrTextEn === 'string' ? parsed.ocrTextEn.trim() : '',
        keywords: Array.isArray(parsed.keywords)
          ? parsed.keywords.filter((k: unknown) => typeof k === 'string' && k.trim().length > 0).slice(0, 15)
          : [],
      },
    });
  } catch (err: any) {
    console.error('OCR extraction error:', err);
    return res.status(502).json({
      success: false,
      error: err?.message || 'OCR extraction failed',
    });
  }
});

// =============================================================================
// AI ARCHIVE CHAT ENDPOINT (STRICTLY GROUNDED IN REAL DOCUMENTS)
// =============================================================================
const BASE_SYSTEM_PROMPT = `
أنت المساعد الذكي لنظام الأرشيف المالي والقانوني FINARCH.
القواعد الصارمة:
1. استند في كل معلومة أرشيفية على قائمة الوثائق الفعلية المرفقة في الجلسة فقط.
2. إذا كانت قائمة الوثائق فارغة (0 وثائق معتمدة)، اذكر بوضوح أن الأرشيف لا يحتوي حالياً على وثائق معتمدة وأرشد المستخدم لرفع وثيقة جديدة. لا تخترع أبداً عقوداً أو فواتير أو مبالغ وهمية.
3. التزم بدور المستخدم وصلاحياته (RBAC).
4. أجب باللغة المناسبة (العربية أو الإنجليزية) بأسلوب مؤسسي دقيق ومباشر.
`;

function filterDocumentsByRole(docs: any[], role: string) {
  if (!docs || !Array.isArray(docs)) return [];
  if (role === 'admin' || role === 'board_chair') return docs;
  if (role === 'legal_advisor') {
    return docs.filter((d) => d.confidentiality !== 'top_secret' || d.category === 'contracts' || d.category === 'board_decisions');
  }
  if (role === 'accountant') {
    return docs.filter((d) => d.confidentiality !== 'top_secret' && (d.category === 'financial' || d.category === 'invoices' || d.category === 'contracts'));
  }
  return docs.filter((d) => d.confidentiality === 'normal' && d.status === 'approved' && !d.isDeleted);
}

const navigateToPageDecl: FunctionDeclaration = {
  name: 'navigate_to_page',
  description: 'Navigate the user to a specific page in FINARCH.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      page: {
        type: Type.STRING,
        description: 'dashboard, all_documents, contracts, financial, invoices, board_decisions, correspondence, archive_registry, tasks, smart_search, reports_analytics, users, settings',
      },
      reason: { type: Type.STRING },
    },
    required: ['page'],
  },
};

const handleChatRequest = async (req: Request, res: Response) => {
  if (!aiClient) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
      connectedToGemini: false,
    });
  }

  try {
    const { message, messages, documents = [], userRole = 'employee', userName = 'User', language = 'ar' } = req.body || {};
    const userQuery =
      message ||
      (Array.isArray(messages) && messages.length > 0
        ? messages[messages.length - 1].content || messages[messages.length - 1].text
        : '');

    if (!userQuery || typeof userQuery !== 'string' || !userQuery.trim()) {
      return res.status(400).json({ error: 'Message query is required' });
    }

    const accessibleDocs = filterDocumentsByRole(Array.isArray(documents) ? documents : [], userRole);
    const docSummaries =
      accessibleDocs.length === 0
        ? 'No approved documents are currently stored in the archive (0 documents).'
        : accessibleDocs
            .slice(0, 25)
            .map(
              (d) =>
                `- [${d.archivalCode || d.id} | Ref: ${d.referenceNumber || '-'}] ${d.titleAr || d.titleEn} | Category: ${d.category} | Status: ${d.status} | Amount: ${d.amount || 0} ${d.currency || ''} | Party: ${d.relatedPartyAr || d.relatedPartyEn || '-'} | Date: ${d.date || '-'}\n  Summary: ${d.summaryAr || d.summaryEn || ''}`
            )
            .join('\n');

    const systemInstruction = `${BASE_SYSTEM_PROMPT}

[Session Context]:
- User: ${userName}
- Role: ${userRole}
- Preferred Language: ${language === 'ar' ? 'Arabic' : 'English'}
- Real Approved Documents Visible To User (${accessibleDocs.length}):
${docSummaries}`;

    const historyTurns: Array<{ role: string; text: string }> = Array.isArray(messages)
      ? messages.map((m: any) => ({
          role: m.sender === 'user' || m.role === 'user' ? 'user' : 'model',
          text: m.text || m.content || '',
        }))
      : [];

    const geminiContents = historyTurns
      .filter((t) => typeof t.text === 'string' && t.text.trim().length > 0)
      .slice(-8)
      .map((t) => ({
        role: t.role === 'model' ? 'model' : 'user',
        parts: [{ text: t.text }],
      }));

    const lastTurn = geminiContents[geminiContents.length - 1];
    if (!lastTurn || lastTurn.role !== 'user' || lastTurn.parts[0]?.text !== userQuery) {
      geminiContents.push({
        role: 'user',
        parts: [{ text: userQuery }],
      });
    }

    const response = await aiClient.models.generateContent({
      model: MODEL_NAME,
      contents: geminiContents as any,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: [navigateToPageDecl] }],
      },
    });

    let actionPayload: any = null;
    if (response.functionCalls && response.functionCalls.length > 0) {
      const call = response.functionCalls[0];
      if (call.name === 'navigate_to_page') {
        actionPayload = {
          type: 'NAVIGATE',
          payload: {
            page: (call.args as any)?.page,
            reason: (call.args as any)?.reason,
          },
        };
      }
    }

    const finalReply = (response.text || '').trim();
    const matchedSources = accessibleDocs
      .filter(
        (d) =>
          (d.archivalCode && finalReply.includes(d.archivalCode)) ||
          (d.referenceNumber && d.referenceNumber.length > 1 && finalReply.includes(d.referenceNumber)) ||
          (d.titleAr && d.titleAr.length > 3 && finalReply.includes(d.titleAr.slice(0, 12)))
      )
      .slice(0, 4)
      .map((d) => ({
        documentCode: d.archivalCode,
        title: language === 'ar' ? d.titleAr : d.titleEn || d.titleAr,
        referenceNumber: d.referenceNumber,
      }));

    return res.json({
      answer: finalReply,
      sources: matchedSources,
      action: actionPayload,
      connectedToGemini: true,
      modelUsed: MODEL_NAME,
    });
  } catch (err: any) {
    console.error('AI Chat error:', err);
    return res.status(502).json({
      error: err?.message || 'Gemini request failed',
      connectedToGemini: false,
    });
  }
};

app.post('/api/ai/chat', handleChatRequest);
app.post('/api/gemini/chat', handleChatRequest);

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`FINARCH Enterprise server active at http://0.0.0.0:${port}`);
  });
}

startServer();
