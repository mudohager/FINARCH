/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: 'pdf' | 'docx' | 'xlsx' | 'image' | 'other';
  dataUrl?: string;
}

export interface AiSourceCitation {
  documentCode: string;
  title: string;
  referenceNumber?: string;
  pageNumber?: number;
  category?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string; // ISO string
  attachments?: AttachedFile[];
  sources?: AiSourceCitation[];
  rating?: 'like' | 'dislike';
  isStreaming?: boolean;
}

export interface ConversationSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AiChatMessage[];
  isPinned: boolean;
  isDeleted: boolean;
  modelUsed?: string;
}

export interface AiSettings {
  responseDepth: 'concise' | 'detailed';
  searchScope: 'all' | 'contracts' | 'financial' | 'decisions';
  temperature: number;
  enableSoundEffects: boolean;
  autoStreaming: boolean;
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  responseDepth: 'detailed',
  searchScope: 'all',
  temperature: 0.2,
  enableSoundEffects: false,
  autoStreaming: true,
};
