import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface FormState {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  password: string;
}

function InputField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  colors,
}: any) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[regStyles.label, { color: colors.foreground }]}>{label}</Text>
      <View style={[regStyles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.card }]}>
        <Feather name={icon} size={16} color={colors.mutedForeground} style={regStyles.inputIcon} />
        <TextInput
          style={[regStyles.input, { color: colors.foreground }]}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || 'default'}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize || 'sentences'}
        />
      </View>
    </View>
  );
}

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { register } = useAuth();
  const [form, setForm] = useState<FormState>({
    name: '', email: '', phone: '', address: '', city: '', password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof FormState) => (val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    const { name, email, phone, address, city, password } = form;
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Nome, email e password sono obbligatori.');
      return;
    }
    if (password.length < 6) {
      setError('La password deve avere almeno 6 caratteri.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone, address, city, password });
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message ?? 'Errore di registrazione.');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[
          regStyles.container,
          { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 24), paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={regStyles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>

        <Text style={[regStyles.title, { color: colors.foreground }]}>Crea account</Text>
        <Text style={[regStyles.subtitle, { color: colors.mutedForeground }]}>
          Registrati per ricevere farmaci a domicilio
        </Text>

        <View style={regStyles.form}>
          {!!error && (
            <View style={[regStyles.errorBox, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}>
              <Feather name="alert-circle" size={14} color="#EF4444" />
              <Text style={[regStyles.errorText, { color: '#EF4444' }]}>{error}</Text>
            </View>
          )}

          <InputField label="Nome completo *" icon="user" value={form.name} onChangeText={set('name')} placeholder="Mario Rossi" colors={colors} />
          <InputField label="Email *" icon="mail" value={form.email} onChangeText={set('email')} placeholder="mario@email.com" keyboardType="email-address" autoCapitalize="none" colors={colors} />
          <InputField label="Telefono" icon="phone" value={form.phone} onChangeText={set('phone')} placeholder="+39 333 1234567" keyboardType="phone-pad" colors={colors} />
          <InputField label="Indirizzo di consegna" icon="map-pin" value={form.address} onChangeText={set('address')} placeholder="Via Roma 12" colors={colors} />
          <InputField label="Città" icon="navigation" value={form.city} onChangeText={set('city')} placeholder="Milano" colors={colors} />
          <InputField label="Password *" icon="lock" value={form.password} onChangeText={set('password')} placeholder="Min. 6 caratteri" secureTextEntry autoCapitalize="none" colors={colors} />

          <TouchableOpacity
            style={[regStyles.primaryBtn, { backgroundColor: loading ? colors.muted : colors.primary }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[regStyles.primaryBtnText, { color: colors.primaryForeground }]}>
                Crea account
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={[regStyles.linkText, { color: colors.mutedForeground }]}>
            Hai già un account?{' '}
            <Text style={{ color: colors.primary, fontFamily: 'Inter_600SemiBold' }}>Accedi</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const regStyles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24 },
  backBtn: { marginBottom: 20, alignSelf: 'flex-start', padding: 4 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold', marginBottom: 6 },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', marginBottom: 28 },
  form: { width: '100%', maxWidth: 480 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10, borderWidth: 1, marginBottom: 14 },
  errorText: { fontSize: 13, fontFamily: 'Inter_500Medium', flex: 1 },
  label: { fontSize: 13, fontFamily: 'Inter_500Medium', marginBottom: 6 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 50 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  primaryBtn: { height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  primaryBtnText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  linkText: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
});
