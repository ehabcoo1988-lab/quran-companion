import { useState } from 'react';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkState } from 'expo-network';
import { AyahRow } from '../../components/AyahRow';
import { BasmalaHeader } from '../../components/BasmalaHeader';
import { DownloadButton } from '../../components/DownloadButton';
import { Ayah, useSurah } from '../../services/quranData';
import { useAudioStore } from '../../store/audioStore';
import { useDownloadStore } from '../../store/downloadStore';
import { useSettingsStore } from '../../store/settingsStore';
import { colors, spacing } from '../../theme/tokens';

export default function ReadingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const surahNumber = Number(id);
  const { meta, ayahs, loading } = useSurah(surahNumber);
  const insets = useSafeAreaInsets();
  const arabicFontSize = useSettingsStore((s) => s.arabicFontSize);
  const network = useNetworkState();
  const isDownloaded = useDownloadStore((s) => surahNumber in s.downloaded);
  const [showOfflineNotice, setShowOfflineNotice] = useState(false);

  const playingSurahNumber = useAudioStore((s) => s.surah?.number ?? null);
  const currentAyahIndex = useAudioStore((s) => s.currentAyahIndex);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const isBuffering = useAudioStore((s) => s.isBuffering);
  const playSurah = useAudioStore((s) => s.playSurah);
  const togglePlayPause = useAudioStore((s) => s.togglePlayPause);

  const isThisSurahActive = playingSurahNumber === surahNumber;
  const isThisSurahPlaying = isThisSurahActive && isPlaying;

  const handlePlayPress = () => {
    if (!meta || !ayahs.length) return;

    if (!isThisSurahActive) {
      if (!isDownloaded && network.isConnected === false) {
        setShowOfflineNotice(true);
        return;
      }
      setShowOfflineNotice(false);
      playSurah(meta, ayahs);
    } else {
      togglePlayPause();
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Back to Surah list"
        >
          <Ionicons name="chevron-back" size={26} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText} numberOfLines={1}>
            {meta ? meta.nameEn : ''}
          </Text>
          {meta ? (
            <Text style={styles.headerSubtitle}>
              {meta.revelationType} · {meta.ayahCount} verses
            </Text>
          ) : null}
        </View>
        {ayahs.length > 0 ? <DownloadButton surahNumber={surahNumber} ayahs={ayahs} /> : null}
        <Pressable
          onPress={handlePlayPress}
          hitSlop={12}
          style={styles.playButton}
          accessibilityRole="button"
          accessibilityLabel={isThisSurahPlaying ? 'Pause recitation' : 'Play recitation'}
        >
          {isThisSurahActive && isBuffering ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (
            <Ionicons name={isThisSurahPlaying ? 'pause' : 'play'} size={22} color={colors.accent} />
          )}
        </Pressable>
      </View>

      {showOfflineNotice ? (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color={colors.danger} />
          <Text style={styles.offlineBannerText}>
            No internet connection. Download this surah to listen offline.
          </Text>
        </View>
      ) : null}

      {loading || !meta ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlashList
          data={ayahs}
          keyExtractor={(item: Ayah) => String(item.globalNumber)}
          extraData={[isThisSurahActive ? currentAyahIndex : -1, arabicFontSize]}
          renderItem={({ item, index }: { item: Ayah; index: number }) => (
            <AyahRow ayah={item} fontSize={arabicFontSize} isPlaying={isThisSurahActive && index === currentAyahIndex} />
          )}
          ListHeaderComponent={meta.basmala ? <BasmalaHeader text={meta.basmala} /> : null}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
  },
  headerTitleText: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  playButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.accentMuted,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: '#F7EAE6',
  },
  offlineBannerText: {
    flex: 1,
    fontSize: 12,
    color: colors.danger,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
