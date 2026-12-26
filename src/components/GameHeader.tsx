import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { space } from '@/theme';

import { BlockProgress } from './BlockProgress';
import { CloseButton, GemCount } from './GameChrome';

/** Top row of a free game: leave, progress, gems. */
export function GameHeader({
  answered,
  total,
  gems,
}: {
  answered: number;
  total: number;
  gems: number;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <CloseButton to="/games" />
      <BlockProgress
        answered={answered}
        blockSize={total}
        blocks={1}
        label={t('quiz.progressLabel', { current: Math.min(answered + 1, total), total })}
      />
      <GemCount gems={gems} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
});
