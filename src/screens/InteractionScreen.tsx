import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DialogueBubble } from '../components/DialogueBubble';
import { RadialActionMenu } from '../components/RadialActionMenu';
import { useCompanionStore } from '../store/useCompanionStore';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

export const InteractionScreen: React.FC = () => {
  const {
    activeCharacterId,
    lastDialogue,
    recentInteractions,
    interact,
    triggerAutonomousDialogue,
    triggerCrossInteraction,
  } = useCompanionStore();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Interaction & History</Text>

        <DialogueBubble
          speaker={activeCharacterId === 'kage' ? 'KAGE' : 'KAGE-CHAN'}
          text={lastDialogue}
        />

        <RadialActionMenu onSelect={interact} />

        <View style={styles.row}>
          <Pressable style={styles.actionBtn} onPress={triggerAutonomousDialogue}>
            <Text style={styles.actionText}>Autonomous Line</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={triggerCrossInteraction}>
            <Text style={styles.actionText}>Kage ↔ Kage-Chan</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>RECENT INTERACTIONS</Text>
        {recentInteractions.length === 0 ? (
          <Text style={styles.empty}>No interactions recorded yet. Tap an action above!</Text>
        ) : (
          recentInteractions.map((log, idx) => (
            <View key={`${log.id ?? idx}-${log.timestamp}`} style={styles.logCard}>
              <View style={styles.logHeader}>
                <Text style={styles.logType}>
                  {log.character_id.toUpperCase()} • {log.interaction_type.toUpperCase()}
                </Text>
                <Text style={styles.logMood}>
                  {log.mood_before} → {log.mood_after}
                </Text>
              </View>
              <Text style={styles.logText}>{log.dialogue}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgDeep },
  container: { padding: Spacing.lg, gap: Spacing.md },
  title: { ...Typography.title },
  row: { flexDirection: 'row', gap: Spacing.sm },
  actionBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderColor: Colors.redBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm + 2,
    alignItems: 'center',
  },
  actionText: { color: Colors.redPrimary, fontWeight: '600', fontSize: 12 },
  sectionLabel: { ...Typography.badge, color: Colors.textSecondary, marginTop: Spacing.sm },
  empty: { ...Typography.caption, color: Colors.textMuted },
  logCard: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 4,
  },
  logHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  logType: { ...Typography.badge, color: Colors.redPrimary },
  logMood: { ...Typography.badge, color: Colors.textMuted },
  logText: { ...Typography.body, fontSize: 13 },
});
