import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { MOCK_PHARMACIES } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function PharmacyDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const pharmacy = MOCK_PHARMACIES.find((p) => p.id === id);

  if (!pharmacy) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <Text style={{ color: colors.mutedForeground }}>Farmacia non trovata</Text>
      </View>
    );
  }

  const openPhone = () => Linking.openURL(`tel:${pharmacy.phone}`);
  const openWhatsApp = () => {
    if (!pharmacy.whatsapp) return;
    Linking.openURL(`https://wa.me/${pharmacy.whatsapp}`).catch(() =>
      Alert.alert('WhatsApp', 'WhatsApp non è installato su questo dispositivo.')
    );
  };
  const openMaps = () => {
    const query = encodeURIComponent(`${pharmacy.name}, ${pharmacy.address}, ${pharmacy.city}`);
    const url = Platform.OS === 'ios'
      ? `maps:?q=${query}`
      : `geo:0,0?q=${query}`;
    Linking.openURL(url).catch(() => Linking.openURL(`https://maps.google.com/?q=${query}`));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
          {pharmacy.name}
        </Text>
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={() =>
            router.push({
              pathname: '/chat/[id]',
              params: { id: pharmacy.id, pharmacyName: pharmacy.name },
            })
          }
        >
          <Feather name="message-circle" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.heroIcon, { backgroundColor: colors.accent }]}>
            <Feather name="plus-square" size={36} color={colors.primary} />
          </View>
          <Text style={[styles.heroName, { color: colors.foreground }]}>{pharmacy.name}</Text>

          <View style={styles.ratingRow}>
            <Feather name="star" size={15} color="#F59E0B" />
            <Text style={[styles.ratingText, { color: colors.foreground }]}>
              {pharmacy.rating}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
              ({pharmacy.reviewCount} recensioni)
            </Text>
            <View style={[styles.statusDot, { backgroundColor: pharmacy.isOpen ? '#10B981' : '#EF4444' }]} />
            <Text style={[styles.statusText, { color: pharmacy.isOpen ? '#10B981' : '#EF4444' }]}>
              {pharmacy.isOpen ? 'Aperta' : 'Chiusa'}
            </Text>
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {pharmacy.address}, {pharmacy.city}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="clock" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{pharmacy.openHours}</Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="package" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                Consegna {pharmacy.deliveryFee === 0 ? 'gratuita' : `€${pharmacy.deliveryFee.toFixed(2)}`} · {pharmacy.deliveryTime}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="navigation" size={14} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{pharmacy.distance} da te</Text>
            </View>
          </View>
        </View>

        {/* Action buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={openPhone}>
            <Feather name="phone" size={18} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Chiama</Text>
          </TouchableOpacity>

          {pharmacy.whatsapp && (
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#D1FAE5', borderColor: '#A7F3D0' }]} onPress={openWhatsApp}>
              <Feather name="message-circle" size={18} color="#059669" />
              <Text style={[styles.actionLabel, { color: '#059669' }]}>WhatsApp</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={openMaps}>
            <Feather name="map" size={18} color={colors.primary} />
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Mappa</Text>
          </TouchableOpacity>
        </View>

        {/* Services */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Servizi</Text>
          {pharmacy.services.map((s, i) => (
            <View key={i} style={[styles.serviceRow, { borderTopColor: colors.border }]}>
              <Feather name="check-circle" size={14} color={colors.primary} />
              <Text style={[styles.serviceText, { color: colors.foreground }]}>{s}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
          onPress={() =>
            router.push({ pathname: '/order/new', params: { pharmacyId: pharmacy.id, pharmacyName: pharmacy.name } })
          }
          activeOpacity={0.85}
        >
          <Feather name="send" size={18} color={colors.primaryForeground} />
          <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Richiedi consegna</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: 'Inter_600SemiBold', marginHorizontal: 12 },
  chatBtn: { padding: 4 },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  heroCard: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center' },
  heroIcon: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroName: { fontSize: 20, fontFamily: 'Inter_700Bold', textAlign: 'center', marginBottom: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  ratingText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  reviewCount: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  metaGrid: { width: '100%', gap: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  metaText: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1, lineHeight: 18 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionLabel: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', marginBottom: 12 },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 0.5 },
  serviceText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16, marginTop: 4 },
  ctaBtnText: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
});
