import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useColors } from '@/hooks/useColors';
import { useOrders } from '@/context/OrdersContext';
import { DeliveryTracker } from '@/components/DeliveryTracker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOCK_PHARMACIES } from '@/types';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrderDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getOrder } = useOrders();
  const order = getOrder(id ?? '');
  const pharmacy = MOCK_PHARMACIES.find((p) => p.id === order?.pharmacyId);

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.mutedForeground }}>Consegna non trovata</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={{ color: colors.primary, fontFamily: 'Inter_600SemiBold' }}>Torna indietro</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Dettaglio consegna</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Tracking */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Stato consegna</Text>
          <DeliveryTracker status={order.status} updatedAt={order.updatedAt} />
        </View>

        {/* Order info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Informazioni</Text>
          <InfoRow label="Farmacia" value={order.pharmacyName} icon="plus-square" colors={colors} />
          <InfoRow label="Destinatario" value={order.recipientName} icon="user" colors={colors} />
          <InfoRow label="Indirizzo" value={`${order.address}${order.city ? `, ${order.city}` : ''}`} icon="map-pin" colors={colors} />
          <InfoRow label="Pagamento" value={order.paymentMethod === 'cash' ? 'Contanti alla consegna' : 'Carta'} icon="credit-card" colors={colors} />
          {order.amount != null && (
            <InfoRow label="Importo" value={`€${order.amount.toFixed(2)}`} icon="dollar-sign" colors={colors} />
          )}
          {order.notes ? <InfoRow label="Note" value={order.notes} icon="file-text" colors={colors} /> : null}
          <InfoRow label="Richiesto il" value={formatDate(order.createdAt)} icon="calendar" colors={colors} />
        </View>

        {/* Driver */}
        {order.driverName && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Fattorino</Text>
            <InfoRow label="Nome" value={order.driverName} icon="user" colors={colors} />
            {order.driverPhone && (
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${order.driverPhone}`)}>
                <InfoRow label="Telefono" value={order.driverPhone} icon="phone" colors={colors} pressable />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Pharmacy contact */}
        {pharmacy && (
          <View style={styles.contactRow}>
            <TouchableOpacity
              style={[styles.contactBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => Linking.openURL(`tel:${pharmacy.phone}`)}
            >
              <Feather name="phone" size={18} color={colors.primary} />
              <Text style={[styles.contactBtnText, { color: colors.foreground }]}>Chiama farmacia</Text>
            </TouchableOpacity>
            {pharmacy.whatsapp && (
              <TouchableOpacity
                style={[styles.contactBtn, { backgroundColor: '#D1FAE5', borderColor: '#A7F3D0' }]}
                onPress={() => Linking.openURL(`https://wa.me/${pharmacy.whatsapp}`)}
              >
                <Feather name="message-circle" size={18} color="#059669" />
                <Text style={[styles.contactBtnText, { color: '#059669' }]}>WhatsApp</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value, icon, colors, pressable }: any) {
  return (
    <View style={[styles.infoRow, { borderTopColor: colors.border }]}>
      <Feather name={icon} size={14} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: pressable ? colors.primary : colors.foreground }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
  card: { borderRadius: 14, borderWidth: 1, padding: 16 },
  cardTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10, borderTopWidth: 0.5 },
  infoLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', marginBottom: 2 },
  infoValue: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  contactRow: { flexDirection: 'row', gap: 10 },
  contactBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 14, borderWidth: 1 },
  contactBtnText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
});
