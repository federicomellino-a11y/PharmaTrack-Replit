import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useChat } from '@/context/ChatContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Message } from '@/types';

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id, pharmacyName } = useLocalSearchParams<{ id: string; pharmacyName: string }>();
  const { getMessages, sendMessage, markRead } = useChat();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const flatRef = useRef<FlatList<Message>>(null);

  const loadMessages = async () => {
    if (!id) return;
    const msgs = await getMessages(id);
    setMessages(msgs);
  };

  useEffect(() => {
    loadMessages();
    if (id) markRead(id);
  }, [id]);

  // Poll for new messages (simulated replies)
  useEffect(() => {
    const interval = setInterval(loadMessages, 3000);
    return () => clearInterval(interval);
  }, [id]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending || !id) return;
    setSending(true);
    setText('');
    await sendMessage(id, pharmacyName ?? 'Farmacia', trimmed);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await loadMessages();
    setSending(false);
  };

  const reversed = [...messages].reverse();

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
            <Feather name="plus-square" size={16} color={colors.primary} />
          </View>
          <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
            {pharmacyName}
          </Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      {/* Messages */}
      <FlatList<Message>
        ref={flatRef}
        data={reversed}
        keyExtractor={(item) => item.id}
        inverted
        contentContainerStyle={[styles.messageList, { paddingBottom: 16 }]}
        renderItem={({ item }) => (
          <View style={[styles.msgRow, { justifyContent: item.fromUser ? 'flex-end' : 'flex-start' }]}>
            {!item.fromUser && (
              <View style={[styles.avatarSmall, { backgroundColor: colors.accent }]}>
                <Feather name="plus-square" size={12} color={colors.primary} />
              </View>
            )}
            <View
              style={[
                styles.bubble,
                {
                  backgroundColor: item.fromUser ? colors.primary : colors.card,
                  borderColor: item.fromUser ? 'transparent' : colors.border,
                  borderBottomRightRadius: item.fromUser ? 4 : 16,
                  borderBottomLeftRadius: item.fromUser ? 16 : 4,
                },
              ]}
            >
              <Text style={[styles.bubbleText, { color: item.fromUser ? colors.primaryForeground : colors.foreground }]}>
                {item.text}
              </Text>
              <Text style={[styles.bubbleTime, { color: item.fromUser ? colors.primaryForeground + 'BB' : colors.mutedForeground }]}>
                {formatTime(item.timestamp)}
              </Text>
            </View>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Feather name="message-circle" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyChatText, { color: colors.mutedForeground }]}>
              Inizia la conversazione con {pharmacyName}
            </Text>
          </View>
        }
      />

      {/* Input bar */}
      <View
        style={[
          styles.inputBar,
          { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 8) },
        ]}
      >
        <TextInput
          style={[styles.textInput, { color: colors.foreground, backgroundColor: colors.background, borderColor: colors.border }]}
          placeholder="Scrivi un messaggio..."
          placeholderTextColor={colors.mutedForeground}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
          returnKeyType="send"
          blurOnSubmit={false}
          onSubmitEditing={Platform.OS === 'ios' ? handleSend : undefined}
        />
        <TouchableOpacity
          style={[styles.sendBtn, { backgroundColor: text.trim() ? colors.primary : colors.muted }]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
        >
          <Feather name="send" size={18} color={text.trim() ? colors.primaryForeground : colors.mutedForeground} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5 },
  backBtn: { padding: 4 },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12 },
  avatar: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold', flex: 1 },
  messageList: { paddingHorizontal: 16, paddingTop: 12, gap: 8, flexGrow: 1, justifyContent: 'flex-end' },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  avatarSmall: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble: { maxWidth: '75%', padding: 10, paddingHorizontal: 14, borderRadius: 16, borderWidth: 0.5, gap: 2 },
  bubbleText: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  bubbleTime: { fontSize: 10, fontFamily: 'Inter_400Regular', alignSelf: 'flex-end' },
  emptyChat: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyChatText: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 14, paddingTop: 10, borderTopWidth: 0.5 },
  textInput: { flex: 1, borderWidth: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, fontFamily: 'Inter_400Regular', maxHeight: 100 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
