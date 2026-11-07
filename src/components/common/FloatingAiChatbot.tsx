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
  Paperclip,
  FileSpreadsheet,
  FileCode,
  Image as ImageIcon
} from 'lucide-react';
import { askFinarchAi } from '../../services/aiService';
import { AiChatMessage, AttachedFile } from '../../types/ai';
import { AiMarkdownRenderer } from '../ai/AiMarkdownRenderer';

export const FloatingAiChatbot: React.FC = () => {
  const { 
    language, 
    theme, 
    documents, 
    currentUser,
    setSelectedDocument, 
    setIsPdfModalOpen, 
    setSelectedPdfPage,
    setActivePage
  } = useArchive();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'welcome_float',
      role: 'assistant',
      content: language === 'ar'
        ? `مرحباً بك يا ${currentUser.nameAr} في **FINARCH AI**.\nأنا مساعدك الذكي المتخصص في المؤسسة المالية؛ يمكنني مساعدتك في فحص العقود، مراجعة الأرباح السنوية، متابعة الفواتير غير المسددة، وتلخيص الوثائق المرفوعة.`
        : `Welcome ${currentUser.nameEn} to **FINARCH AI**.\nI am your dedicated financial institution assistant. How can I help you today?`,
      timestamp: new Date().toISOString(),
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized, isLoading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if ((!textToSend.trim() && attachedFiles.length === 0) || isLoading) return;

    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
      attachments: attachedFiles.length > 0 ? [...attachedFiles] : undefined,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!queryText) setInputText('');
    setAttachedFiles([]);
    setIsLoading(true);

    try {
      const response = await askFinarchAi({
        message: textToSend,
        history: nextMessages,
        documents,
        attachments: userMsg.attachments,
        userRole: currentUser.role,
        userName: currentUser.nameAr,
        language,
      });

      const assistantMsg: AiChatMessage = {
        id: `a_${Date.now() + 1}`,
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments: AttachedFile[] = [];
    Array.from(files).forEach(f => {
      let fileType: AttachedFile['type'] = 'other';
      if (f.name.endsWith('.pdf')) fileType = 'pdf';
      else if (f.name.endsWith('.docx') || f.name.endsWith('.doc')) fileType = 'docx';
      else if (f.name.endsWith('.xlsx') || f.name.endsWith('.xls') || f.name.endsWith('.csv')) fileType = 'xlsx';
      else if (f.type.startsWith('image/')) fileType = 'image';

      newAttachments.push({
        id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: f.name,
        size: f.size,
        type: fileType,
      });
    });

    setAttachedFiles(prev => [...prev, ...newAttachments]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSourceClick = (src: { documentCode: string; pageNumber?: number }) => {
    const doc = documents.find(d => 
      d.archivalCode === src.documentCode || 
      d.referenceNumber === src.documentCode || 
      src.documentCode.includes(d.archivalCode) ||
      (d.referenceNumber && src.documentCode.includes(d.referenceNumber))
    );

    if (doc) {
      setSelectedDocument(doc);
    } else if (src.pageNumber) {
      setIsPdfModalOpen(true);
      setSelectedPdfPage(src.pageNumber);
    } else {
      setActivePage('all_documents');
    }
  };

  const quickPrompts = [
    { label: 'العقود ومواعيدها', query: 'اعرض لي جميع العقود الاستثمارية ومواعيد انتهائها وأي عقد منهم قرب ينتهي' },
    { label: 'أرباح 2025', query: 'قارن بين إيرادات وأرباح فترات عام 2025 في جدول منظم' },
    { label: 'عقد النخبة', query: 'لخصلي عقد شراكة النخبة وقيمته المالية وبنود السرية' },
    { label: 'الفواتير المستحقة', query: 'ما هي الفواتير والمطالبات المالية غير المسددة حتى الآن وقيمها؟' },
  ];

  return (
    <div className="fixed bottom-5 end-5 z-40 select-none">
      {/* 1. Minimized floating dock pill */}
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
            <span className="text-[10px] text-emerald-400 font-bold">انقر للاستئناف</span>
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

      {/* 2. Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="saas-btn relative group flex items-center gap-2.5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-full font-bold text-white shadow-2xl bg-gradient-to-r from-[#176B45] via-[#25A66A] to-[#B18A35] hover:brightness-110 active:scale-95 transition-all cursor-pointer border border-white/25 gold-glow"
          aria-label="Open FINARCH AI"
        >
          <div className="relative w-7 h-7 rounded-full bg-gradient-to-tr from-[#080D0B] to-[#B18A35] flex items-center justify-center border border-amber-300/40 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-200 animate-spin" style={{ animationDuration: '8s' }} />
            <span className="absolute -top-0.5 -end-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
          </div>
          <div className="flex flex-col text-start">
            <span className="text-xs sm:text-sm font-black tracking-wide">
              FINARCH AI
            </span>
            <span className="text-[9px] text-amber-200 font-medium hidden sm:inline">
              المساعد الذكي للمؤسسة المالية
            </span>
          </div>
        </button>
      )}

      {/* 3. Floating Chat Window */}
      {isOpen && !isMinimized && (
        <div 
          className={`rounded-3xl border border-[#24382D] shadow-2xl flex flex-col overflow-hidden transition-all duration-300 bg-[#080D0B] text-white ${
            isExpanded 
              ? 'fixed inset-3 sm:inset-8 z-50' 
              : 'w-[94vw] sm:w-[440px] h-[580px] max-h-[85vh]'
          }`}
        >
          {/* Top Header Bar */}
          <div className="px-4 py-3 flex items-center justify-between border-b border-[#1C2C23] bg-[#0E1713]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shadow-md border border-amber-300/30">
                <Sparkles className="w-4 h-4 text-amber-100" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-xs sm:text-sm">FINARCH AI</h3>
                  <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    ENTERPRISE
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  <span>{currentUser.titleAr || currentUser.titleEn}</span>
                </div>
              </div>
            </div>

            {/* Window Controls */}
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => setIsMinimized(true)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="تصغير"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setMessages(prev => prev.slice(0, 1))}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="محادثة جديدة"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:block p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title={isExpanded ? 'Restore' : 'Expand'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  setActivePage('ai_assistant');
                }}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
                title="فتح في صفحة كاملة"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                title="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 flex items-center gap-1.5 overflow-x-auto border-b border-[#1C2C23] bg-[#0A100C] text-[11px]">
            <span className="text-[10px] font-bold text-slate-400 shrink-0">أوامر سريعة:</span>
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

          {/* Messages Body */}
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
                  <div className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center text-xs mt-0.5 ${
                    isAssistant 
                      ? 'bg-[#176B45] text-white shadow-xs' 
                      : 'bg-[#B18A35] text-slate-950 font-bold'
                  }`}>
                    {isAssistant ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`group relative rounded-2xl p-3 text-xs leading-relaxed ${
                    isAssistant
                      ? 'bg-[#0E1713] text-slate-200 border border-[#24382D]'
                      : 'bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white shadow-sm'
                  }`}>
                    {/* User Attachments Preview */}
                    {!isAssistant && msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2 pb-1.5 border-b border-white/20">
                        {msg.attachments.map(att => (
                          <div 
                            key={att.id}
                            className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/40 text-[9px] font-mono border border-white/20"
                          >
                            <FileText className="w-2.5 h-2.5 text-amber-300" />
                            <span className="truncate max-w-[120px]">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {isAssistant ? (
                      <AiMarkdownRenderer content={msg.content} />
                    ) : (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    )}

                    {/* Cited Internal Documents */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-[#1C2C23] space-y-1.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400 block">
                          المراجع والوثائق الأرشيفية (انقر للمعاينة):
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.map((s, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSourceClick(s)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono border border-emerald-500/40 bg-black/40 text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer"
                              title="فتح الوثيقة في مستعرض الأرشيف"
                            >
                              <FileText className="w-2.5 h-2.5" />
                              <span className="font-bold">{s.documentCode}</span>
                              {s.pageNumber && <span className="opacity-80">(ص {s.pageNumber})</span>}
                              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Copy and Timestamp */}
                    <div className="flex items-center justify-between mt-2 pt-1.5 text-[9px] text-slate-500 border-t border-white/5">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <button
                        onClick={() => copyToClipboard(msg.id, msg.content)}
                        className="hover:text-emerald-400 transition-colors p-0.5 cursor-pointer flex items-center gap-1"
                        title="نسخ الإجابة"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">تم النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 me-auto max-w-[85%] animate-pulse">
                <div className="w-6 h-6 rounded-lg bg-[#176B45] text-white flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-emerald-300" />
                </div>
                <div className="p-3 rounded-2xl border border-[#24382D] bg-[#0E1713] text-xs text-emerald-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                  <span>جاري فحص أرشيف المؤسسة المالية...</span>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Bottom Prompt Input Area */}
          <div className="p-3 border-t border-[#1C2C23] bg-[#0A100C]">
            {/* Attached file chips */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2 p-1.5 rounded-xl bg-[#0E1713] border border-[#24382D]">
                {attachedFiles.map(att => (
                  <div key={att.id} className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#070D0A] text-[10px] text-white border border-emerald-500/30">
                    <span className="truncate max-w-[120px]">{att.name}</span>
                    <button onClick={() => setAttachedFiles(prev => prev.filter(a => a.id !== att.id))} className="text-slate-400 hover:text-rose-400">
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex items-center">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                multiple
                accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.png,.jpg"
                className="hidden"
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute start-2 p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer"
                title="إرفاق ملف"
              >
                <Paperclip className="w-3.5 h-3.5" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="اسأل FINARCH AI عن العقود، الفواتير، الأرباح..."
                className="w-full ps-9 pe-11 py-2.5 rounded-xl text-xs outline-none border border-[#24382D] bg-[#080D0B] focus:border-emerald-500 text-white placeholder-slate-500"
              />

              <button
                onClick={() => handleSend()}
                disabled={(!inputText.trim() && attachedFiles.length === 0) || isLoading}
                className="absolute end-1.5 p-1.5 rounded-lg bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 disabled:opacity-30 text-white cursor-pointer transition-all active:scale-90"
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
