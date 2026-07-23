import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ayah } from '../services/quranData';
import { toArabicIndicDigits } from '../services/arabicNumerals';
import { arabicFontSizes, arabicLineHeights, ArabicFontSize, colors, fonts, spacing } from '../theme/tokens';

interface Props {
  ayah: Ayah;
  fontSize: ArabicFontSize;
  isPlaying?: boolean;
}

function AyahRowBase({ ayah, fontSize, isPlaying }: Props) {
  return (
    <View style={[styles.container, isPlaying && styles.containerPlaying]}>
      <Text
        style={[
          styles.text,
          { fontSize: arabicFontSizes[fontSize], lineHeight: arabicLineHeights[fontSize] },
        ]}
      >
        {ayah.text}
        <Text style={styles.verseNumber}> ({toArabicIndicDigits(ayah.numberInSurah)}) </Text>
      </Text>
    </View>
  );
}

export const AyahRow = memo(AyahRowBase);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  containerPlaying: {
    backgroundColor: colors.accentMuted,
  },
  text: {
    fontFamily: fonts.arabic,
    color: colors.textPrimary,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  verseNumber: {
    fontSize: 16,
    color: colors.accent,
  },
});
