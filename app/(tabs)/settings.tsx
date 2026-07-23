import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSurah } from '../../services/quranData';
import { formatBytes } from '../../services/format';
import { RECITER_NAME } from '../../services/audioSource';
import { useDownloadStore, useTotalDownloadedBytes } from '../../store/downloadStore';
import { useSettingsStore } from '../../store/settingsStore';
import { arabicFontSizes, ArabicFontSize, colors, fonts, radii, spacing } from '../../theme/tokens';

const FONT_SIZE_OPTIONS: { value: ArabicFontSize; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const arabicFontSize = useSettingsStore((s) => s.arabicFontSize);
  const setArabicFontSize = useSettingsStore((s) => s.setArabicFontSize);
  const downloadedCount = useDownloadStore((s) => Object.keys(s.downloaded).length);
  const totalBytes = useTotalDownloadedBytes();
  const deleteAll = useDownloadStore((s) => s.deleteAll);

  // Al-Faatiha's ayah 1 IS the Basmala (unlike other surahs, it's not split
  // into a separate field there) — a short, always-available sample for the
  // font-size preview.
  const { ayahs: sampleAyahs } = useSurah(1);
  const previewText = sampleAyahs[0]?.text;

  const handleClearDownloads = () => {
    if (downloadedCount === 0) return;
    Alert.alert(
      'Clear downloaded audio?',
      `This removes ${formatBytes(totalBytes)} of offline audio across ${downloadedCount} surah${downloadedCount === 1 ? '' : 's'}. You can download them again anytime.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: deleteAll },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Arabic Text Size</Text>
        {previewText ? (
          <Text style={[styles.preview, { fontSize: arabicFontSizes[arabicFontSize] }]}>
            {previewText}
          </Text>
        ) : null}
        <View style={styles.segmentRow}>
          {FONT_SIZE_OPTIONS.map((option) => {
            const isSelected = option.value === arabicFontSize;
            return (
              <Pressable
                key={option.value}
                onPress={() => setArabicFontSize(option.value)}
                style={[styles.segment, isSelected && styles.segmentSelected]}
                accessibilityRole="button"
                accessibilityLabel={`${option.label} Arabic text size`}
                accessibilityState={{ selected: isSelected }}
              >
                <Text style={[styles.segmentLabel, isSelected && styles.segmentLabelSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Downloaded Audio</Text>
        <Text style={styles.storageText}>
          {downloadedCount === 0
            ? 'No surahs downloaded yet'
            : `${formatBytes(totalBytes)} used across ${downloadedCount} surah${downloadedCount === 1 ? '' : 's'}`}
        </Text>
        <Pressable
          onPress={handleClearDownloads}
          disabled={downloadedCount === 0}
          style={[styles.clearButton, downloadedCount === 0 && styles.clearButtonDisabled]}
          accessibilityRole="button"
          accessibilityLabel="Clear all downloaded audio"
        >
          <Text
            style={[styles.clearButtonText, downloadedCount === 0 && styles.clearButtonTextDisabled]}
          >
            Clear Downloaded Audio
          </Text>
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Recitation: {RECITER_NAME}</Text>
        <Text style={styles.footerText}>Text: Uthmani script, alquran.cloud</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  preview: {
    fontFamily: fonts.arabic,
    color: colors.textPrimary,
    textAlign: 'center',
    writingDirection: 'rtl',
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    marginBottom: spacing.sm,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.accent,
  },
  segmentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentLabelSelected: {
    color: colors.surface,
  },
  storageText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  clearButton: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  clearButtonDisabled: {
    opacity: 0.5,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.danger,
  },
  clearButtonTextDisabled: {
    color: colors.textSecondary,
  },
  footer: {
    marginTop: 'auto',
    marginBottom: spacing.lg,
    gap: 2,
  },
  footerText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
