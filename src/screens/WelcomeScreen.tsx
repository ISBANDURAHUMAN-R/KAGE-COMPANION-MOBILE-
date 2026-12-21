import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CharacterSprite } from '../components/CharacterSprite';
import { requestOverlayPermission } from '../native/floatingCompanion';
import { useCompanionStore } from '../store/useCompanionStore';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

interface WelcomeScreenProps {
  onComplete: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onComplete }) => {
  const { activeCharacterId, setActiveCharacter, updateSetting, refreshOverlayStatus } =
    useCompanionStore();

  const handleFinish = () => {
    updateSetting('first_launch_done', 'true');
    onComplete();
  };

  const handleRequestOverlay = async () => {
    await requestOverlayPermission();
    await refreshOverlayStatus();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.kicker}>KAGE COMPANION</Text>
        <Text style={styles.title}>A shadow that stays with you.</Text>
        <Text style={styles.subtitle}>
          100% offline, privacy-first mobile companion powered by the original KAGE personality,
          mood, dialogue, and relationship engine.
        </Text>

        <View style={styles.preview}>
          <CharacterSprite characterId={activeCharacterId} state="happy" size={180} />
        </View>

        <Text style={styles.sectionLabel}>CHOOSE INITIAL COMPANION</Text>
        <View style={styles.row}>
          {(['kage-chan', 'kage'] as const).map((id) => (
            <Pressable
              key={id}
              onPress={() => setActiveCharacter(id)}
              style={[styles.choice, activeCharacterId === id && styles.choiceActive]}
            >
              <Text style={styles.choiceText}>{id === 'kage' ? 'KAGE' : 'KAGE-CHAN'}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Optional Floating Overlay</Text>
          <Text style={styles.cardBody}>
            Android allows KAGE to float above other apps using SYSTEM_ALERT_WINDOW. You can skip
            this and use KAGE completely inside the app.
          </Text>
          <Pressable style={styles.secondaryBtn} onPress={handleRequestOverlay}>
            <Text style={styles.secondaryBtnText}>Grant Overlay Permission (Optional)</Text>
          </Pressable>
        </View>

        <Pressable style={styles.primaryBtn} onPress={handleFinish}>
          <Text style={styles.primaryBtnText}>Enter KAGE Companion</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgDeep },
  container: { padding: Spacing.xl, alignItems: 'center', gap: Spacing.md },
  kicker: { ...Typography.badge, color: Colors.redPrimary, letterSpacing: 2 },
  title: { ...Typography.display, textAlign: 'center', fontSize: 24 },
  subtitle: { ...Typography.caption, textAlign: 'center', lineHeight: 18 },
  preview: { marginVertical: Spacing.sm },
  sectionLabel: { ...Typography.badge, color: Colors.textSecondary, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', gap: Spacing.md, width: '100%' },
  choice: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.bgCard,
    alignItems: 'center',
  },
  choiceActive: {
    borderColor: Colors.redPrimary,
    backgroundColor: Colors.redSubtle,
  },
  choiceText: { color: Colors.textPrimary, fontWeight: '700', letterSpacing: 1 },
  card: {
    width: '100%',
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardTitle: { ...Typography.subtitle },
  cardBody: { ...Typography.caption, lineHeight: 18 },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.redBorder,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  secondaryBtnText: { color: Colors.redPrimary, fontWeight: '600', fontSize: 13 },
  primaryBtn: {
    width: '100%',
    backgroundColor: Colors.redPrimary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 15, letterSpacing: 0.5 },
});
