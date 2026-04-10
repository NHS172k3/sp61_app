import React, { useEffect, useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Text, Button, Chip, Snackbar } from 'react-native-paper';
import { doc, onSnapshot } from 'firebase/firestore';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { db } from '../firebase/config';
import { commitToTask, completeTask } from '../services/taskService';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList, Task } from '../types';
import { DEMO_PAYNOW_MOBILE } from '../utils/paynow';
import { colors, radii, shadows, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList, 'TaskDetail'>;
type Route = RouteProp<RootStackParamList, 'TaskDetail'>;

const STATUS_COLOR: Record<string, string> = {
  open: colors.success,
  committed: colors.warning,
  completed: '#98A6A0',
  paid: colors.primary,
};

const STATUS_LABEL: Record<string, string> = {
  open: 'Available',
  committed: 'Someone is helping',
  completed: 'Completed',
  paid: 'Paid',
};

export default function TaskDetailScreen() {
  const { params } = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const { firebaseUser, userProfile } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackMsg, setSnackMsg] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'tasks', params.taskId), (snap) => {
      if (snap.exists()) {
        setTask({ taskId: snap.id, ...snap.data() } as Task);
      }
      setLoading(false);
    });
    return unsub;
  }, [params.taskId]);

  async function handleCommit() {
    if (!firebaseUser || !task) return;
    const name = userProfile?.displayName || 'A neighbour';
    setActionLoading(true);
    try {
      await commitToTask(task.taskId, firebaseUser.uid, name);
      setSnackMsg('You have committed to this task!');
    } catch (e: any) {
      setSnackMsg(e.message ?? 'Could not commit. Try again.');
    } finally {
      setActionLoading(false);
    }
  }

  function handlePayNow() {
    if (!task) return;
    navigation.navigate('PayNow', {
      amount: task.paymentAmount,
      recipientName: task.committedUserName ?? 'Helper',
      recipientPhone: DEMO_PAYNOW_MOBILE,
      taskId: task.taskId,
    });
  }

  async function handleComplete() {
    if (!task) return;
    Alert.alert(
      'Mark as Complete?',
      'This will notify the task requester to send payment via PayNow.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setActionLoading(true);
            try {
              await completeTask(task.taskId);
              setSnackMsg('Task marked complete. The requester can now send payment.');
            } catch (e: any) {
              setSnackMsg(e.message ?? 'Could not complete. Try again.');
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.centered}>
        <Text style={{ fontSize: 18, color: colors.textMuted }}>Task not found.</Text>
      </View>
    );
  }

  const dateLabel = task.scheduledDate
    ? new Date(task.scheduledDate.seconds * 1000).toLocaleDateString('en-SG', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  const isCreator =
    firebaseUser?.uid === task.creatorId ||
    (!!userProfile?.displayName &&
      !!task.creatorName &&
      userProfile.displayName.trim().toLowerCase() === task.creatorName.trim().toLowerCase());
  const isCommitted = firebaseUser?.uid === task.committedUserId;

  return (
    <ScrollView style={styles.container}>
      {task.imageUrl ? (
        <Image source={{ uri: task.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ fontSize: 60 }}>📦</Text>
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.infoCard}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{task.title}</Text>
          <Chip
            style={[styles.statusChip, { backgroundColor: STATUS_COLOR[task.status] }]}
            textStyle={styles.statusText}
          >
            {STATUS_LABEL[task.status]}
          </Chip>
        </View>

        {task.description ? (
          <Text style={styles.description}>{task.description}</Text>
        ) : null}

        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📅</Text>
          <Text style={styles.infoText}>{dateLabel}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{task.block}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>💰</Text>
          <Text style={[styles.infoText, styles.payment]}>${task.paymentAmount} SGD</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoIcon}>👤</Text>
          <Text style={styles.infoText}>Posted by {task.creatorName || 'Anonymous'}</Text>
        </View>

        {task.committedUserName && (
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🤝</Text>
            <Text style={styles.infoText}>Helping: {task.committedUserName}</Text>
          </View>
        )}
        </View>

        <View style={styles.actions}>
          {task.status === 'open' && (
            <Button
              mode="contained"
              onPress={handleCommit}
              loading={actionLoading}
              disabled={actionLoading}
              buttonColor={colors.primaryDark}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              icon="handshake"
            >
              {isCreator ? 'ACCEPT THIS TASK (DEMO)' : 'COMMIT TO THIS TASK'}
            </Button>
          )}

          {task.status === 'completed' && isCreator && !task.paidAt && (
            <Button
              mode="contained"
              onPress={handlePayNow}
              loading={actionLoading}
              disabled={actionLoading}
              buttonColor={colors.info}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              icon="cash"
            >
              GO TO PAYMENT
            </Button>
          )}

          {task.status === 'committed' && isCommitted && (
            <Button
              mode="contained"
              onPress={handleComplete}
              loading={actionLoading}
              disabled={actionLoading}
              buttonColor={colors.accent}
              style={styles.actionBtn}
              labelStyle={styles.actionLabel}
              icon="check-circle"
            >
              MARK AS COMPLETE
            </Button>
          )}

          {task.status === 'open' && isCreator && (
            <Text style={styles.waitingText}>
              You can wait for a neighbour, or tap "Accept This Task (Demo)" to continue testing.
            </Text>
          )}

          {task.status === 'completed' && !task.paidAt && (
            <Text style={styles.doneText}>This task has been completed!</Text>
          )}

          {task.status === 'paid' && (
            <Text style={styles.doneText}>Payment has been sent for this task.</Text>
          )}
        </View>
      </View>

      <Snackbar
        visible={!!snackMsg}
        onDismiss={() => setSnackMsg('')}
        duration={3000}
      >
        {snackMsg}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: 240 },
  imagePlaceholder: {
    backgroundColor: '#E9F5EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.l },
  infoCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.l,
    padding: spacing.m,
    ...shadows.soft,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    flexWrap: 'wrap',
    gap: 8,
  },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, flex: 1 },
  statusChip: {},
  statusText: { color: '#fff', fontWeight: '700' },
  description: {
    fontSize: 16,
    color: colors.textMuted,
    lineHeight: 24,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoIcon: { fontSize: 20, marginRight: 10, width: 28 },
  infoText: { fontSize: 17, color: colors.text },
  payment: { fontWeight: '800', color: colors.primary, fontSize: 22 },
  actions: { marginTop: 18 },
  actionBtn: { borderRadius: radii.m, paddingVertical: 6, marginBottom: 10 },
  actionLabel: { fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },
  waitingText: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  doneText: {
    fontSize: 18,
    color: colors.success,
    textAlign: 'center',
    fontWeight: '800',
  },
});
