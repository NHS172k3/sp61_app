import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import type { Task } from '../types';
import { colors, radii, shadows, spacing } from '../theme/tokens';

interface Props {
  task: Task;
  onPress: () => void;
}

const STATUS_COLOR: Record<string, string> = {
  open: colors.success,
  committed: colors.warning,
  completed: '#98A6A0',
  paid: colors.primary,
};

const STATUS_LABEL: Record<string, string> = {
  open: 'Available',
  committed: 'Taken',
  completed: 'Done',
  paid: 'Paid',
};

export default function TaskCard({ task, onPress }: Readonly<Props>) {
  const dateLabel = task.scheduledDate
    ? new Date(task.scheduledDate.seconds * 1000).toLocaleDateString('en-SG', {
        day: 'numeric',
        month: 'short',
      })
    : '';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {task.imageUrl ? (
        <Image source={{ uri: task.imageUrl }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>📦</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.block}>{task.block}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {task.title}
        </Text>
        <Text style={styles.meta}>
          {dateLabel || 'No date set'}
        </Text>
        <View style={styles.row}>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[task.status] }]}
          >
            <Text style={styles.statusBadgeText}>{STATUS_LABEL[task.status]}</Text>
          </View>
          <Text style={styles.payment}>${task.paymentAmount}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.l,
    marginHorizontal: spacing.l,
    marginVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
    overflow: 'hidden',
  },
  image: {
    width: 102,
    height: 102,
  },
  placeholder: {
    backgroundColor: '#E9F5EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 32,
  },
  content: {
    flex: 1,
    padding: spacing.m,
    justifyContent: 'space-between',
  },
  block: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDF2EE',
    color: '#5B6B62',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    marginTop: 4,
  },
  meta: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  statusBadge: {
    minHeight: 30,
    borderRadius: 999,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    color: '#fff',
    fontWeight: '700',
  },
  payment: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
  },
});
