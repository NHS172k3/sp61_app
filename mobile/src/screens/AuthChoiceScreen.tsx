import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Snackbar, Text } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { colors, radii, shadows, spacing } from '../theme/tokens';

export default function AuthChoiceScreen() {
  const { loginAsDemoUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function login(role: 'requester' | 'helper') {
    setBusy(true);
    try {
      await loginAsDemoUser(role);
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Could not sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>NeighbourTask Demo</Text>
        <Text style={styles.title}>Choose a user</Text>
        <Text style={styles.subtitle}>Use two devices and pick different roles to test full interaction.</Text>

        <Button
          mode="contained"
          style={styles.primaryBtn}
          buttonColor={colors.primaryDark}
          labelStyle={styles.btnLabel}
          disabled={busy}
          loading={busy}
          onPress={() => login('requester')}
          icon="account"
        >
          Continue as Requester
        </Button>

        <Button
          mode="contained"
          style={styles.secondaryBtn}
          buttonColor={colors.info}
          labelStyle={styles.btnLabel}
          disabled={busy}
          loading={busy}
          onPress={() => login('helper')}
          icon="account-wrench"
        >
          Continue as Helper
        </Button>
      </View>

      <Snackbar visible={!!errorMsg} onDismiss={() => setErrorMsg('')} duration={3000}>
        {errorMsg}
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
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    ...shadows.card,
  },
  eyebrow: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: 4,
    fontSize: 30,
    lineHeight: 34,
    color: colors.text,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 8,
    marginBottom: spacing.l,
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 21,
  },
  primaryBtn: {
    borderRadius: radii.m,
    paddingVertical: 5,
    marginBottom: spacing.s,
  },
  secondaryBtn: {
    borderRadius: radii.m,
    paddingVertical: 5,
  },
  btnLabel: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
