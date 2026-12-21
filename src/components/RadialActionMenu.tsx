import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '../theme/tokens';
import { InteractionType } from '../types/companion';

interface RadialActionMenuProps {
  onSelect: (action: InteractionType) => void;
}

const ACTIONS: Array<{ id: InteractionType; label: string; icon: string }> = [
  { id: 'pet', label: 'Pet', icon: '✦' },
  { id: 'talk', label: 'Talk', icon: '◈' },
  { id: 'play', label: 'Play', icon: '⚡' },
  { id: 'question', label: 'Ask', icon: '?' },
  { id: 'sleep', label: 'Sleep', icon: '☾' },
  { id: 'dismiss', label: 'Rest', icon: '×' },
];

export const RadialActionMenu: React.FC<RadialActionMenuProps> = ({ onSelect }) => {
  return (
    <View style={styles.grid}>
      {ACTIONS.map((item) => (
        <Pressable
          key={item.id}
          onPress={() => onSelect(item.id)}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          accessibilityRole="button"
          accessibilityLabel={item.label}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={styles.label}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  button: {
    width: '30%',
    minWidth: 94,
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    borderColor: Colors.redPrimary,
    backgroundColor: Colors.redSubtle,
  },
  icon: {
    color: Colors.redPrimary,
    fontSize: 18,
    marginBottom: 4,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
});
