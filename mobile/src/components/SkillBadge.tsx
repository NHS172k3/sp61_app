import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { colors, radii } from '../theme/tokens';

interface Props {
  label: string;
  selected: boolean;
  onToggle: () => void;
  icon?: string;
}

export default function SkillBadge({ label, selected, onToggle, icon }: Readonly<Props>) {
  return (
    <TouchableOpacity
      style={[styles.badge, selected && styles.selected]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.m,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 6,
    width: '30%',
    minWidth: 96,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: '#EAF6EF',
  },
  icon: {
    fontSize: 26,
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    fontWeight: '700',
  },
  selectedLabel: {
    color: colors.primaryDark,
  },
});
