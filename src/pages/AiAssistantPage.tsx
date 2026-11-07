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
  User, 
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
  Edit2,
  Paperclip,
  Square,
  ThumbsUp,
  ThumbsDown,
  X,
  Settings,
  Menu,
  ChevronRight,
  FileSpreadsheet,
  FileCode,
  Image as ImageIcon,
  HelpCircle,
  TrendingUp,
  Scale,
  Calendar,
  Lightbulb,
  FileSearch,
  AlertCircle
} from 'lucide-react';
import { 
  askFinarchAi, 
  getStoredConversations, 
  saveConversationsLocally, 
  generateSessionTitle,
  getStoredAiSettings,
  saveAiSettingsLocally
} from '../services/aiService';
import { 
  ConversationSession, 
  AiChatMessage, 
  AttachedFile, 
  AiSettings, 
  DEFAULT_AI_SETTINGS 
} from '../types/ai';
import { AiMarkdownRenderer } from '../components/ai/AiMarkdownRenderer';

export const AiAssistantPage: React.FC = () => {
  const { 
    language, 
    documents, 
    currentUser,
    setSelectedDocument, 
    setIsPdfModalOpen, 
    setSelectedPdfPage 
  } = useArchive();

  // Sessions state
  const [sessions, setSessions] = useState<ConversationSession[]>(() => {
    const loaded = getStoredConversations();
    if (loaded && loaded.length > 0) return loaded;
    return [
      {
        id: `session_${Date.now()}`,
        title: 'محادثة استشارية جديدة',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [],
        isPinned: false,
        isDeleted: false,
      }
    ];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const active = sessions.find(s => !s.isDeleted);
    return active ? active.id : (sessions[0]?.id || `session_${Date.now()}`);
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');
  const [viewTrash, setViewTrash] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => getStoredAiSettings());

  // Input & Generation State
  const [inputText, setInputText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // Rename session modal/input state
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState('');

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stopGenerationRef = useRef(false);

  // Sync sessions to localStorage
  useEffect(() => {
    saveConversationsLocally(sessions);
  }, [sessions]);

  // Sync settings
  useEffect(() => {
    saveAiSettingsLocally(aiSettings);
  }, [aiSettings]);

  // Current session helper
  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentSession?.messages, isStreaming, streamingContent]);

  // Create new session
  const handleNewChat = () => {
    const newSession: ConversationSession = {
      id: `session_${Date.now()}`,
      title: 'محادثة استشارية جديدة',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      isPinned: false,
      isDeleted: false,
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setViewTrash(false);
    setInputText('');
    setAttachedFiles([]);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // Switch session
  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // Toggle Pin
  const handleTogglePin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.map(s => s.id === id ? { ...s, isPinned: !s.isPinned, updatedAt: new Date().toISOString() } : s));
  };

  // Soft delete session
  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.map(s => s.id === id ? { ...s, isDeleted: true } : s));
    setDeleteConfirmId(null);
    const remaining = sessions.filter(s => s.id !== id && !s.isDeleted);
    if (remaining.length > 0) {
      setActiveSessionId(remaining[0].id);
    } else {
      handleNewChat();
    }
  };

  // Restore deleted session
  const handleRestoreSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions(prev => prev.map(s => s.id === id ? { ...s, isDeleted: false } : s));
  };

  // Rename session
  const handleSaveRename = (id: string) => {
    if (!renameTitle.trim()) return;
    setSessions(prev => prev.map(s => s.id === id ? { ...s, title: renameTitle.trim() } : s));
    setEditingSessionId(null);
    setRenameTitle('');
  };

  // File Upload Handling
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

  const handleRemoveAttachment = (id: string) => {
    setAttachedFiles(prev => prev.filter(a => a.id !== id));
  };

  // Stop Generation
  const handleStopGeneration = () => {
    stopGenerationRef.current = true;
    setIsStreaming(false);
  };

  // Send Prompt with Streaming Simulation & Context
  const handleSendPrompt = async (forcedText?: string) => {
    const textToSend = forcedText || inputText;
    if ((!textToSend.trim() && attachedFiles.length === 0) || isStreaming) return;

    const userMessageId = `usr_${Date.now()}`;
    const newUserMsg: AiChatMessage = {
      id: userMessageId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toISOString(),
      attachments: attachedFiles.length > 0 ? [...attachedFiles] : undefined,
    };

    // Auto title for session if empty or default
    const isFirstMsg = !currentSession.messages || currentSession.messages.length === 0;
    const sessionTitle = isFirstMsg ? generateSessionTitle(textToSend) : currentSession.title;

    const updatedMessages = [...(currentSession.messages || []), newUserMsg];

    setSessions(prev => prev.map(s => 
      s.id === currentSession.id 
        ? { ...s, title: sessionTitle, messages: updatedMessages, updatedAt: new Date().toISOString() } 
        : s
    ));

    setInputText('');
    setAttachedFiles([]);
    setIsStreaming(true);
    setStreamingContent('');
    stopGenerationRef.current = false;

    try {
      const response = await askFinarchAi({
        message: textToSend,
        history: updatedMessages,
        documents,
        attachments: newUserMsg.attachments,
        userRole: currentUser.role,
        userName: currentUser.nameAr,
        language,
        settings: aiSettings,
      });

      // Stream character by character for high-end ChatGPT/Claude feeling
      const fullText = response.answer;
      let currentIndex = 0;
      const chunkSize = 4; // letters per step

      await new Promise<void>((resolve) => {
        const interval = setInterval(() => {
          if (stopGenerationRef.current) {
            clearInterval(interval);
            resolve();
            return;
          }

          currentIndex += chunkSize;
          if (currentIndex >= fullText.length) {
            setStreamingContent(fullText);
            clearInterval(interval);
            resolve();
          } else {
            setStreamingContent(fullText.slice(0, currentIndex));
          }
        }, 12);
      });

      const assistantMsg: AiChatMessage = {
        id: `asst_${Date.now()}`,
        role: 'assistant',
        content: fullText,
        timestamp: new Date().toISOString(),
        sources: response.sources,
      };

      setSessions(prev => prev.map(s => 
        s.id === currentSession.id 
          ? { ...s, messages: [...updatedMessages, assistantMsg], updatedAt: new Date().toISOString() } 
          : s
      ));
    } catch (err) {
      console.error(err);
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };

  // Regenerate Response
  const handleRegenerate = async () => {
    if (isStreaming || !currentSession.messages || currentSession.messages.length === 0) return;
    const msgs = [...currentSession.messages];
    const lastUserIdx = msgs.map(m => m.role).lastIndexOf('user');
    if (lastUserIdx === -1) return;

    const userPrompt = msgs[lastUserIdx].content;
    // Remove messages after that user message
    const trimmed = msgs.slice(0, lastUserIdx + 1);
    setSessions(prev => prev.map(s => s.id === currentSession.id ? { ...s, messages: trimmed } : s));

    setIsStreaming(true);
    setStreamingContent('');
    stopGenerationRef.current = false;

    try {
      const response = await askFinarchAi({
        message: userPrompt,
        history: trimmed,
        documents,
        userRole: currentUser.role,
        userName: currentUser.nameAr,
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

      setSessions(prev => prev.map(s => s.id === currentSession.id ? { ...s, messages: [...trimmed, assistantMsg] } : s));
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
    }
  };

  // Rating Feedback
  const handleRateMessage = (msgId: string, rating: 'like' | 'dislike') => {
    setSessions(prev => prev.map(s => {
      if (s.id !== currentSession.id) return s;
      return {
        ...s,
        messages: s.messages.map(m => m.id === msgId ? { ...m, rating: m.rating === rating ? undefined : rating } : m)
      };
    }));
  };

  // Copy Message
  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Open Document or PDF page directly
  const handleSourceClick = (source: { documentCode: string; pageNumber?: number }) => {
    const doc = documents.find((d) => 
      d.archivalCode === source.documentCode || 
      d.referenceNumber === source.documentCode ||
      source.documentCode.includes(d.archivalCode) ||
      (d.referenceNumber && source.documentCode.includes(d.referenceNumber))
    );

    if (doc) {
      setSelectedDocument(doc);
    } else if (source.pageNumber) {
      setIsPdfModalOpen(true);
      setSelectedPdfPage(source.pageNumber);
    }
  };

  // Filtered Sessions for Sidebar
  const filteredSessions = sessions.filter(s => {
    if (viewTrash ? !s.isDeleted : s.isDeleted) return false;
    if (!searchHistoryQuery.trim()) return true;
    const q = searchHistoryQuery.toLowerCase();
    return s.title.toLowerCase().includes(q) || s.messages.some(m => m.content.toLowerCase().includes(q));
  });

  const pinnedSessions = filteredSessions.filter(s => s.isPinned);
  const unpinnedSessions = filteredSessions.filter(s => !s.isPinned);

  // 8 Welcome Quick Action Cards (Requirement 3)
  const welcomeCards = [
    {
      id: 'search_archive',
      icon: <FileSearch className="w-5 h-5 text-emerald-400" />,
      title: 'البحث الذكي في الأرشيف',
      desc: 'استخراج وثائق ومراجع وخزائن أرشيف شركة أفق 2025',
      prompt: 'ابحث في الأرشيف عن العقود والوثائق الرسمية لعام 2025 مع استخراج أرقام المراجع والمواقع بالخزائن.',
    },
    {
      id: 'contract_analysis',
      icon: <FileText className="w-5 h-5 text-amber-400" />,
      title: 'تحليل العقود والمستندات',
      desc: 'تحليل بنود الشراكة، السرية، والالتزامات التعاقدية',
      prompt: 'قم بتحليل التزامات الأطراف وبنود السرية وغرامات التأخير في عقود الشراكة والتوريد المعتمدة لشركة أفق.',
    },
    {
      id: 'financial_reporting',
      icon: <TrendingUp className="w-5 h-5 text-emerald-400" />,
      title: 'التحليل المالي وإعداد التقارير',
      desc: 'استعراض الإيرادات والمصروفات وصافي الأرباح السنوية',
      prompt: 'استعرض القوائم المالية ومؤشرات الإيرادات والمصروفات وصافي الأرباح لشركة أفق لعام 2025 في جدول منظم.',
    },
    {
      id: 'corporate_inquiry',
      icon: <HelpCircle className="w-5 h-5 text-amber-400" />,
      title: 'الاستفسارات المؤسسية',
      desc: 'الهيكل الإداري، قرارات مجلس الإدارة والميزانيات',
      prompt: 'ما هي الهيكلة الإدارية للشركة، وصلاحيات مجلس الإدارة، وقرارات الميزانية المعتمدة لعام 2025؟',
    },
    {
      id: 'legal_terms',
      icon: <Scale className="w-5 h-5 text-emerald-400" />,
      title: 'شرح البنود والشروط التعاقدية',
      desc: 'شروط التحكيم التجاري وقواعد مركز القاهرة (CRCICA)',
      prompt: 'اشرح بنود التحكيم التجاري وقواعد مركز القاهرة الإقليمي (CRCICA) المعتمدة في عقود الاستثمار والتطوير العقاري.',
    },
    {
      id: 'financial_comparison',
      icon: <FileSpreadsheet className="w-5 h-5 text-amber-400" />,
      title: 'مقارنة البيانات المالية',
      desc: 'مقارنة الربع الأول والنصف الأول مع التقرير السنوي',
      prompt: 'قارن بين إيرادات وأرباح الربع الأول والنصف الأول والتقرير السنوي لعام 2025 في جدول مالي منظم.',
    },
    {
      id: 'milestones_tracking',
      icon: <Calendar className="w-5 h-5 text-emerald-400" />,
      title: 'متابعة المواعيد والاستحقاقات',
      desc: 'العقود التي تنتهي قريباً وموقف خطابات المطالبة',
      prompt: 'ما هي العقود التي تنتهي أو تستحق استلاماتها المرحلية قريباً وموقف خطابات المطالبة المالية القائمة؟',
    },
    {
      id: 'decision_support',
      icon: <Lightbulb className="w-5 h-5 text-amber-400" />,
      title: 'المساعدة في اتخاذ القرارات',
      desc: 'توصيات إعادة استثمار الأرباح وتجنيب احتياطيات السيولة',
      prompt: 'قدم توصيات تنفيذية لإعادة استثمار أرباح عام 2025 وتخصيص احتياطيات السيولة وفق تقارير مراقبي الحسابات.',
    },
  ];

  const renderSessionRow = (s: ConversationSession) => {
    const isActive = s.id === activeSessionId && !viewTrash;
    return (
      <div
        key={s.id}
        onClick={() => handleSelectSession(s.id)}
        className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer transition-all ${
          isActive 
            ? 'bg-gradient-to-r from-[#176B45]/40 to-[#25A66A]/20 text-white font-bold border border-emerald-500/40 shadow-sm'
            : 'text-slate-300 hover:bg-white/5 hover:text-white'
        }`}
      >
        <div className="flex items-center gap-2 overflow-hidden flex-1 pe-2">
          <Bot className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
          {editingSessionId === s.id ? (
            <input
              type="text"
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(s.id)}
              onBlur={() => handleSaveRename(s.id)}
              autoFocus
              className="bg-black/80 px-1 py-0.5 rounded text-xs text-white border border-emerald-500 outline-none w-full"
            />
          ) : (
            <span className="truncate">{s.title}</span>
          )}
        </div>

        {/* Actions on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!viewTrash ? (
            <>
              <button
                onClick={(e) => handleTogglePin(s.id, e)}
                className="p-1 hover:text-amber-300 text-slate-400"
                title={s.isPinned ? 'إلغاء التثبيت' : 'تثبيت'}
              >
                {s.isPinned ? <PinOff className="w-3 h-3 text-amber-400" /> : <Pin className="w-3 h-3" />}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingSessionId(s.id);
                  setRenameTitle(s.title);
                }}
                className="p-1 hover:text-white text-slate-400"
                title="إعادة تسمية"
              >
                <Edit2 className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteConfirmId(s.id);
                }}
                className="p-1 hover:text-rose-400 text-slate-400"
                title="حذف"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </>
          ) : (
            <button
              onClick={(e) => handleRestoreSession(s.id, e)}
              className="p-1 hover:text-emerald-400 text-slate-400"
              title="استعادة"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-100px)] flex overflow-hidden rounded-3xl border border-[#24382D] bg-[#080D0B] text-white shadow-2xl relative font-sans">
      {/* Mobile Backdrop for AI Session Sidebar */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* 1. PROFESSIONAL SIDEBAR (ChatGPT / Claude / Gemini style) */}
      {/* ======================================================== */}
      <aside 
        className={`${
          isSidebarOpen 
            ? 'w-80 max-md:absolute max-md:inset-y-0 max-md:start-0 max-md:z-40 max-md:shadow-2xl border-e border-[#1C2C23]' 
            : 'w-0 border-transparent overflow-hidden'
        } transition-all duration-300 bg-[#0B120E] flex flex-col shrink-0 z-30 select-none`}
      >
        {/* Top Actions */}
        <div className="p-3.5 space-y-3 border-b border-[#1C2C23]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-4 h-4 text-amber-200" />
              </div>
              <span className="font-black text-sm tracking-wide text-white">FINARCH AI</span>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="إخفاء القائمة"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* New Chat Button */}
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] hover:brightness-110 text-white font-bold text-xs shadow-lg transition-all active:scale-98 cursor-pointer border border-emerald-400/20"
          >
            <Plus className="w-4 h-4" />
            <span>محادثة جديدة</span>
          </button>

          {/* Search in History */}
          <div className="relative">
            <input
              type="text"
              value={searchHistoryQuery}
              onChange={(e) => setSearchHistoryQuery(e.target.value)}
              placeholder="البحث في المحادثات..."
              className="w-full ps-8 pe-3 py-1.5 rounded-xl bg-[#080D0B] border border-[#24382D] text-xs text-white placeholder-slate-500 outline-none focus:border-emerald-500"
            />
            <Search className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto p-2.5 space-y-3 scrollbar-thin">
          {/* Trash Toggle Bar */}
          <div className="flex items-center justify-between px-2 text-[11px] text-slate-400">
            <span>{viewTrash ? 'المحادثات المحذوفة' : 'سجل المحادثات'}</span>
            <button
              onClick={() => setViewTrash(!viewTrash)}
              className="text-[10px] text-amber-400 hover:underline cursor-pointer"
            >
              {viewTrash ? 'العودة للمحادثات' : 'سلة المحذوفات'}
            </button>
          </div>

          {/* Pinned Section */}
          {!viewTrash && pinnedSessions.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1 px-2 text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                <Pin className="w-3 h-3" />
                <span>المحادثات المثبتة</span>
              </div>
              {pinnedSessions.map((s) => renderSessionRow(s))}
            </div>
          )}

          {/* Regular Sessions */}
          <div className="space-y-1">
            {!viewTrash && pinnedSessions.length > 0 && unpinnedSessions.length > 0 && (
              <div className="px-2 pt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                المحادثات الأخيرة
              </div>
            )}
            {unpinnedSessions.map((s) => renderSessionRow(s))}
          </div>

          {filteredSessions.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-500">
              {viewTrash ? 'سلة المحذوفات فارغة.' : 'لا توجد محادثات تطابق بحثك.'}
            </div>
          )}
        </div>

        {/* Bottom User Profile & Settings */}
        <div className="p-3 border-t border-[#1C2C23] bg-[#070D0A] flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.nameAr}
              className="w-8 h-8 rounded-full border border-emerald-500/30 object-cover shrink-0"
            />
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{currentUser.nameAr}</p>
              <div className="flex items-center gap-1 text-[9px] text-emerald-400 truncate">
                <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                <span>{currentUser.titleAr}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="إعدادات المساعد"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. MAIN CHAT CONTAINER */}
      {/* ======================================================== */}
      <main className="flex-1 flex flex-col bg-[#070D0A] overflow-hidden relative">
        {/* Top Header of Main Area */}
        <header className="px-4 py-3 border-b border-[#1C2C23] bg-[#0B120E] flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              title={isSidebarOpen ? "إخفاء قائمة المحادثات" : "عرض قائمة المحادثات"}
            >
              <Menu className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">سجل المحادثات</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-white">
                  {currentSession.title}
                </h2>
                {currentSession.isPinned && (
                  <Pin className="w-3 h-3 text-amber-400 shrink-0" />
                )}
              </div>
              <span className="text-[10px] text-slate-400">
                مساعد FINARCH الذكي المتخصص في المؤسسة المالية
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleNewChat}
              className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">محادثة جديدة</span>
            </button>
          </div>
        </header>

        {/* Message Stream Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scrollbar-thin">
          {/* Welcome Screen with 8 Interactive Cards (when current conversation is fresh) */}
          {(!currentSession.messages || currentSession.messages.length === 0) && (
            <div className="max-w-4xl mx-auto py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
              {/* Hero Banner */}
              <div className="text-center space-y-3">
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-3xl bg-gradient-to-tr from-[#176B45] via-[#25A66A] to-[#B18A35] flex items-center justify-center shadow-2xl border border-amber-300/40">
                  <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-amber-100" />
                  <span className="absolute -top-1 -end-1 w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping"></span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                  مرحباً بك في FINARCH AI
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                  مساعدك الذكي لفهم وإدارة وتحليل جميع بيانات المؤسسة المالية.
                </p>
              </div>

              {/* 8 Interactive Quick Action Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {welcomeCards.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => handleSendPrompt(card.prompt)}
                    className="p-4 rounded-2xl border border-[#24382D] bg-[#0E1713] hover:border-emerald-500/60 hover:bg-[#121E18] text-start transition-all cursor-pointer group shadow-lg flex flex-col justify-between space-y-2.5 active:scale-98"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="p-2 rounded-xl bg-black/40 border border-[#24382D] group-hover:border-emerald-500/40 transition-colors">
                        {card.icon}
                      </div>
                      <span className="text-[10px] text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold">
                        ابدأ الآن ←
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-xs text-white group-hover:text-emerald-300 transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Render Conversation Messages */}
          {currentSession.messages && currentSession.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 sm:gap-4 max-w-4xl mx-auto ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shrink-0 shadow-lg border border-amber-300/30">
                    <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-amber-100" />
                  </div>
                )}

                <div className={`space-y-3 max-w-[88%] sm:max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
                  {/* Message Bubble */}
                  <div className={`p-4 sm:p-5 rounded-3xl text-xs sm:text-sm leading-relaxed shadow-xl ${
                    isUser
                      ? 'bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white rounded-se-sm'
                      : 'bg-[#0E1713] text-slate-200 border border-[#24382D] rounded-ss-sm'
                  }`}>
                    {/* User Attached Files Preview */}
                    {isUser && msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3 pb-2 border-b border-white/20">
                        {msg.attachments.map(att => (
                          <div 
                            key={att.id}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/30 text-white text-[10px] font-mono border border-white/20"
                          >
                            {att.type === 'pdf' && <FileText className="w-3 h-3 text-rose-300" />}
                            {att.type === 'xlsx' && <FileSpreadsheet className="w-3 h-3 text-emerald-300" />}
                            {att.type === 'image' && <ImageIcon className="w-3 h-3 text-blue-300" />}
                            {att.type === 'other' && <FileCode className="w-3 h-3 text-amber-300" />}
                            <span className="truncate max-w-[140px]">{att.name}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Content */}
                    {isUser ? (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    ) : (
                      <AiMarkdownRenderer content={msg.content} />
                    )}

                    {/* Sources / Citations */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3.5 pt-2.5 border-t border-[#1C2C23] space-y-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                          المراجع والوثائق الأرشيفية المعتمدة (انقر للمعاينة):
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((src, sIdx) => (
                            <button
                              key={sIdx}
                              onClick={() => handleSourceClick(src)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#080D0B] hover:bg-[#176B45]/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono transition-all cursor-pointer shadow-sm active:scale-95"
                              title="فتح الوثيقة في المستعرض"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="font-bold">{src.documentCode}</span>
                              {src.pageNumber && (
                                <span className="opacity-80">(ص {src.pageNumber})</span>
                              )}
                              <ExternalLink className="w-3 h-3 opacity-70" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Message Action Bar */}
                  <div className={`flex items-center gap-2 px-1 text-[10px] text-slate-500 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>

                    {!isUser && (
                      <>
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="hover:text-emerald-400 transition-colors p-1 flex items-center gap-1 cursor-pointer"
                          title="نسخ الإجابة"
                        >
                          {copiedMsgId === msg.id ? (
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

                        <button
                          onClick={handleRegenerate}
                          className="hover:text-amber-400 transition-colors p-1 flex items-center gap-1 cursor-pointer"
                          title="إعادة التوليد"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>إعادة</span>
                        </button>

                        <div className="flex items-center gap-0.5 ms-1 border-s border-[#1C2C23] ps-1">
                          <button
                            onClick={() => handleRateMessage(msg.id, 'like')}
                            className={`p-1 rounded hover:bg-white/5 transition-colors cursor-pointer ${
                              msg.rating === 'like' ? 'text-emerald-400' : 'text-slate-500 hover:text-white'
                            }`}
                            title="إجابة مفيدة"
                          >
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleRateMessage(msg.id, 'dislike')}
                            className={`p-1 rounded hover:bg-white/5 transition-colors cursor-pointer ${
                              msg.rating === 'dislike' ? 'text-rose-400' : 'text-slate-500 hover:text-white'
                            }`}
                            title="غير دقيقة"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {isUser && (
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.nameAr}
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl border border-emerald-500/40 object-cover shrink-0 shadow-md"
                  />
                )}
              </div>
            );
          })}

          {/* Streaming Ongoing Assistant Message */}
          {isStreaming && (
            <div className="flex gap-3 sm:gap-4 max-w-4xl mx-auto justify-start animate-in fade-in">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-tr from-[#176B45] to-[#B18A35] flex items-center justify-center text-white shrink-0 shadow-lg border border-amber-300/30">
                <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-amber-100" />
              </div>
              <div className="max-w-[85%] space-y-2">
                <div className="p-4 sm:p-5 rounded-3xl bg-[#0E1713] text-slate-200 border border-emerald-500/40 rounded-ss-sm shadow-xl">
                  {streamingContent ? (
                    <div>
                      <AiMarkdownRenderer content={streamingContent} />
                      <span className="inline-block w-2 h-4 bg-emerald-400 ms-1 animate-pulse" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 text-xs text-emerald-400">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>جاري فحص أرشيف المؤسسة وصياغة الإجابة المعتمدة...</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleStopGeneration}
                    className="px-3 py-1 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    <span>إيقاف التوليد</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* ======================================================== */}
        {/* 3. PROFESSIONAL LARGE INPUT BOX (ChatGPT/Claude/Gemini) */}
        {/* ======================================================== */}
        <div className="p-3 sm:p-4 border-t border-[#1C2C23] bg-[#0A100C] shrink-0">
          <div className="max-w-4xl mx-auto space-y-2">
            {/* Attached Files Drawer */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 p-2 rounded-2xl bg-[#0E1713] border border-[#24382D]">
                {attachedFiles.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#070D0A] border border-emerald-500/30 text-xs text-white"
                  >
                    {att.type === 'pdf' && <FileText className="w-3.5 h-3.5 text-rose-400" />}
                    {att.type === 'xlsx' && <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />}
                    {att.type === 'image' && <ImageIcon className="w-3.5 h-3.5 text-blue-400" />}
                    {att.type === 'other' && <FileCode className="w-3.5 h-3.5 text-amber-400" />}
                    <span className="font-bold truncate max-w-[180px]">{att.name}</span>
                    <span className="text-[10px] text-slate-400">({(att.size / 1024).toFixed(0)} KB)</span>
                    <button
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="p-0.5 hover:text-rose-400 text-slate-400 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Input Box Card */}
            <div className="relative rounded-2xl border border-[#24382D] bg-[#0E1713] focus-within:border-emerald-500/60 shadow-2xl transition-all">
              <textarea
                ref={textareaRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendPrompt();
                  }
                }}
                rows={2}
                placeholder="اسأل FINARCH AI عن العقود، القوائم المالية، الفواتير، التحليلات، أو أرفق مستنداً..."
                className="w-full p-3.5 pe-24 rounded-2xl bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 outline-none resize-none leading-relaxed"
              />

              {/* Action Buttons inside Input */}
              <div className="absolute end-2.5 bottom-2.5 flex items-center gap-1.5">
                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.png,.jpg,.jpeg"
                  className="hidden"
                />

                {/* Attach File Button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors cursor-pointer"
                  title="إرفاق ملفات (PDF, Word, Excel, صور)"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                {/* Send or Stop Button */}
                {isStreaming ? (
                  <button
                    onClick={handleStopGeneration}
                    className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all cursor-pointer active:scale-95 shadow-md"
                    title="إيقاف التوليد"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                ) : (
                  <button
                    onClick={() => handleSendPrompt()}
                    disabled={!inputText.trim() && attachedFiles.length === 0}
                    className="p-2 rounded-xl bg-gradient-to-tr from-[#176B45] to-[#25A66A] hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed text-white transition-all cursor-pointer active:scale-95 shadow-md"
                    title="إرسال"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Hint footer */}
            <div className="flex items-center justify-between px-2 text-[10px] text-slate-500 font-mono">
              <span>FINARCH AI v2.5 Enterprise Grounded</span>
              <span>Enter للإرسال • Shift + Enter لسطر جديد</span>
            </div>
          </div>
        </div>
      </main>

      {/* ======================================================== */}
      {/* 4. SETTINGS MODAL */}
      {/* ======================================================== */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl border border-[#24382D] bg-[#0E1713] text-white shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#24382D] pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-400" />
                <h3 className="font-black text-sm">إعدادات FINARCH AI</h3>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1.5">عمق الردود والتحليل:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setAiSettings(s => ({ ...s, responseDepth: 'detailed' }))}
                    className={`py-2 px-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      aiSettings.responseDepth === 'detailed'
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-[#24382D] text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    تحليلي مفصل (موصى به)
                  </button>
                  <button
                    onClick={() => setAiSettings(s => ({ ...s, responseDepth: 'concise' }))}
                    className={`py-2 px-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      aiSettings.responseDepth === 'concise'
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-[#24382D] text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    موجز تنفيذي
                  </button>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1.5">نطاق البحث الأرشيفي:</label>
                <select
                  value={aiSettings.searchScope}
                  onChange={(e) => setAiSettings(s => ({ ...s, searchScope: e.target.value as any }))}
                  className="w-full p-2.5 rounded-xl bg-[#080D0B] border border-[#24382D] text-white outline-none focus:border-emerald-500"
                >
                  <option value="all">الأرشيف كاملاً (عقود، قوائم مالية، فواتير، قرارات)</option>
                  <option value="contracts">العقود والاتفاقيات الاستثمارية فقط</option>
                  <option value="financial">القوائم المالية والفواتير فقط</option>
                  <option value="decisions">قرارات مجلس الإدارة والمراسلات فقط</option>
                </select>
              </div>

              <div className="pt-2 border-t border-[#1C2C23]">
                <button
                  onClick={() => {
                    if (window.confirm('هل أنت متأكد من رغبتك في مسح كافة المحادثات السابقة؟')) {
                      setSessions([]);
                      localStorage.removeItem('finarch_ai_conversations_v2');
                      handleNewChat();
                      setIsSettingsOpen(false);
                    }
                  }}
                  className="w-full py-2 px-3 rounded-xl border border-rose-500/40 text-rose-400 hover:bg-rose-500/10 font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>مسح سجل المحادثات بالكامل</span>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#176B45] to-[#25A66A] text-white font-bold text-xs hover:brightness-110 cursor-pointer shadow-md"
              >
                حفظ الإعدادات
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm p-5 rounded-3xl border border-rose-500/40 bg-[#0E1713] text-white shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>تأكيد حذف المحادثة</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              هل أنت متأكد من رغبتك في نقل هذه المحادثة إلى سلة المحذوفات؟ يمكنك استعادتها لاحقاً من سلة المهملات.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={(e) => handleDeleteSession(deleteConfirmId, e)}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                تأكيد الحذف
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2 rounded-xl border border-slate-600 hover:bg-white/10 text-slate-300 font-medium text-xs transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
