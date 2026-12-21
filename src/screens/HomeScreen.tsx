import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CharacterSprite } from '../components/CharacterSprite';
import { DialogueBubble } from '../components/DialogueBubble';
import { StatusPill } from '../components/StatusPill';
import { STATE_LABELS } from '../engine/characterStates';
import { useCompanionStore } from '../store/useCompanionStore';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

export const HomeScreen: React.FC = () => {
  const {
    activeCharacterId,
    characters,
    lastDialogue,
    lastAnim,
    overlayRunning,
    settings,
    setActiveCharacter,
    interact,
  } = useCompanionStore();

  const char = characters[activeCharacterId];
  const displayName = activeCharacterId === 'kage' ? 'KAGE' : 'KAGE-CHAN';
  const moodLabel = STATE_LABELS[char?.mood || 'idle'] || (char?.mood ?? 'Idle');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>KAGE COMPANION</Text>
            <Text style={styles.tagline}>A shadow that stays with you.</Text>
          </View>
          <View style={styles.modeBadge}>
            <Text style={styles.modeText}>{(settings.desktop_mode || 'normal').toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.switcher}>
          {(['kage-chan', 'kage'] as const).map((id) => (
            <Pressable
              key={id}
              onPress={() => setActiveCharacter(id)}
              style={[styles.switchTab, activeCharacterId === id && styles.switchTabActive]}
            >
              <Text
                style={[styles.switchText, activeCharacterId === id && styles.switchTextActive]}
              >
                {id === 'kage' ? 'KAGE' : 'KAGE-CHAN'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.heroCard}>
          <CharacterSprite
            characterId={activeCharacterId}
            state={lastAnim}
            scale={char?.scale ?? 1.0}
            size={210}
          />
          <DialogueBubble speaker={displayName} text={lastDialogue} />
        </View>

        <View style={styles.statsRow}>
          <StatusPill label="Mood" value={moodLabel} accent="red" />
          <StatusPill label="Affection" value={`${char?.affection ?? 0}%`} accent="purple" />
          <StatusPill label="Energy" value={`${char?.energy ?? 0}%`} accent="green" />
        </View>

        <View style={styles.quickRow}>
          <Pressable style={styles.quickBtn} onPress={() => interact('pet')}>
            <Text style={styles.quickText}>Pet</Text>
          </Pressable>
          <Pressable style={styles.quickBtn} onPress={() => interact('talk')}>
            <Text style={styles.quickText}>Talk</Text>
          </Pressable>
          <Pressable style={styles.quickBtn} onPress={() => interact('play')}>
            <Text style={styles.quickText}>Play</Text>
          </Pressable>
        </View>

        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Floating Companion</Text>
          <Text style={styles.statusValue}>
            {overlayRunning ? 'ACTIVE OVER APPS' : 'IN-APP MODE'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgDeep },
  container: { padding: Spacing.lg, gap: Spacing.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { ...Typography.title, letterSpacing: 1.2 },
  tagline: { ...Typography.caption, color: Colors.textMuted },
  modeBadge: {
    backgroundColor: Colors.redSubtle,
    borderColor: Colors.redBorder,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  modeText: { ...Typography.badge, color: Colors.redPrimary },
  switcher: { flexDirection: 'row', gap: Spacing.sm },
  switchTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
  },
  switchTabActive: { borderColor: Colors.redPrimary, backgroundColor: Colors.redSubtle },
  switchText: { color: Colors.textSecondary, fontWeight: '600', fontSize: 13 },
  switchTextActive: { color: Colors.textPrimary },
  heroCard: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.md,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.sm },
  quickRow: { flexDirection: 'row', gap: Spacing.sm },
  quickBtn: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderColor: Colors.redBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  quickText: { color: Colors.textPrimary, fontWeight: '700' },
  statusCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  statusTitle: { ...Typography.subtitle, fontSize: 13 },
  statusValue: { ...Typography.badge, color: Colors.textSecondary },
});
