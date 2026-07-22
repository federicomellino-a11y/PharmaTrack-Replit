import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ChatConversation, Message } from '@/types';
import { useAuth } from './AuthContext';

const MSGS_KEY = (userId: string, pharmacyId: string) =>
  `@pharmatrack_msgs_${userId}_${pharmacyId}`;
const CONVS_KEY = (userId: string) => `@pharmatrack_convs_${userId}`;

interface ChatContextType {
  conversations: ChatConversation[];
  getMessages: (pharmacyId: string) => Promise<Message[]>;
  sendMessage: (pharmacyId: string, pharmacyName: string, text: string) => Promise<void>;
  markRead: (pharmacyId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);

  const loadConversations = useCallback(async () => {
    if (!user) { setConversations([]); return; }
    const raw = await AsyncStorage.getItem(CONVS_KEY(user.id));
    setConversations(raw ? JSON.parse(raw) : []);
  }, [user]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const saveConversations = useCallback(
    async (updated: ChatConversation[]) => {
      if (!user) return;
      await AsyncStorage.setItem(CONVS_KEY(user.id), JSON.stringify(updated));
      setConversations(updated);
    },
    [user]
  );

  const getMessages = useCallback(
    async (pharmacyId: string): Promise<Message[]> => {
      if (!user) return [];
      const raw = await AsyncStorage.getItem(MSGS_KEY(user.id, pharmacyId));
      return raw ? JSON.parse(raw) : [];
    },
    [user]
  );

  const sendMessage = useCallback(
    async (pharmacyId: string, pharmacyName: string, text: string) => {
      if (!user) return;
      const msgs = await getMessages(pharmacyId);
      const newMsg: Message = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
        pharmacyId,
        text,
        fromUser: true,
        timestamp: new Date().toISOString(),
      };
      const updatedMsgs = [...msgs, newMsg];
      await AsyncStorage.setItem(MSGS_KEY(user.id, pharmacyId), JSON.stringify(updatedMsgs));

      // Update conversations
      const convs = [...conversations];
      const idx = convs.findIndex((c) => c.pharmacyId === pharmacyId);
      const conv: ChatConversation = {
        pharmacyId,
        pharmacyName,
        lastMessage: text,
        lastMessageTime: newMsg.timestamp,
        unreadCount: 0,
      };
      if (idx !== -1) convs[idx] = conv;
      else convs.unshift(conv);
      await saveConversations(convs);

      // Simulate pharmacy reply after 2 seconds
      setTimeout(async () => {
        const replies = [
          'Grazie per il messaggio! La risponderemo a breve.',
          'Ricevuto! Verificheremo la disponibilità.',
          'Certo, siamo a sua disposizione.',
          'Ottimo, provvederemo subito.',
        ];
        const replyText = replies[Math.floor(Math.random() * replies.length)];
        const replyMsg: Message = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 6),
          pharmacyId,
          text: replyText,
          fromUser: false,
          timestamp: new Date().toISOString(),
        };
        const current = await AsyncStorage.getItem(MSGS_KEY(user.id, pharmacyId));
        const currentMsgs: Message[] = current ? JSON.parse(current) : [];
        await AsyncStorage.setItem(
          MSGS_KEY(user.id, pharmacyId),
          JSON.stringify([...currentMsgs, replyMsg])
        );
        // Update unread
        const rawConvs = await AsyncStorage.getItem(CONVS_KEY(user.id));
        const latestConvs: ChatConversation[] = rawConvs ? JSON.parse(rawConvs) : [];
        const cidx = latestConvs.findIndex((c) => c.pharmacyId === pharmacyId);
        if (cidx !== -1) {
          latestConvs[cidx] = {
            ...latestConvs[cidx],
            lastMessage: replyText,
            lastMessageTime: replyMsg.timestamp,
            unreadCount: latestConvs[cidx].unreadCount + 1,
          };
          await AsyncStorage.setItem(CONVS_KEY(user.id), JSON.stringify(latestConvs));
          setConversations(latestConvs);
        }
      }, 2000);
    },
    [user, conversations, getMessages, saveConversations]
  );

  const markRead = useCallback(
    async (pharmacyId: string) => {
      const convs = conversations.map((c) =>
        c.pharmacyId === pharmacyId ? { ...c, unreadCount: 0 } : c
      );
      await saveConversations(convs);
    },
    [conversations, saveConversations]
  );

  return (
    <ChatContext.Provider value={{ conversations, getMessages, sendMessage, markRead, refresh: loadConversations }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextType {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
