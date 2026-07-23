import { StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SurahListItem } from '../../components/SurahListItem';
import { SurahMeta, useSurahList } from '../../services/quranData';
import { colors, spacing } from '../../theme/tokens';

export default function SurahListScreen() {
  const surahs = useSurahList();
  const insets = useSafeAreaInsets();

  const handlePress = (surah: SurahMeta) => {
    router.push(`/surah/${surah.number}`);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Quran Companion</Text>
        <Text style={styles.subtitle}>114 Surahs</Text>
      </View>
      <FlashList
        data={surahs}
        keyExtractor={(item) => String(item.number)}
        renderItem={({ item }) => <SurahListItem surah={item} onPress={handlePress} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.md + 32 + spacing.md,
  },
});
