import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { apiChat, isApiEnabled } from '@/src/lib/api';
import { getAccessToken } from '@/src/lib/auth';
import { uid } from '@/src/lib/money';
import type { Business, ChatMessage, ChatThread, LanguageCode } from '@/src/types';
import { persistStorage } from './persistStorage';
import { WELCOME_MSG, emptyChatState, seededChatState } from './storeHelpers';

type ChatSessionSlice = {
  language: LanguageCode;
  demoMode: boolean;
  business: Business | null;
  setReplyLanguage: (language: LanguageCode) => void;
};

let getChatSession: () => ChatSessionSlice = () => ({
  language: 'en',
  demoMode: false,
  business: null,
  setReplyLanguage: () => undefined,
});

/** Wire after useAppStore is created to avoid a circular import. */
export function bindChatSession(fn: () => ChatSessionSlice): void {
  getChatSession = fn;
}

type ChatState = {
  chatThreads: ChatThread[];
  activeThreadId: string | null;
  chatMessages: ChatMessage[];
  askChatbot: (
    question: string,
    opts?: {
      replyLanguage?: LanguageCode;
      originalText?: string;
      source?: 'text' | 'voice';
    },
  ) => Promise<void>;
  newChatThread: () => void;
  selectChatThread: (threadId: string) => void;
  deleteChatThread: (threadId: string) => void;
  resetChat: (mode?: 'empty' | 'seeded') => void;
};

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      ...emptyChatState(),

      askChatbot: async (question, opts) => {
        const session = getChatSession();
        const replyLang = opts?.replyLanguage ?? session.language;
        const source = opts?.source ?? 'text';
        const originalText = opts?.originalText?.trim() || undefined;

        if (opts?.replyLanguage && opts.replyLanguage !== session.language) {
          session.setReplyLanguage(opts.replyLanguage);
        }

        const userMsg: ChatMessage = {
          id: uid('chat'),
          role: 'user',
          text: question,
          language: replyLang,
          originalText:
            source === 'voice' &&
            originalText &&
            originalText.toLowerCase() !== question.trim().toLowerCase()
              ? originalText
              : undefined,
          source,
          createdAt: new Date().toISOString(),
        };

        const appendPair = (botMsg: ChatMessage) => {
          const current = get();
          const nextMessages = [...current.chatMessages, userMsg, botMsg];
          const title =
            current.chatMessages.filter((m) => m.role === 'user').length === 0
              ? question.slice(0, 42)
              : undefined;
          set({
            chatMessages: nextMessages,
            chatThreads: current.chatThreads.map((t) =>
              t.id === current.activeThreadId
                ? {
                    ...t,
                    title: title || t.title,
                    updatedAt: botMsg.createdAt,
                    messages: nextMessages,
                  }
                : t,
            ),
          });
        };

        const token = await getAccessToken();
        const useRemote = isApiEnabled() && (session.demoMode || Boolean(token));

        if (useRemote) {
          try {
            const answer = await apiChat(question, replyLang);
            appendPair({
              id: uid('chat'),
              role: 'assistant',
              text: answer.text,
              language: replyLang,
              evidence: answer.evidence,
              createdAt: new Date().toISOString(),
            });
            return;
          } catch (err) {
            appendPair({
              id: uid('chat'),
              role: 'assistant',
              text:
                err instanceof Error
                  ? `I could not reach FreBob API: ${err.message}`
                  : 'I could not reach FreBob API right now.',
              language: replyLang,
              evidence: 'API error',
              createdAt: new Date().toISOString(),
            });
            return;
          }
        }

        appendPair({
          id: uid('chat'),
          role: 'assistant',
          text:
            replyLang === 'pcm'
              ? 'Set EXPO_PUBLIC_API_URL so Bob fit use Gemini on your approved business data. No hardcoded answer dey here.'
              : 'Connect FreBob API (EXPO_PUBLIC_API_URL) so Bob can generate answers with Gemini from your approved business data. Hardcoded replies are disabled.',
          language: replyLang,
          evidence: 'API not configured',
          createdAt: new Date().toISOString(),
        });
      },

      newChatThread: () => {
        const welcome = WELCOME_MSG();
        const id = uid('thread');
        const thread: ChatThread = {
          id,
          title: 'New chat',
          updatedAt: welcome.createdAt,
          messages: [welcome],
        };
        set((state) => ({
          chatThreads: [thread, ...state.chatThreads],
          activeThreadId: id,
          chatMessages: [welcome],
        }));
      },

      selectChatThread: (threadId) => {
        const thread = get().chatThreads.find((t) => t.id === threadId);
        if (!thread) return;
        set({
          activeThreadId: threadId,
          chatMessages: thread.messages,
        });
      },

      deleteChatThread: (threadId) => {
        const state = get();
        const remaining = state.chatThreads.filter((t) => t.id !== threadId);
        if (remaining.length === 0) {
          const welcome = WELCOME_MSG();
          const id = uid('thread');
          set({
            chatThreads: [
              {
                id,
                title: 'New chat',
                updatedAt: welcome.createdAt,
                messages: [welcome],
              },
            ],
            activeThreadId: id,
            chatMessages: [welcome],
          });
          return;
        }
        const switching = state.activeThreadId === threadId;
        const next = remaining[0]!;
        set({
          chatThreads: remaining,
          ...(switching
            ? { activeThreadId: next.id, chatMessages: next.messages }
            : {}),
        });
      },

      resetChat: (mode = 'empty') => {
        set(mode === 'seeded' ? seededChatState() : emptyChatState());
      },
    }),
    {
      name: 'frebob-chat-store',
      storage: createJSONStorage(() => persistStorage),
      partialize: (state) => ({
        chatThreads: state.chatThreads,
        activeThreadId: state.activeThreadId,
        chatMessages: state.chatMessages,
      }),
    },
  ),
);
