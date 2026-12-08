/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useArchive } from '../../context/ArchiveContext';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  FileText,
  Maximize2,
  Minimize2,
  Loader2,
  ExternalLink,
  Copy,
  Check,
  RotateCcw,
  Minus,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { askFinarchAi } from '../../services/aiService';
import { AiChatMessage } from '../../types/ai';
import { AiMarkdownRenderer } from '../ai/AiMarkdownRenderer';

export const FloatingAiChatbot: React.FC = () => {
  const {
    t,
    language,
    approvedDocuments,
    currentUser,
    setSelectedDocument,
    setActivePage,
  } = useArchive();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (currentUser && messages.length === 0) {
      setMessages([
        {
          id: 'welcome_float',
          role: 'assistant',
          content:
            language === 'ar'
              ? `مرحباً بك يا ${currentUser.nameAr} في **FINARCH AI**.\nأسئلتي وإجاباتي مستندة حصرياً إلى الوثائق المعتمدة المخزنة حالياً في قاعدة البيانات (${approvedDocuments.length} وثيقة معتمدة).`
              : `Welcome ${currentUser.nameEn} to **FINARCH AI**.\nAll answers are grounded strictly in the ${approvedDocuments.length} approved document(s) currently stored in the archive database.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [currentUser, language, approvedDocuments.length]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized, isLoading]);

  if (!currentUser) return null;

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim() || isLoading) return;

    setErrorMsg(null);
    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!queryText) setInputText('');
    setIsLoading(true);

    try {
      const response = await askFinarchAi({
        message: textToSend,
        history: nextMessages,
        documents: approvedDocuments,
        userRole: currentUser.role,
        userName: language === 'ar' ? currentUser.nameAr : currentUser.nameEn,
        language,
      });

      const assistantMsg: AiChatMessage = {
        id: `a_${Date.now() + 1}`,
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (language === 'ar'
            ? 'تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً.'
            : 'Unable to reach AI service.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSourceClick = (src: { documentCode: string }) => {
    const found = approvedDocuments.find(
      (d) =>
        d.archivalCode === src.documentCode ||
        d.referenceNumber === src.documentCode ||
        src.documentCode.includes(d.archivalCode)
    );

    if (found) {
      setSelectedDocument(found);
    } else {
      setActivePage('all_documents');
    }
  };

  const quickPrompts =
    language === 'ar'
      ? [
          { label: 'ملخص الأرشيف', query: 'لخص لي جميع الوثائق المعتمدة الموجودة حالياً في الأرشيف.' },
          { label: 'العقود المعتمدة', query: 'ما هي العقود المعتمدة وقيمها وأطرافها الحالية؟' },
          { label: 'التقارير والفواتير', query: 'اعرض ملخص الفواتير والتقارير المالية المعتمدة في الأرشيف.' },
        ]
      : [
          { label: 'Archive Summary', query: 'Summarize all currently approved archive documents.' },
          { label: 'Contracts', query: 'List approved contracts, parties, and values.' },
          { label: 'Financials', query: 'Summarize approved financial reports and invoices.' },
        ];

  return (
    <div className="fixed bottom-5 end-5 z-40 select-none">
      {isOpen && isMinimized && (
        <div
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-full shadow-2xl cursor-pointer border border-[#25A66A]/40 bg-[#0E1713] text-white transition-all hover:scale-105"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4 text-amber-200" />
          </div>
          <div className="flex flex-col text-start">
            <span className="text-xs font-black">FINARCH AI</span>
            <span className="text-[10px] text-emerald-400 font-bold">
              {language === 'ar' ? 'انقر للاستئناف' : 'Resume'}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              setIsMinimized(false);
            }}
            className="p-1 hover:bg-white/10 rounded-full text-slate-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="saas-btn relative group flex items-center gap-2.5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-full font-bold text-white shadow-2xl bg-gradient-to-r from-[#176B45] via-[#25A66A] to-[#B18A35] hover:brightness-110 active:scale-95 transition-all cursor-pointer border border-white/25"
          aria-label="Open FINARCH AI"
        >
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#080D0B] to-[#B18A35] flex items-center justify-center border border-amber-300/40 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-200" />
          </div>
          <div className="flex flex-col text-start">
            <span className="text-xs sm:text-sm font-black tracking-wide">FINARCH AI</span>
            <span className="text-[9px] text-amber-200 font-medium hidden sm:inline">
              {language === 'ar' ? 'المساعد الذكي للأرشيف' : 'AI Archive Assistant'}
            </span>
          </div>
        </button>
      )}

      {isOpen && !isMinimized && (
        <div
          className={`rounded-3xl border border-[#24382D] shadow-2xl flex flex-col overflow-hidden transition-all duration-300 bg-[#080D0B] text-white ${
            isExpanded ? 'fixed inset-3 sm:inset-8 z-50' : 'w-[94vw] sm:w-[440px] h-[560px] max-h-[85vh]'
          }`}
        >
          <div className="px-4 py-3 flex items-center justify-between border-b border-[#1C2C23] bg-[#0E1713]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shadow-md border border-amber-300/30">
                <Sparkles className="w-4 h-4 text-amber-100" />
              </div>
              <div>
                <h3 className="font-extrabold text-xs sm:text-sm">FINARCH AI</h3>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  <span>{language === 'ar' ? currentUser.titleAr : currentUser.titleEn}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setMessages((prev) => prev.slice(0, 1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:block p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setActivePage('ai_assistant');
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 flex items-center gap-1.5 overflow-x-auto border-b border-[#1C2C23] bg-[#0A100C] text-[11px]">
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q.query)}
                className="px-2.5 py-1 rounded-lg border border-[#B18A35]/30 hover:border-[#B18A35] hover:bg-[#B18A35]/15 transition-colors shrink-0 text-[10px] font-medium cursor-pointer"
              >
                {q.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 scrollbar-thin">
            {messages.map((msg) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 max-w-[92%] ${
                    isAssistant ? 'me-auto' : 'ms-auto flex-row-reverse'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs mt-0.5 ${
                      isAssistant ? 'bg-[#176B45] text-white' : 'bg-[#B18A35] text-slate-950 font-bold'
                    }`}
                  >
                    {isAssistant ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  <div
                    className={`group relative rounded-2xl p-3 text-xs leading-relaxed ${
                      isAssistant
                        ? 'bg-[#0E1713] text-slate-200 border border-[#24382D]'
                        : 'bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white'
                    }`}
                  >
                    {isAssistant ? (
                      <AiMarkdownRenderer content={msg.content} />
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#1C2C23] flex flex-wrap gap-1.5">
                        {msg.sources.map((s, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSourceClick(s)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono border border-emerald-500/40 bg-black/40 text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                          >
                            <FileText className="w-2.5 h-2.5" />
                            <span className="font-bold">{s.documentCode}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-2 pt-1.5 text-[9px] text-slate-500 border-t border-white/5">
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <button
                        onClick={() => copyToClipboard(msg.id, msg.content)}
                        className="hover:text-emerald-400 transition-colors p-0.5 cursor-pointer flex items-center gap-1"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 me-auto max-w-[85%]">
                <div className="w-6 h-6 rounded-lg bg-[#176B45] text-white flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-emerald-300" />
                </div>
                <div className="p-3 rounded-2xl border border-[#24382D] bg-[#0E1713] text-xs text-emerald-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                  <span>{language === 'ar' ? 'جاري تحليل الوثائق...' : 'Analyzing records...'}</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          <div className="p-3 border-t border-[#1C2C23] bg-[#0A100C]">
            <div className="relative flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t.askAiPlaceholder}
                className="w-full ps-3 pe-11 py-2.5 rounded-xl text-xs outline-none border border-[#24382D] bg-[#080D0B] focus:border-emerald-500 text-white placeholder-slate-500"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputText.trim() || isLoading}
                className="absolute end-1.5 p-1.5 rounded-lg bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 disabled:opacity-30 text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
