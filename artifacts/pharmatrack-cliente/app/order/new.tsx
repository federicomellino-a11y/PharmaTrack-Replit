import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useOrders } from '@/context/OrdersContext';
import { useAuth } from '@/context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PaymentMethod = 'cash' | 'card';

export default function NewOrderScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { createOrder } = useOrders();
  const { pharmacyId, pharmacyName } = useLocalSearchParams<{
    pharmacyId: string;
    pharmacyName: string;
  }>();

  const [recipientName, setRecipientName] = useState(user?.name ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [city, setCity] = useState(user?.city ?? '');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [prescriptionUri, setPrescriptionUri] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickPrescription = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setPrescriptionUri(result.assets[0].uri);
    }
  };

  const takePrescriptionPhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permesso richiesto', 'Concedi l\'accesso alla fotocamera nelle impostazioni.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      setPrescriptionUri(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!recipientName.trim()) { setError('Inserisci il nome del destinatario.'); return; }
    if (!address.trim()) { setError('Inserisci l\'indirizzo di consegna.'); return; }
    if (!pharmacyId) { setError('Farmacia non selezionata.'); return; }
    setError('');
    setLoading(true);
    try {
      const order = await createOrder({
        pharmacyId,
        pharmacyName: pharmacyName ?? '',
        recipientName: recipientName.trim(),
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim(),
        prescriptionUri,
        paymentMethod: payment,
      });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace(`/order/${order.id}`);
    } catch (e: any) {
      setError('Errore durante la creazione della richiesta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Nuova consegna</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Pharmacy info */}
        <View style={[styles.pharmacyBox, { backgroundColor: colors.accent, borderColor: colors.primary + '40' }]}>
          <Feather name="plus-square" size={18} color={colors.primary} />
          <Text style={[styles.pharmacyName, { color: colors.primary }]}>{pharmacyName}</Text>
        </View>

        {/* Error */}
        {!!error && (
          <View style={[styles.errorBox, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}>
            <Feather name="alert-circle" size={14} color="#EF4444" />
            <Text style={[styles.errorText, { color: '#EF4444' }]}>{error}</Text>
          </View>
        )}

        {/* Form */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Destinatario</Text>
          <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Feather name="user" size={15} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Nome completo"
              placeholderTextColor={colors.mutedForeground}
              value={recipientName}
              onChangeText={setRecipientName}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Indirizzo di consegna</Text>
          <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.card, marginBottom: 10 }]}>
            <Feather name="map-pin" size={15} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Via e numero civico"
              placeholderTextColor={colors.mutedForeground}
              value={address}
              onChangeText={setAddress}
            />
          </View>
          <View style={[styles.inputRow, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Feather name="navigation" size={15} color={colors.mutedForeground} />
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Città"
              placeholderTextColor={colors.mutedForeground}
              value={city}
              onChangeText={setCity}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Note per la farmacia</Text>
          <View style={[styles.textareaRow, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <TextInput
              style={[styles.textarea, { color: colors.foreground }]}
              placeholder="Es. farmaco specifico, urgenza, citofono..."
              placeholderTextColor={colors.mutedForeground}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Prescription */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Ricetta medica</Text>
          {prescriptionUri ? (
            <View style={styles.prescriptionPreview}>
              <Image source={{ uri: prescriptionUri }} style={styles.previewImg} resizeMode="cover" />
              <TouchableOpacity
                style={[styles.removeBtn, { backgroundColor: '#FEE2E2' }]}
                onPress={() => setPrescriptionUri(undefined)}
              >
                <Feather name="x" size={14} color="#EF4444" />
                <Text style={{ color: '#EF4444', fontSize: 13, fontFamily: 'Inter_500Medium' }}>Rimuovi</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.prescriptionBtns}>
              <TouchableOpacity
                style={[styles.prescriptionBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                onPress={takePrescriptionPhoto}
              >
                <Feather name="camera" size={18} color={colors.primary} />
                <Text style={[styles.prescriptionBtnText, { color: colors.foreground }]}>Scatta foto</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.prescriptionBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
                onPress={pickPrescription}
              >
                <Feather name="image" size={18} color={colors.primary} />
                <Text style={[styles.prescriptionBtnText, { color: colors.foreground }]}>Dalla galleria</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Payment */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Metodo di pagamento</Text>
          <View style={styles.paymentRow}>
            {(['cash', 'card'] as const).map((method) => (
              <TouchableOpacity
                key={method}
                style={[
                  styles.paymentBtn,
                  { borderColor: payment === method ? colors.primary : colors.border, backgroundColor: payment === method ? colors.accent : colors.card },
                ]}
                onPress={() => setPayment(method)}
              >
                <Feather
                  name={method === 'cash' ? 'dollar-sign' : 'credit-card'}
                  size={18}
                  color={payment === method ? colors.primary : colors.mutedForeground}
                />
                <Text style={[styles.paymentBtnText, { color: payment === method ? colors.primary : colors.foreground }]}>
                  {method === 'cash' ? 'Contanti' : 'Carta'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: loading ? colors.muted : colors.primary }]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Feather name="send" size={18} color={colors.primaryForeground} />
              <Text style={[styles.submitBtnText, { color: colors.primaryForeground }]}>Invia richiesta</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 0.5 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, fontSize: 17, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 20, gap: 24 },
  pharmacyBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1 },
  pharmacyName: { fontSize: 15, fontFamily: 'Inter_600SemiBold', flex: 1 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, borderWidth: 1 },
  errorText: { fontSize: 13, fontFamily: 'Inter_500Medium', flex: 1 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 50 },
  input: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  textareaRow: { borderWidth: 1, borderRadius: 12, padding: 14, minHeight: 90 },
  textarea: { fontSize: 15, fontFamily: 'Inter_400Regular', flex: 1 },
  prescriptionBtns: { flexDirection: 'row', gap: 10 },
  prescriptionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 12, borderWidth: 1 },
  prescriptionBtnText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  prescriptionPreview: { gap: 8 },
  previewImg: { width: '100%', height: 150, borderRadius: 12 },
  removeBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36, borderRadius: 10 },
  paymentRow: { flexDirection: 'row', gap: 10 },
  paymentBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 52, borderRadius: 14, borderWidth: 1.5 },
  paymentBtnText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16 },
  submitBtnText: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
});
