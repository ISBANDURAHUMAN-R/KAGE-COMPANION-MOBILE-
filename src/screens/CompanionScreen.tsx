import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CharacterSprite } from '../components/CharacterSprite';
import { DialogueBubble } from '../components/DialogueBubble';
import { RadialActionMenu } from '../components/RadialActionMenu';
import { getStatesForCharacter, STATE_LABELS } from '../engine/characterStates';
import { useCompanionStore } from '../store/useCompanionStore';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

export const CompanionScreen: React.FC = () => {
  const { activeCharacterId, characters, lastDialogue, lastAnim, interact } = useCompanionStore();
  const [selectedState, setSelectedState] = React.useState<string | null>(null);

  const char = characters[activeCharacterId];
  const displayState = selectedState || lastAnim;
  const states = getStatesForCharacter(activeCharacterId);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>
          {activeCharacterId === 'kage' ? 'KAGE' : 'KAGE-CHAN'} —{' '}
          {STATE_LABELS[displayState] || displayState}
        </Text>

        <View style={styles.stage}>
          <CharacterSprite
            characterId={activeCharacterId}
            state={displayState}
            scale={char?.scale ?? 1.0}
            size={240}
          />
        </View>

        <DialogueBubble
          speaker={activeCharacterId === 'kage' ? 'KAGE' : 'KAGE-CHAN'}
          text={lastDialogue}
        />

        <RadialActionMenu
          onSelect={(action) => {
            setSelectedState(null);
            interact(action);
          }}
        />

        <Text style={styles.sectionLabel}>CHARACTER STATES ({states.length})</Text>
        <View style={styles.stateWrap}>
          {states.map((st) => (
            <Pressable
              key={st}
              onPress={() => setSelectedState(st)}
              style={[styles.stateChip, displayState === st && styles.stateChipActive]}
            >
              <Text style={styles.stateChipText}>{STATE_LABELS[st] || st}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgDeep },
  container: { padding: Spacing.lg, gap: Spacing.md },
  title: { ...Typography.title, textAlign: 'center' },
  stage: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  sectionLabel: { ...Typography.badge, color: Colors.textSecondary, marginTop: Spacing.sm },
  stateWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  stateChip: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
  },
  stateChipActive: { borderColor: Colors.redPrimary, backgroundColor: Colors.redSubtle },
  stateChipText: { color: Colors.textSecondary, fontSize: 11, fontWeight: '600' },
});
