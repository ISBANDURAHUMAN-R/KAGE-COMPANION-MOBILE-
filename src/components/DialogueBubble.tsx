import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

interface DialogueBubbleProps {
  speaker: string;
  text: string;
}

export const DialogueBubble: React.FC<DialogueBubbleProps> = ({ speaker, text }) => {
  return (
    <View style={styles.bubble}>
      <Text style={styles.speaker}>{speaker}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.redBorder,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    width: '100%',
  },
  speaker: {
    ...Typography.badge,
    color: Colors.redPrimary,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  text: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
});
