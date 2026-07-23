import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Ayah } from '../services/quranData';
import { useDownloadStore } from '../store/downloadStore';
import { colors } from '../theme/tokens';

interface Props {
  surahNumber: number;
  ayahs: Ayah[];
}

export function DownloadButton({ surahNumber, ayahs }: Props) {
  const isDownloaded = useDownloadStore((s) => surahNumber in s.downloaded);
  const progress = useDownloadStore((s) => s.downloadProgress[surahNumber]);
  const downloadSurah = useDownloadStore((s) => s.downloadSurah);
  const deleteSurah = useDownloadStore((s) => s.deleteSurah);
  const [isStarting, setIsStarting] = useState(false);

  const isDownloading = progress !== undefined || isStarting;

  const handlePress = async () => {
    if (isDownloading || !ayahs.length) return;

    if (isDownloaded) {
      Alert.alert('Remove downloaded audio?', 'You can download this surah again later.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteSurah(surahNumber) },
      ]);
      return;
    }

    setIsStarting(true);
    try {
      await downloadSurah(surahNumber, ayahs);
    } catch {
      Alert.alert('Download failed', 'Could not download this surah. Check your connection and try again.');
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={12}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={isDownloaded ? 'Downloaded — tap to remove' : 'Download for offline listening'}
    >
      {isDownloading ? (
        <Text style={styles.progressText}>{Math.round((progress ?? 0) * 100)}%</Text>
      ) : (
        <Ionicons
          name={isDownloaded ? 'checkmark-circle' : 'cloud-download-outline'}
          size={22}
          color={isDownloaded ? colors.accent : colors.textSecondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
});
