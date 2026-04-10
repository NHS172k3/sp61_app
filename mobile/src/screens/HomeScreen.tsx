import React, { useState } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Searchbar, Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTasks } from '../context/TasksContext';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import type { RootStackParamList } from '../types';
import { colors, radii, shadows, spacing } from '../theme/tokens';
import { DEMO_PAYNOW_MOBILE } from '../utils/paynow';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const { tasks, isLoading } = useTasks();
  const { firebaseUser, userProfile } = useAuth();
  const [search, setSearch] = useState('');
  const navigation = useNavigation<Nav>();

  function goToStackScreen(
    screen: 'AddTask' | 'Scan' | 'TaskDetail' | 'PayNow',
    params?:
      | { taskId: string }
      | { amount: number; recipientName: string; recipientPhone: string; taskId?: string }
  ) {
    const parentNav = navigation.getParent();
    if (parentNav) {
      if ((screen === 'TaskDetail' || screen === 'PayNow') && params) {
        parentNav.navigate(screen as never, params as never);
      } else {
        parentNav.navigate(screen as never);
      }
      return;
    }

    if ((screen === 'TaskDetail' || screen === 'PayNow') && params) {
      navigation.navigate(screen, params);
    } else if (screen === 'AddTask' || screen === 'Scan') {
      navigation.navigate(screen);
    }
  }

  const filtered = tasks.filter((t) => {
    const q = search.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.block.toLowerCase().includes(q)
    );
  });

  const activeTasks = filtered.filter((t) => t.status === 'open' || t.status === 'committed');
  const completedToPay = tasks.filter((t) => {
    if (t.status !== 'completed' || t.paidAt) return false;

    const isCreatorById = t.creatorId === firebaseUser?.uid;
    const isCreatorByName =
      !!userProfile?.displayName &&
      !!t.creatorName &&
      userProfile.displayName.trim().toLowerCase() === t.creatorName.trim().toLowerCase();

    return isCreatorById || isCreatorByName;
  });

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>NeighbourTask</Text>
        <Text style={styles.heroTitle}>Find a task near you</Text>
        <Text style={styles.heroSub}>Live tasks from your block and nearby blocks.</Text>
      </View>

      <Searchbar
        placeholder="Search tasks or block..."
        value={search}
        onChangeText={setSearch}
        style={styles.searchbar}
        inputStyle={{ fontSize: 16, color: colors.text }}
        iconColor={colors.primary}
        elevation={0}
      />

      {activeTasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No active tasks found</Text>
          <Text style={styles.emptySubtext}>
            Be the first to post a task for your neighbours!
          </Text>
        </View>
      ) : (
        <FlatList
          data={activeTasks}
          keyExtractor={(item) => item.taskId}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={() => goToStackScreen('TaskDetail', { taskId: item.taskId })}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {completedToPay.length > 0 && (
        <View style={styles.paySection}>
          <Text style={styles.paySectionTitle}>Completed Tasks To Pay</Text>
          {completedToPay.map((task) => (
            <View key={task.taskId} style={styles.payRow}>
              <View style={styles.payInfo}>
                <Text style={styles.payTaskTitle}>{task.title}</Text>
                <Text style={styles.payTaskSub}>Helper: {task.committedUserName ?? 'Neighbour'}</Text>
              </View>
              <Button
                mode="contained"
                compact
                style={styles.payBtn}
                buttonColor={colors.info}
                onPress={() =>
                  goToStackScreen('PayNow', {
                    amount: task.paymentAmount,
                    recipientName: task.committedUserName ?? 'Helper',
                    recipientPhone: DEMO_PAYNOW_MOBILE,
                    taskId: task.taskId,
                  })
                }
              >
                Pay ${task.paymentAmount}
              </Button>
            </View>
          ))}
        </View>
      )}

      <View style={styles.buttonRow}>
        <Button
          mode="contained"
          onPress={() => goToStackScreen('AddTask')}
          style={[styles.btn, { backgroundColor: colors.primaryDark }]}
          labelStyle={styles.btnLabel}
          icon="plus"
        >
          ADD MY TASK
        </Button>
        <Button
          mode="contained"
          onPress={() => goToStackScreen('Scan')}
          style={[styles.btn, { backgroundColor: colors.info }]}
          labelStyle={styles.btnLabel}
          icon="qrcode-scan"
        >
          SCAN
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hero: {
    marginHorizontal: spacing.l,
    marginTop: spacing.m,
    marginBottom: spacing.s,
    borderRadius: radii.l,
    backgroundColor: '#E4F4EC',
    borderWidth: 1,
    borderColor: '#C4DFCF',
    padding: spacing.l,
    ...shadows.soft,
  },
  heroEyebrow: {
    color: colors.primaryDark,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  heroTitle: {
    marginTop: 4,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    color: colors.text,
  },
  heroSub: {
    marginTop: 6,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  searchbar: {
    marginHorizontal: spacing.l,
    marginTop: spacing.s,
    marginBottom: spacing.s,
    borderRadius: radii.m,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  list: { paddingBottom: 18 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 },
  emptySubtext: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
  paySection: {
    marginHorizontal: spacing.l,
    marginBottom: spacing.s,
    backgroundColor: colors.surface,
    borderRadius: radii.l,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.m,
    ...shadows.soft,
  },
  paySectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.s,
  },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  payInfo: { flex: 1, paddingRight: spacing.s },
  payTaskTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  payTaskSub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  payBtn: { borderRadius: radii.m },
  buttonRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.m,
    gap: spacing.s,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  btn: {
    flex: 1,
    borderRadius: radii.m,
  },
  btnLabel: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
    paddingVertical: 3,
  },
});
