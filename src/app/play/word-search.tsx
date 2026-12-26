import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback, RoundSummary } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { Bounce } from '@/components/Motion';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { WordGrid } from '@/components/WordGrid';
import { content } from '@/content/bundle';
import { planConcepts } from '@/features/games/multiple-choice/round';
import {
  buildSearchRound,
  GRID_SIDE,
  isBoardDone,
  isFound,
  markFound,
  searchCandidates,
  searchGrades,
  showNext,
  START_SEARCH,
  wordOn,
  type HiddenWord,
} from '@/features/games/word-search';
import { findCourse, getLanguage } from '@/features/languages';
import { seededRng } from '@/features/quiz/rng';
import type { Grade } from '@/features/srs';
import { playFeedback } from '@/lib/feedback';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadePlayer, useArcadeRound, type ArcadePlayer } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Levels whose words only run across and down. */
const STRAIGHT_LEVELS = 2;

export default function WordSearchScreen() {
  const player = useArcadePlayer();
  const [round, setRound] = useState(0);
  if (!player) return <Redirect href="/" />;
  return <Game key={round} player={player} onPlayAgain={() => setRound((n) => n + 1)} />;
}

function Game({ player, onPlayAgain }: { player: ArcadePlayer; onPlayAgain: () => void }) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  // Shorter on a small phone, so clues and letters fit together; never tiny cells.
  const gridSize = Math.min(
    width - space.lg * 2,
    380,
    Math.max(touchTarget.kid * GRID_SIDE + space.lg, height * 0.46),
  );
  const game = useArcadeRound(player);
  const course = findCourse(player.courseId)!;
  const [boards] = useState(() => {
    const diagonal = course.levels.kid.indexOf(player.level) >= STRAIGHT_LEVELS;
    const deck = loadDeck(player.profileId, player.courseId);
    const queue = planConcepts(deck, game.today, player.words);
    return buildSearchRound(searchCandidates(content, player.courseId, queue), {
      diagonal,
      rng: seededRng(Date.now()),
    });
  });
  const [index, setIndex] = useState(0);
  const [state, setState] = useState(START_SEARCH);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [missed, setMissed] = useState(false);
  useEffect(() => stopSpeaking, []);

  if (game.result) {
    return (
      <RoundSummary
        nickname={player.nickname}
        reward={game.result.reward}
        newLevel={game.result.newLevel}
        correct={grades.filter((g) => g !== 'again').length}
        total={grades.length}
        onPlayAgain={onPlayAgain}
        doneTo="/games"
      />
    );
  }
  const board = boards[index];
  if (!board) return <Redirect href="/" />;

  const done = isBoardDone(board, state);
  const total = boards.reduce((n, b) => n + b.words.length, 0);
  const foundHere = board.words.filter((w) => isFound(state, w.conceptId));
  const say = (word: HiddenWord) =>
    speak(getLanguage(course.targetLang).toLower(word.text), course.targetLang);

  const onLine = (cells: number[]) => {
    const word = wordOn(board, state, cells);
    setMissed(!word);
    if (!word) return playFeedback('wrong');
    const next = markFound(state, word.conceptId);
    setState(next);
    game.answer(word.conceptId, 'good');
    say(word);
    playFeedback(isBoardDone(board, next) ? 'combo3' : 'correct');
  };

  const onShow = () => {
    const next = showNext(board, state);
    const word = board.words.find(
      (w) => next.shown.includes(w.conceptId) && !isFound(state, w.conceptId),
    );
    setState(next);
    setMissed(false);
    if (!word) return;
    game.answer(word.conceptId, 'again');
    say(word);
  };

  const onContinue = () => {
    const all = [...grades, ...searchGrades(board, state)];
    setGrades(all);
    if (index + 1 < boards.length) {
      setIndex(index + 1);
      setState(START_SEARCH);
      setMissed(false);
      return;
    }
    game.finish(all);
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {done ? <GameFeedback text={t('wordSearch.done')} /> : null}
          {!done && missed ? <GameFeedback text={t('wordSearch.tryAgain')} /> : null}
          {done ? (
            <PrimaryButton label={t('common.continue')} onPress={onContinue} />
          ) : (
            <SecondaryButton label={t('wordSearch.show')} onPress={onShow} />
          )}
        </View>
      }
    >
      <GameHeader answered={grades.length + foundHere.length} total={total} gems={game.gems} />
      <ThemedText variant="option" accessibilityRole="header">
        {t(`wordSearch.ask.${course.targetLang}`)}
      </ThemedText>
      <View style={styles.clues}>
        {board.words.map((word) => (
          <Clue key={word.conceptId} word={word} found={isFound(state, word.conceptId)} />
        ))}
      </View>
      <Bounce trigger={done}>
        <WordGrid
          key={index}
          letters={board.letters}
          found={new Set(foundHere.flatMap((w) => w.cells))}
          size={gridSize}
          disabled={done}
          onLine={onLine}
        />
      </Bounce>
    </Screen>
  );
}

/** A clue: picture and native word; found, it gets the word itself and a thicker edge. */
function Clue({ word, found }: { word: HiddenWord; found: boolean }) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={
        found ? t('wordSearch.found', { clue: word.clue, word: word.text }) : word.clue
      }
      style={[
        styles.clue,
        {
          backgroundColor: found ? colors.correct : colors.surface,
          borderColor: found ? colors.accentText : colors.border,
          borderWidth: found ? stroke.thick : stroke.thin,
          borderRadius: radii.sm,
        },
      ]}
    >
      {word.image ? <WordPicture image={word.image} size={CLUE_PICTURE} /> : null}
      <View style={styles.grow}>
        <ThemedText
          color={found ? 'onCorrect' : 'text'}
          numberOfLines={found || word.image ? 1 : 2}
          adjustsFontSizeToFit
        >
          {word.clue}
        </ThemedText>
        {found ? (
          <ThemedText color="onCorrect" numberOfLines={1} adjustsFontSizeToFit>
            {word.text}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const CLUE_PICTURE = 44;

const styles = StyleSheet.create({
  footer: {
    gap: space.md,
  },
  clues: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  clue: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: CLUE_PICTURE + space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  grow: {
    flex: 1,
  },
});
