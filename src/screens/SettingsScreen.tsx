import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  requestIgnoreBatteryOptimizations,
  requestOverlayPermission,
} from '../native/floatingCompanion';
import { useCompanionStore } from '../store/useCompanionStore';
import { Colors, Radius, Spacing, Typography } from '../theme/tokens';

const MODES = ['quiet', 'focus', 'normal', 'active'] as const;

export const SettingsScreen: React.FC = () => {
  const {
    activeCharacterId,
    characters,
    settings,
    overlayRunning,
    overlayPermissionGranted,
    updateSetting,
    updateCharacterScale,
    enableOverlay,
    disableOverlay,
    refreshOverlayStatus,
    clearHistory,
  } = useCompanionStore();

  const char = characters[activeCharacterId];
  const scalePct = Math.round((char?.scale ?? 1.0) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Settings</Text>

        {/* 1. General */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. GENERAL</Text>
          <Text style={styles.rowLabel}>Companion Mode</Text>
          <View style={styles.modeRow}>
            {MODES.map((m) => (
              <Pressable
                key={m}
                onPress={() => updateSetting('desktop_mode', m)}
                style={[styles.modeChip, settings.desktop_mode === m && styles.modeChipActive]}
              >
                <Text style={styles.modeChipText}>{m.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 2. Companion */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. COMPANION</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Character Scale ({scalePct}%)</Text>
            <View style={styles.scaleBtns}>
              <Pressable
                style={styles.smallBtn}
                onPress={() => updateCharacterScale(activeCharacterId, (char?.scale ?? 1) - 0.1)}
              >
                <Text style={styles.smallBtnText}>-</Text>
              </Pressable>
              <Pressable
                style={styles.smallBtn}
                onPress={() => updateCharacterScale(activeCharacterId, (char?.scale ?? 1) + 0.1)}
              >
                <Text style={styles.smallBtnText}>+</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Floating Overlay ({overlayRunning ? 'ON' : 'OFF'})</Text>
            <Switch
              value={overlayRunning}
              onValueChange={async (val) => {
                if (val) {
                  if (!overlayPermissionGranted) {
                    await requestOverlayPermission();
                    await refreshOverlayStatus();
                  } else {
                    await enableOverlay();
                  }
                } else {
                  await disableOverlay();
                }
              }}
              thumbColor={overlayRunning ? Colors.redPrimary : Colors.textMuted}
            />
          </View>
        </View>

        {/* 3. Behaviour */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. BEHAVIOUR</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Autonomous Dialogue</Text>
            <Switch
              value={settings.autonomous_dialogue === 'true'}
              onValueChange={(v) => updateSetting('autonomous_dialogue', String(v))}
              thumbColor={Colors.redPrimary}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Cross-Character Interactions</Text>
            <Switch
              value={settings.cross_interactions === 'true'}
              onValueChange={(v) => updateSetting('cross_interactions', String(v))}
              thumbColor={Colors.redPrimary}
            />
          </View>
        </View>

        {/* 4. Audio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. AUDIO</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Sound Effects</Text>
            <Switch
              value={settings.sound_enabled !== 'false'}
              onValueChange={(v) => updateSetting('sound_enabled', String(v))}
              thumbColor={Colors.redPrimary}
            />
          </View>
        </View>

        {/* 5. Startup */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. STARTUP</Text>
          <Pressable style={styles.secondaryBtn} onPress={requestIgnoreBatteryOptimizations}>
            <Text style={styles.secondaryBtnText}>Battery Optimization Settings</Text>
          </Pressable>
        </View>

        {/* 6. Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. PRIVACY</Text>
          <Text style={styles.caption}>
            100% offline. Zero telemetry. All data stored locally in SQLite (kage.sqlite).
          </Text>
          <Pressable style={styles.dangerBtn} onPress={clearHistory}>
            <Text style={styles.dangerBtnText}>Clear Interaction History</Text>
          </Pressable>
        </View>

        {/* 7. About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. ABOUT</Text>
          <Text style={styles.rowLabel}>KAGE COMPANION Mobile v1.0.0</Text>
          <Text style={styles.caption}>A shadow that stays with you.</Text>
          <Text style={styles.caption}>Developer: Isbandu Rahuman R.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgDeep },
  container: { padding: Spacing.lg, gap: Spacing.md },
  title: { ...Typography.title },
  section: {
    backgroundColor: Colors.bgCard,
    borderColor: Colors.borderSubtle,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  sectionTitle: { ...Typography.badge, color: Colors.redPrimary },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { ...Typography.body, fontSize: 13 },
  caption: { ...Typography.caption },
  modeRow: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap' },
  modeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.bgInput,
  },
  modeChipActive: { borderColor: Colors.redPrimary, backgroundColor: Colors.redSubtle },
  modeChipText: { color: Colors.textPrimary, fontSize: 11, fontWeight: '700' },
  scaleBtns: { flexDirection: 'row', gap: Spacing.sm },
  smallBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    backgroundColor: Colors.bgInput,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtnText: { color: Colors.textPrimary, fontSize: 18, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  secondaryBtnText: { color: Colors.textPrimary, fontWeight: '600', fontSize: 13 },
  dangerBtn: {
    backgroundColor: Colors.dangerBg,
    borderColor: Colors.dangerBorder,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  dangerBtnText: { color: Colors.dangerText, fontWeight: '600', fontSize: 13 },
});
