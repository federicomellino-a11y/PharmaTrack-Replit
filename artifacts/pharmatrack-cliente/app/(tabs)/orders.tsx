import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useOrders } from '@/context/OrdersContext';
import { OrderCard } from '@/components/OrderCard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Order } from '@/types';

const TABS = ['Attive', 'Completate'] as const;
type TabType = typeof TABS[number];

const ACTIVE_STATUSES = ['da_preparare', 'pronta', 'assigned', 'in_transit'];
const DONE_STATUSES = ['delivered', 'cancelled'];

export default function OrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { orders, loading, refresh } = useOrders();
  const [activeTab, setActiveTab] = useState<TabType>('Attive');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = orders.filter((o) =>
    activeTab === 'Attive'
      ? ACTIVE_STATUSES.includes(o.status)
      : DONE_STATUSES.includes(o.status)
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16) }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Le mie consegne</Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && { borderBottomColor: colors.primary }]}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? colors.primary : colors.mutedForeground },
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList<Order>
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OrderCard order={item} onPress={() => router.push(`/order/${item.id}`)} />
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="package" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {activeTab === 'Attive' ? 'Nessuna consegna attiva' : 'Nessuna consegna completata'}
            </Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              {activeTab === 'Attive'
                ? 'Richiedi una consegna da una farmacia vicina.'
                : 'Le consegne completate appariranno qui.'}
            </Text>
            {activeTab === 'Attive' && (
              <TouchableOpacity
                style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/')}
              >
                <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
                  Trova farmacie
                </Text>
              </TouchableOpacity>
            )}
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
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, marginHorizontal: 20, marginBottom: 16 },
  tab: { flex: 1, paddingBottom: 10, borderBottomWidth: 2, borderBottomColor: 'transparent', alignItems: 'center' },
  tabText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  list: { paddingTop: 8 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  emptySub: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 20 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 24 },
  emptyBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
