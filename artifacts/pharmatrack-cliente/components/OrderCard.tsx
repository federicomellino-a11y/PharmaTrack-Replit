import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Order, OrderStatus } from '@/types';

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; icon: string; color: string; bg: string }
> = {
  da_preparare: { label: 'Da preparare', icon: 'clock', color: '#F59E0B', bg: '#FEF3C7' },
  pronta: { label: 'Pronta', icon: 'check-circle', color: '#3B82F6', bg: '#DBEAFE' },
  assigned: { label: 'Fattorino assegnato', icon: 'user', color: '#8B5CF6', bg: '#EDE9FE' },
  in_transit: { label: 'In consegna', icon: 'truck', color: '#10B981', bg: '#D1FAE5' },
  delivered: { label: 'Consegnata', icon: 'check-circle', color: '#059669', bg: '#D1FAE5' },
  cancelled: { label: 'Annullata', icon: 'x-circle', color: '#EF4444', bg: '#FEE2E2' },
};

interface Props {
  order: Order;
  onPress: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function OrderCard({ order, onPress }: Props) {
  const colors = useColors();
  const cfg = STATUS_CONFIG[order.status] ?? STATUS_CONFIG['da_preparare'];

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={[styles.pharmacy, { color: colors.foreground }]} numberOfLines={1}>
            {order.pharmacyName}
          </Text>
          <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
            {order.address}
          </Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {formatDate(order.createdAt)}
          </Text>
        </View>
        <View style={styles.right}>
          <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
            <Feather name={cfg.icon as any} size={12} color={cfg.color} />
            <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
          {order.amount != null && (
            <Text style={[styles.amount, { color: colors.foreground }]}>
              €{order.amount.toFixed(2)}
            </Text>
          )}
        </View>
      </View>
      <Feather
        name="chevron-right"
        size={16}
        color={colors.mutedForeground}
        style={styles.chevron}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 6 },
      android: { elevation: 2 },
    }),
  },
  row: { flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  left: { flex: 1 },
  right: { alignItems: 'flex-end', gap: 6 },
  pharmacy: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginBottom: 3 },
  address: { fontSize: 12, fontFamily: 'Inter_400Regular', marginBottom: 4 },
  date: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  statusText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  amount: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  chevron: { marginLeft: 4 },
});
