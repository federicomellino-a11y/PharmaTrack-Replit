import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function Row({ icon, label, value, colors }: any) {
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Feather name={icon} size={16} color={colors.primary} style={styles.rowIcon} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: colors.foreground }]}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    address: user?.address ?? '',
    city: user?.city ?? '',
  });

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const handleSave = async () => {
    setSaving(true);
    await updateUser(form);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert('Esci', 'Sei sicuro di voler uscire?', [
      { text: 'Annulla', style: 'cancel' },
      {
        text: 'Esci',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16), paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.topBar}>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Profilo</Text>
        <TouchableOpacity onPress={() => setEditing((e) => !e)} style={[styles.editBtn, { backgroundColor: colors.muted }]}>
          <Feather name={editing ? 'x' : 'edit-2'} size={16} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
        <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name}</Text>
        <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
      </View>

      {/* Info / Edit */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {editing ? (
          <>
            {(['name', 'phone', 'address', 'city'] as const).map((key) => (
              <View key={key} style={{ marginBottom: 14 }}>
                <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
                  {key === 'name' ? 'Nome' : key === 'phone' ? 'Telefono' : key === 'address' ? 'Indirizzo' : 'Città'}
                </Text>
                <View style={[styles.inputRow, { borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.input, { color: colors.foreground }]}
                    value={form[key]}
                    onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
                    placeholderTextColor={colors.mutedForeground}
                    placeholder={key === 'name' ? 'Mario Rossi' : ''}
                  />
                </View>
              </View>
            ))}
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: saving ? colors.muted : colors.primary }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color={colors.primaryForeground} />
              ) : (
                <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Salva modifiche</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Row icon="user" label="Nome" value={user?.name} colors={colors} />
            <Row icon="phone" label="Telefono" value={user?.phone} colors={colors} />
            <Row icon="map-pin" label="Indirizzo" value={user?.address} colors={colors} />
            <Row icon="navigation" label="Città" value={user?.city} colors={colors} />
          </>
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutBtn, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Feather name="log-out" size={18} color="#EF4444" />
        <Text style={[styles.logoutText, { color: '#EF4444' }]}>Esci dall'account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  pageTitle: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  editBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  initials: { color: '#fff', fontSize: 28, fontFamily: 'Inter_700Bold' },
  userName: { fontSize: 20, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  userEmail: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 20 },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 12, borderBottomWidth: 0.5, gap: 12 },
  rowIcon: { marginTop: 2 },
  rowLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', marginBottom: 2 },
  rowValue: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  inputLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', marginBottom: 6 },
  inputRow: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 46 },
  input: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', height: '100%' },
  saveBtn: { height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  saveBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52, borderRadius: 14, borderWidth: 1 },
  logoutText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
