import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Snackbar } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import PayNowQR from '../components/PayNowQR';
import { colors, radii, shadows, spacing } from '../theme/tokens';
import { markTaskPaid } from '../services/taskService';

type Route = RouteProp<RootStackParamList, 'PayNow'>;
type Nav = NativeStackNavigationProp<RootStackParamList, 'PayNow'>;

export default function PayNowScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  async function handlePaymentSent() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await markTaskPaid(params.taskId);
      navigation.navigate('Main');
    } catch (e: any) {
      setSnackMsg(e?.message ?? 'Could not confirm payment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.heading}>Task Complete!</Text>
        <Text style={styles.subheading}>
          Please pay {params.recipientName} via PayNow
        </Text>

        <Text style={styles.amount}>${params.amount.toFixed(2)}</Text>
        <Text style={styles.currency}>SGD</Text>

        <View style={styles.qrWrapper}>
          <PayNowQR
            amount={params.amount}
            recipientPhone={params.recipientPhone}
            size={220}
          />
        </View>

        <Text style={styles.hint}>
          Scan this QR code with your banking app (DBS, POSB, OCBC, etc.) to pay
        </Text>

        <View style={styles.logoRow}>
          <Text style={styles.poweredBy}>Powered by</Text>
          <Text style={styles.paynowText}>PayNow</Text>
        </View>
      </View>

      <Button
        mode="contained"
        onPress={handlePaymentSent}
        loading={isSubmitting}
        disabled={isSubmitting}
        buttonColor={colors.primaryDark}
        style={styles.doneBtn}
        labelStyle={styles.doneBtnLabel}
        icon="check"
      >
        Payment Sent — Done
      </Button>

      <Snackbar visible={!!snackMsg} onDismiss={() => setSnackMsg('')} duration={3500}>
        {snackMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: spacing.l,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primaryDark,
    marginBottom: 4,
  },
  subheading: {
    fontSize: 16,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  amount: {
    fontSize: 52,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -1,
  },
  currency: {
    fontSize: 18,
    color: colors.textMuted,
    marginBottom: 24,
  },
  qrWrapper: { marginBottom: 20 },
  hint: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 20,
    marginBottom: 16,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  poweredBy: { fontSize: 13, color: '#9AA9A1' },
  paynowText: { fontSize: 16, fontWeight: '800', color: colors.primaryDark },
  doneBtn: {
    marginTop: 24,
    borderRadius: radii.m,
    paddingVertical: 4,
  },
  doneBtnLabel: { fontSize: 17, fontWeight: '700' },
});
