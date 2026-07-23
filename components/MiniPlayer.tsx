import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchSurahData } from '../services/quranData';
import { useAudioStore } from '../store/audioStore';
import { colors, spacing } from '../theme/tokens';

const FIRST_SURAH = 1;
const LAST_SURAH = 114;

export function MiniPlayer() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const surah = useAudioStore((s) => s.surah);
  const currentAyahIndex = useAudioStore((s) => s.currentAyahIndex);
  const currentTime = useAudioStore((s) => s.currentTime);
  const duration = useAudioStore((s) => s.duration);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const isBuffering = useAudioStore((s) => s.isBuffering);
  const playSurah = useAudioStore((s) => s.playSurah);
  const togglePlayPause = useAudioStore((s) => s.togglePlayPause);
  const [isSwitching, setIsSwitching] = useState(false);

  if (!surah) return null;

  const progress =
    surah.ayahCount > 0
      ? (currentAyahIndex + (duration > 0 ? currentTime / duration : 0)) / surah.ayahCount
      : 0;

  const skipToSurah = async (targetNumber: number) => {
    if (targetNumber < FIRST_SURAH || targetNumber > LAST_SURAH || isSwitching) return;
    setIsSwitching(true);
    try {
      const data = await fetchSurahData(db, targetNumber);
      if (data.meta) playSurah(data.meta, data.ayahs);
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <Pressable
      onPress={() => router.navigate(`/surah/${surah.number}`)}
      style={[styles.container, { paddingBottom: insets.bottom || spacing.sm }]}
      accessibilityRole="button"
      accessibilityLabel={`Now playing ${surah.nameEn}, open reading view`}
    >
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(1, Math.max(0, progress)) * 100}%` }]} />
      </View>
      <View style={styles.row}>
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {surah.nameEn}
          </Text>
          <Text style={styles.subtitle}>
            Verse {currentAyahIndex + 1} of {surah.ayahCount}
          </Text>
        </View>

        <Pressable
          onPress={() => skipToSurah(surah.number - 1)}
          hitSlop={10}
          disabled={surah.number <= FIRST_SURAH}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Previous surah"
        >
          <Ionicons
            name="play-skip-back"
            size={20}
            color={surah.number <= FIRST_SURAH ? colors.border : colors.textPrimary}
          />
        </Pressable>

        <Pressable
          onPress={togglePlayPause}
          hitSlop={10}
          style={styles.playButton}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause recitation' : 'Play recitation'}
        >
          {isBuffering ? (
            <ActivityIndicator size="small" color={colors.surface} />
          ) : (
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={20} color={colors.surface} />
          )}
        </Pressable>

        <Pressable
          onPress={() => skipToSurah(surah.number + 1)}
          hitSlop={10}
          disabled={surah.number >= LAST_SURAH}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Next surah"
        >
          <Ionicons
            name="play-skip-forward"
            size={20}
            color={surah.number >= LAST_SURAH ? colors.border : colors.textPrimary}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  progressTrack: {
    height: 2,
    backgroundColor: colors.border,
  },
  progressFill: {
    height: 2,
    backgroundColor: colors.accent,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
