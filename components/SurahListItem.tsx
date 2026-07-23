import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SurahMeta } from '../services/quranData';
import { useDownloadStore } from '../store/downloadStore';
import { colors, fonts, radii, spacing } from '../theme/tokens';

interface Props {
  surah: SurahMeta;
  onPress: (surah: SurahMeta) => void;
}

function SurahListItemBase({ surah, onPress }: Props) {
  const isDownloaded = useDownloadStore((s) => surah.number in s.downloaded);

  return (
    <Pressable
      onPress={() => onPress(surah)}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${surah.nameEn}, ${surah.ayahCount} verses, ${surah.revelationType}${isDownloaded ? ', downloaded' : ''}`}
    >
      <View style={styles.number}>
        <Text style={styles.numberText}>{surah.number}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nameEn}>{surah.nameEn}</Text>
        <Text style={styles.meta}>
          {surah.revelationType} · {surah.ayahCount} verses
        </Text>
      </View>
      {isDownloaded ? (
        <Ionicons name="checkmark-circle" size={16} color={colors.accent} style={styles.downloadedBadge} />
      ) : null}
      <Text style={styles.nameAr}>{surah.nameAr}</Text>
    </Pressable>
  );
}

export const SurahListItem = memo(SurahListItemBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 64,
    gap: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.accentMuted,
  },
  number: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: colors.accent,
    fontWeight: '600',
    fontSize: 13,
  },
  info: {
    flex: 1,
  },
  nameEn: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  nameAr: {
    fontFamily: fonts.arabic,
    fontSize: 22,
    color: colors.textPrimary,
  },
  downloadedBadge: {
    marginRight: 2,
  },
});
