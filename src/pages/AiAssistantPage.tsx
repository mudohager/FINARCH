/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useArchive } from '../context/ArchiveContext';
import {
  Sparkles,
  Send,
  Bot,
  FileText,
  ExternalLink,
  Loader2,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  Search,
  Plus,
  Trash2,
  Pin,
  PinOff,
  Menu,
  ChevronRight,
  AlertCircle,
  Settings,
  X,
} from 'lucide-react';
import {
  askFinarchAi,
  deleteUserConversation,
  generateSessionTitle,
  loadUserConversations,
  saveUserConversation,
} from '../services/aiService';
import { AiChatMessage, AiSettings, ConversationSession, DEFAULT_AI_SETTINGS } from '../types/ai';
import { AiMarkdownRenderer } from '../components/ai/AiMarkdownRenderer';

export const AiAssistantPage: React.FC = () => {
  const { t, language, approvedDocuments, currentUser, setSelectedDocument } = useArchive();

  const [sessions, setSessions] = useState<ConversationSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [aiSettings, setAiSettings] = useState<AiSettings>(DEFAULT_AI_SETTINGS);

  const [inputText, setInputText] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function initSessions() {
      if (!currentUser?.id) return;
      setLoadingSessions(true);
      try {
        const loaded = await loadUserConversations(currentUser.id);
        if (!active) return;
        const visible = loaded.filter((s) => !s.isDeleted);
        if (visible.length > 0) {
          setSessions(visible);
          setActiveSessionId(visible[0].id);
        } else {
          const fresh: ConversationSession = {
            id: `session_${Date.now()}`,
            title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: [],
            isPinned: false,
            isDeleted: false,
          };
          setSessions([fresh]);
          setActiveSessionId(fresh.id);
        }
      } catch (err) {
        console.error('Failed loading AI sessions:', err);
      } finally {
        if (active) setLoadingSessions(false);
      }
    }
    initSessions();
    return () => {
      active = false;
    };
  }, [currentUser?.id]);

  const currentSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages, isAsking]);

  if (!currentUser) return null;

  const handleNewChat = () => {
    const newSession: ConversationSession = {
      id: `session_${Date.now()}`,
      title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      isPinned: false,
      isDeleted: false,
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setInputText('');
    setErrorMsg(null);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleTogglePin = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    const updated: ConversationSession = {
      ...target,
      isPinned: !target.isPinned,
      updatedAt: new Date().toISOString(),
    };
    setSessions((prev) => prev.map((s) => (s.id === id ? updated : s)));
    await saveUserConversation(currentUser.id, updated).catch(console.error);
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length > 0 && activeSessionId === id) {
        setActiveSessionId(remaining[0].id);
      } else if (remaining.length === 0) {
        const fresh: ConversationSession = {
          id: `session_${Date.now()}`,
          title: language === 'ar' ? 'محادثة جديدة' : 'New Conversation',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [],
          isPinned: false,
          isDeleted: false,
        };
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      return remaining;
    });
    await deleteUserConversation(currentUser.id, id).catch(console.error);
  };

  const handleSendPrompt = async (forcedText?: string) => {
    const textToSend = forcedText || inputText;
    if (!textToSend.trim() || isAsking || !currentSession) return;

    setErrorMsg(null);
    const newUserMsg: AiChatMessage = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    const isFirstMsg = !currentSession.messages || currentSession.messages.length === 0;
    const sessionTitle = isFirstMsg ? generateSessionTitle(textToSend) : currentSession.title;
    const updatedMessages = [...(currentSession.messages || []), newUserMsg];

    const optimisticSession: ConversationSession = {
      ...currentSession,
      title: sessionTitle,
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    setSessions((prev) => prev.map((s) => (s.id === currentSession.id ? optimisticSession : s)));
    setInputText('');
    setIsAsking(true);

    try {
      const response = await askFinarchAi({
        message: textToSend,
        history: updatedMessages,
        documents: approvedDocuments,
        userRole: currentUser.role,
        userName: language === 'ar' ? currentUser.nameAr : currentUser.nameEn,
        language,
        settings: aiSettings,
      });

      const assistantMsg: AiChatMessage = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
        sources: response.sources,
      };

      const completedSession: ConversationSession = {
        ...optimisticSession,
        messages: [...updatedMessages, assistantMsg],
        updatedAt: new Date().toISOString(),
        modelUsed: response.modelUsed,
      };

      setSessions((prev) => prev.map((s) => (s.id === currentSession.id ? completedSession : s)));
      await saveUserConversation(currentUser.id, completedSession);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (language === 'ar'
            ? 'تعذر الحصول على رد من Gemini AI. تحقق من الاتصال أو مفتاح الخدمة.'
            : 'Failed to get response from Gemini AI.')
      );
    } finally {
      setIsAsking(false);
    }
  };

  const handleRegenerate = async () => {
    if (isAsking || !currentSession?.messages?.length) return;
    const msgs = [...currentSession.messages];
    const lastUserIdx = msgs.map((m) => m.role).lastIndexOf('user');
    if (lastUserIdx === -1) return;

    const userPrompt = msgs[lastUserIdx].content;
    const trimmed = msgs.slice(0, lastUserIdx + 1);
    setSessions((prev) =>
      prev.map((s) => (s.id === currentSession.id ? { ...s, messages: trimmed } : s))
    );

    setIsAsking(true);
    setErrorMsg(null);
    try {
      const response = await askFinarchAi({
        message: userPrompt,
        history: trimmed,
        documents: approvedDocuments,
        userRole: currentUser.role,
        userName: language === 'ar' ? currentUser.nameAr : currentUser.nameEn,
        language,
        settings: aiSettings,
      });

      const assistantMsg: AiChatMessage = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        content: response.answer,
        timestamp: new Date().toISOString(),
        sources: response.sources,
      };

      const updated: ConversationSession = {
        ...currentSession,
        messages: [...trimmed, assistantMsg],
        updatedAt: new Date().toISOString(),
      };
      setSessions((prev) => prev.map((s) => (s.id === currentSession.id ? updated : s)));
      await saveUserConversation(currentUser.id, updated);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error regenerating response');
    } finally {
      setIsAsking(false);
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleSourceClick = (source: { documentCode: string }) => {
    const found = approvedDocuments.find(
      (d) =>
        d.archivalCode === source.documentCode ||
        d.referenceNumber === source.documentCode ||
        source.documentCode.includes(d.archivalCode)
    );
    if (found) setSelectedDocument(found);
  };

  const filteredSessions = sessions.filter((s) => {
    if (!searchHistoryQuery.trim()) return true;
    const q = searchHistoryQuery.toLowerCase();
    return (
      s.title.toLowerCase().includes(q) ||
      s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const pinnedSessions = filteredSessions.filter((s) => s.isPinned);
  const unpinnedSessions = filteredSessions.filter((s) => !s.isPinned);

  const quickPrompts = [
    { id: 'q1', text: t.q1 },
    { id: 'q2', text: t.q2 },
    { id: 'q3', text: t.q3 },
    { id: 'q4', text: t.q4 },
  ];

  const renderSessionRow = (s: ConversationSession) => {
    const isActive = s.id === activeSessionId;
    return (
      <div
        key={s.id}
        onClick={() => {
          setActiveSessionId(s.id);
          if (window.innerWidth < 768) setIsSidebarOpen(false);
        }}
        className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
          isActive
            ? 'bg-gradient-to-r from-[#176B45]/40 to-[#25A66A]/20 text-white font-bold border border-emerald-500/40'
            : 'text-slate-300 hover:bg-white/5 hover:text-white'
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden flex-1 pe-2">
          <Bot className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
          <span className="truncate">{s.title}</span>
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => handleTogglePin(s.id, e)}
            className="p-1 hover:text-amber-300 text-slate-400"
          >
            {s.isPinned ? <PinOff className="w-3 h-3 text-amber-400" /> : <Pin className="w-3 h-3" />}
          </button>
          <button
            onClick={(e) => handleDeleteSession(s.id, e)}
            className="p-1 hover:text-rose-400 text-slate-400"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-110px)] flex overflow-hidden rounded-3xl border border-[#24382D] bg-[#080D0B] text-white shadow-2xl relative">
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Sessions Sidebar */}
      <aside
        className={`${
          isSidebarOpen
            ? 'w-72 max-md:absolute max-md:inset-y-0 max-md:start-0 max-md:z-40 border-e border-[#1C2C23]'
            : 'w-0 overflow-hidden'
        } transition-all duration-300 bg-[#0B120E] flex flex-col shrink-0 z-30 select-none`}
      >
        <div className="p-3.5 space-y-3 border-b border-[#1C2C23]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="font-black text-sm">FINARCH AI</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white font-bold text-xs shadow-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'ar' ? 'محادثة جديدة' : 'New Chat'}</span>
          </button>

          <div className="relative">
            <input
              type="text"
              value={searchHistoryQuery}
              onChange={(e) => setSearchHistoryQuery(e.target.value)}
              placeholder={language === 'ar' ? 'بحث في المحادثات...' : 'Search history...'}
              className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-[#080D0B] border border-[#24382D] text-xs text-white placeholder-slate-500 outline-none"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-3">
          {loadingSessions ? (
            <div className="py-8 text-center text-xs text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin mx-auto mb-2" />
            </div>
          ) : (
            <>
              {pinnedSessions.length > 0 && (
                <div className="space-y-1">
                  <div className="px-2 text-[10px] font-bold text-amber-400 uppercase">
                    {language === 'ar' ? 'مثبتة' : 'Pinned'}
                  </div>
                  {pinnedSessions.map(renderSessionRow)}
                </div>
              )}
              <div className="space-y-1">{unpinnedSessions.map(renderSessionRow)}</div>
            </>
          )}
        </div>

        <div className="p-3 border-t border-[#1C2C23] bg-[#070D0A] flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">
                {language === 'ar' ? currentUser.nameAr : currentUser.nameEn}
              </p>
              <div className="flex items-center gap-1 text-[9px] text-emerald-400 truncate">
                <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                <span>
                  {approvedDocuments.length} {language === 'ar' ? 'وثيقة معتمدة' : 'approved docs'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col bg-[#070D0A] overflow-hidden relative">
        <header className="px-4 py-3 border-b border-[#1C2C23] bg-[#0B120E] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-emerald-400" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-black text-white">
                {currentSession?.title || t.aiTitle}
              </h2>
              <span className="text-[10px] text-slate-400">{t.geminiPowered}</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {(!currentSession?.messages || currentSession.messages.length === 0) && (
            <div className="max-w-3xl mx-auto py-8 space-y-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center shadow-2xl">
                <Sparkles className="w-8 h-8 text-amber-100" />
              </div>
              <h1 className="text-2xl font-black text-white">{t.aiTitle}</h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                {t.aiGreeting}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
                {quickPrompts.map((q) => (
                  <button
                    key={q.id}
                    onClick={() => handleSendPrompt(q.text)}
                    className="p-4 rounded-2xl border border-[#24382D] bg-[#0E1713] hover:border-emerald-500/60 text-xs font-semibold text-slate-200 cursor-pointer transition-all"
                  >
                    {q.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentSession?.messages?.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-4xl mx-auto ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shrink-0">
                    <Bot className="w-4 h-4 text-amber-100" />
                  </div>
                )}

                <div className="space-y-2 max-w-[85%]">
                  <div
                    className={`p-4 rounded-3xl text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white'
                        : 'bg-[#0E1713] text-slate-200 border border-[#24382D]'
                    }`}
                  >
                    {isUser ? (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    ) : (
                      <AiMarkdownRenderer content={msg.content} />
                    )}

                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-[#1C2C23] flex flex-wrap gap-2">
                        {msg.sources.map((src, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSourceClick(src)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#080D0B] border border-emerald-500/40 text-emerald-300 text-[11px] font-mono cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            <span>{src.documentCode}</span>
                            <ExternalLink className="w-3 h-3 opacity-70" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {!isUser && (
                    <div className="flex items-center gap-3 px-1 text-[10px] text-slate-500">
                      <button
                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                        className="hover:text-emerald-400 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedMsgId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedMsgId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        onClick={handleRegenerate}
                        className="hover:text-amber-400 flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{language === 'ar' ? 'إعادة' : 'Regenerate'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isAsking && (
            <div className="flex gap-3 max-w-4xl mx-auto justify-start">
              <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-amber-100" />
              </div>
              <div className="p-4 rounded-3xl bg-[#0E1713] border border-emerald-500/40 text-xs text-emerald-400 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {language === 'ar'
                    ? 'جاري استجواب الوثائق المعتمدة عبر Gemini...'
                    : 'Querying approved archive documents via Gemini...'}
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="max-w-4xl mx-auto p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 text-rose-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        <div className="p-3 sm:p-4 border-t border-[#1C2C23] bg-[#0A100C] shrink-0">
          <div className="max-w-4xl mx-auto relative rounded-2xl border border-[#24382D] bg-[#0E1713] focus-within:border-emerald-500/60">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendPrompt();
                }
              }}
              rows={2}
              placeholder={t.askAiPlaceholder}
              className="w-full p-3.5 pe-14 rounded-2xl bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 outline-none resize-none"
            />
            <button
              onClick={() => handleSendPrompt()}
              disabled={!inputText.trim() || isAsking}
              className="absolute end-2.5 bottom-2.5 p-2 rounded-xl bg-gradient-to-tr from-[#176B45] to-[#25A66A] hover:brightness-110 disabled:opacity-30 text-white cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md p-6 rounded-3xl border border-[#24382D] bg-[#0E1713] text-white space-y-5">
            <div className="flex items-center justify-between border-b border-[#24382D] pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-sm">FINARCH AI Settings</h3>
              </div>
              <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1.5">
                  {language === 'ar' ? 'عمق الردود:' : 'Response Depth:'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setAiSettings((s) => ({ ...s, responseDepth: 'detailed' }))}
                    className={`py-2 px-3 rounded-xl border font-bold cursor-pointer ${
                      aiSettings.responseDepth === 'detailed'
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-[#24382D] text-slate-400'
                    }`}
                  >
                    {language === 'ar' ? 'تحليلي مفصل' : 'Detailed'}
                  </button>
                  <button
                    onClick={() => setAiSettings((s) => ({ ...s, responseDepth: 'concise' }))}
                    className={`py-2 px-3 rounded-xl border font-bold cursor-pointer ${
                      aiSettings.responseDepth === 'concise'
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-[#24382D] text-slate-400'
                    }`}
                  >
                    {language === 'ar' ? 'موجز تنفيذي' : 'Concise'}
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#176B45] text-white font-bold text-xs cursor-pointer"
            >
              {t.save}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
