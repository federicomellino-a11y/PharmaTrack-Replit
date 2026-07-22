import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useChat } from '@/context/ChatContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ChatConversation } from '@/types';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffH = diffMs / (1000 * 60 * 60);
  if (diffH < 24) return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
}

export default function ChatListScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { conversations, refresh } = useChat();

  useEffect(() => { refresh(); }, []);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16) }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Messaggi</Text>
      </View>

      <FlatList<ChatConversation>
        data={conversations}
        keyExtractor={(item) => item.pharmacyId}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.row, { borderBottomColor: colors.border, backgroundColor: colors.card }]}
            onPress={() =>
              router.push({
                pathname: '/chat/[id]',
                params: { id: item.pharmacyId, pharmacyName: item.pharmacyName },
              })
            }
            activeOpacity={0.75}
          >
            <View style={[styles.avatar, { backgroundColor: colors.accent }]}>
              <Feather name="plus-square" size={20} color={colors.primary} />
            </View>
            <View style={styles.content}>
              <View style={styles.topLine}>
                <Text style={[styles.name, { color: colors.foreground }]}>{item.pharmacyName}</Text>
                <Text style={[styles.time, { color: colors.mutedForeground }]}>
                  {item.lastMessageTime ? formatTime(item.lastMessageTime) : ''}
                </Text>
              </View>
              <View style={styles.bottomLine}>
                <Text style={[styles.lastMsg, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {item.lastMessage}
                </Text>
                {item.unreadCount > 0 && (
                  <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                    <Text style={styles.badgeText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="message-circle" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Nessun messaggio</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Inizia una conversazione con una farmacia dalla pagina dettaglio.
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  headerTitle: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 0.5, gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  bottomLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  time: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  lastMsg: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1, marginRight: 8 },
  badge: { minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 11, fontFamily: 'Inter_700Bold' },
  empty: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 100, gap: 12 },
  emptyTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 20 },
});
