import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

interface StatusPillProps {
  label: string;
  value: string;
  accent?: 'red' | 'green' | 'purple' | 'neutral';
}

export const StatusPill: React.FC<StatusPillProps> = ({
  label,
  value,
  accent = 'neutral',
}) => {
  const accentColor =
    accent === 'red'
      ? Colors.redPrimary
      : accent === 'green'
      ? Colors.greenText
      : accent === 'purple'
      ? Colors.purpleAccent
      : Colors.textPrimary;

  return (
    <View style={styles.pill}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minWidth: 92,
  },
  label: {
    ...Typography.badge,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
  },
});
