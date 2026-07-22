import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import type { OrderStatus } from '@/types';

const STEPS: Array<{ status: OrderStatus; label: string; icon: string; sub: string }> = [
  { status: 'da_preparare', label: 'Ricevuta', icon: 'file-text', sub: 'Ordine in preparazione' },
  { status: 'pronta', label: 'Pronta', icon: 'check-circle', sub: 'Pronta per il ritiro' },
  { status: 'in_transit', label: 'In consegna', icon: 'truck', sub: 'Il fattorino è in viaggio' },
  { status: 'delivered', label: 'Consegnata', icon: 'home', sub: 'Ordine consegnato' },
];

const STATUS_ORDER: OrderStatus[] = ['da_preparare', 'pronta', 'assigned', 'in_transit', 'delivered'];

function getStepIndex(status: OrderStatus): number {
  if (status === 'assigned') return 2; // map to in_transit step
  return STATUS_ORDER.indexOf(status);
}

interface Props {
  status: OrderStatus;
  updatedAt: string;
}

export function DeliveryTracker({ status, updatedAt }: Props) {
  const colors = useColors();
  const activeStepOrder = getStepIndex(status);
  // Map steps
  const displaySteps = STEPS.map((s, i) => {
    const stepOrder = getStepIndex(s.status);
    const isDone = activeStepOrder > stepOrder;
    const isActive = activeStepOrder === stepOrder || (s.status === 'in_transit' && status === 'assigned');
    return { ...s, isDone, isActive };
  });

  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <View style={[styles.cancelBox, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}>
        <Feather name="x-circle" size={24} color="#EF4444" />
        <Text style={[styles.cancelText, { color: '#EF4444' }]}>Consegna annullata</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {displaySteps.map((step, index) => (
        <View key={step.status} style={styles.stepRow}>
          <View style={styles.stepLeft}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: step.isDone || step.isActive ? colors.primary : colors.muted,
                  borderColor: step.isDone || step.isActive ? colors.primary : colors.border,
                },
              ]}
            >
              <Feather
                name={step.isDone ? 'check' : (step.icon as any)}
                size={14}
                color={step.isDone || step.isActive ? colors.primaryForeground : colors.mutedForeground}
              />
            </View>
            {index < displaySteps.length - 1 && (
              <View
                style={[
                  styles.line,
                  { backgroundColor: step.isDone ? colors.primary : colors.border },
                ]}
              />
            )}
          </View>
          <View style={styles.stepContent}>
            <Text
              style={[
                styles.stepLabel,
                {
                  color: step.isActive ? colors.primary : step.isDone ? colors.foreground : colors.mutedForeground,
                  fontFamily: step.isActive ? 'Inter_600SemiBold' : 'Inter_400Regular',
                },
              ]}
            >
              {step.label}
            </Text>
            {step.isActive && (
              <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>{step.sub}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 52 },
  stepLeft: { alignItems: 'center', width: 36 },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: { width: 2, flex: 1, minHeight: 20, marginVertical: 2 },
  stepContent: { flex: 1, paddingLeft: 12, paddingBottom: 12, justifyContent: 'center' },
  stepLabel: { fontSize: 14 },
  stepSub: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  cancelBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  cancelText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
