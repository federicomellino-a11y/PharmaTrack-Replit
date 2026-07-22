import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { Pharmacy } from '@/types';

interface Props {
  pharmacy: Pharmacy;
  onPress: () => void;
}

export function PharmacyCard({ pharmacy, onPress }: Props) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.accent }]}>
          <Feather name="plus-square" size={22} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {pharmacy.name}
          </Text>
          <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
            {pharmacy.address}, {pharmacy.city}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: pharmacy.isOpen ? colors.accent : colors.muted }]}>
          <Text style={[styles.badgeText, { color: pharmacy.isOpen ? colors.primary : colors.mutedForeground }]}>
            {pharmacy.isOpen ? 'Aperta' : 'Chiusa'}
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.bottomRow}>
        <View style={styles.metaItem}>
          <Feather name="star" size={13} color="#F59E0B" />
          <Text style={[styles.metaText, { color: colors.foreground }]}>
            {pharmacy.rating} ({pharmacy.reviewCount})
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="clock" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{pharmacy.deliveryTime}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{pharmacy.distance}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather
            name="package"
            size={13}
            color={pharmacy.deliveryFee === 0 ? colors.primary : colors.mutedForeground}
          />
          <Text
            style={[
              styles.metaText,
              { color: pharmacy.deliveryFee === 0 ? colors.primary : colors.mutedForeground },
            ]}
          >
            {pharmacy.deliveryFee === 0 ? 'Gratuita' : `€${pharmacy.deliveryFee.toFixed(2)}`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
      android: { elevation: 2 },
    }),
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  address: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  divider: { height: 1, marginVertical: 10 },
  bottomRow: { flexDirection: 'row', gap: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
