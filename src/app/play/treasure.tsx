import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Circle, Path, Rect } from 'react-native-svg';

import { ArcadeHost, ArcadeSummary, useAfter, type ArcadeGameProps } from '@/components/ArcadeGame';
import { ClayCanvas, Gloss } from '@/components/art/clay';
import { WordPicture } from '@/components/art/words/WordPicture';
import { GameFeedback } from '@/components/GameChrome';
import { GameHeader } from '@/components/GameHeader';
import { Burst } from '@/components/mini/Burst';
import { Bounce, Shake } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { PressScale } from '@/components/PressScale';
import { Screen } from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import {
  currentChest,
  hintKey,
  isOpen,
  nextChest,
  startTreasure,
  tryKey,
  wrongKeys,
} from '@/features/games/treasure';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { speak, stopSpeaking } from '@/lib/speech';
import { useArcadeRound } from '@/lib/useArcadeGame';
import { loadDeck } from '@/storage/srs';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';
import { artPalette } from '@/theme/artPalette';

/** The open chest stays in view while the word is heard, in celebrate durations. */
const OPEN_PAUSE = 2.4;
const KEYS_PER_ROW = 6;

export default function TreasureScreen() {
  return <ArcadeHost game={Treasure} />;
}

/** Guess the letters of a word; each right one opens its locks. Wrong ones cost nothing. */
function Treasure({ player, onPlayAgain }: ArcadeGameProps) {
  const { t } = useTranslation();
  const { colors, radii, motion } = useTheme();
  const { width, height } = useWindowDimensions();
  const game = useArcadeRound(player);
  const [round, setRound] = useState(() =>
    startTreasure({
      bundle: content,
      courseId: player.courseId,
      deck: loadDeck(player.profileId, player.courseId),
      today: game.today,
      words: player.words,
      rng: seededRng(Date.now()),
    }),
  );
  const chest = currentChest(round);
  const open = isOpen(round);
  const hint = hintKey(round);
  useEffect(() => stopSpeaking, []);
  useAfter(open, motion.celebrate * OPEN_PAUSE, () => {
    const next = nextChest(round);
    setRound(next);
    if (!currentChest(next)) game.finish(next.grades);
  });

  if (game.result) {
    return (
      <ArcadeSummary
        player={player}
        onPlayAgain={onPlayAgain}
        result={game.result}
        grades={round.grades}
      />
    );
  }
  if (round.chests.length === 0) return <Redirect href="/games" />;
  if (!chest) return null;

  const press = (key: string) => {
    const { state, result } = tryKey(round, key);
    if (result === 'ignored') return;
    setRound(state);
    if (result === 'wrong') return playFeedback('wrong');
    if (result === 'fits') return playFeedback('correct');
    const grade = state.grades.at(-1)!;
    game.answer(chest.conceptId, grade);
    playFeedback((grade === 'good' && comboEvent(trailingRun(state.grades))) || 'complete');
    speak(chest.word, chest.lang);
  };

  const wrong = wrongKeys(round);
  const last = round.tried.at(-1);
  const feedback = open
    ? t('treasure.open', { word: chest.word })
    : hint
      ? t('treasure.hint')
      : last === undefined
        ? null
        : t(wrong.includes(last) ? 'treasure.wrong' : 'treasure.fits', { letter: last });

  const body = Math.min(width - space.xl * 2, 440);
  const lock = Math.min(44, (body - space.xs * (chest.letters.length - 1)) / chest.letters.length);
  const key = (body - space.sm * (KEYS_PER_ROW - 1)) / KEYS_PER_ROW;
  // Smaller chest on a short phone, so the keys stay in view.
  const art = Math.min(190, height * 0.21);
  return (
    <Screen footer={feedback ? <GameFeedback text={feedback} /> : null}>
      <GameHeader answered={round.grades.length} total={round.chests.length} gems={game.gems} />
      <View style={styles.question}>
        {chest.image ? <WordPicture image={chest.image} size={72} /> : null}
        <View style={styles.grow}>
          <ThemedText color="textMuted">{t(`treasure.ask.${chest.lang}`)}</ThemedText>
          <ThemedText
            variant="title"
            color="accentText"
            accessibilityRole="header"
            testID="treasure-clue"
          >
            {chest.clue}
          </ThemedText>
        </View>
      </View>
      <View style={styles.chest}>
        <PopIn key={round.index}>
          <Bounce trigger={open}>
            <Shake trigger={wrong.length}>
              <ChestArt open={open} size={art} />
            </Shake>
          </Bounce>
        </PopIn>
        {open ? <Burst radius={art * 0.75} seed={round.index + 1} /> : null}
      </View>
      <View
        style={styles.locks}
        accessible
        accessibilityLabel={chest.letters
          .map((l) => (round.tried.includes(l) ? l : t('treasure.unknown')))
          .join(', ')}
      >
        {chest.letters.map((letter, i) => {
          const shown = round.tried.includes(letter);
          return (
            <View
              key={i}
              style={[
                styles.lock,
                {
                  width: lock,
                  height: lock * 1.15,
                  borderRadius: radii.sm / 2,
                  backgroundColor: shown ? colors.correct : colors.surfaceShade,
                  borderColor: shown ? colors.accentText : colors.border,
                },
              ]}
            >
              {shown ? (
                <PopIn>
                  <ThemedText variant="option" color="onCorrect">
                    {letter}
                  </ThemedText>
                </PopIn>
              ) : null}
            </View>
          );
        })}
      </View>
      <View style={[styles.keys, { width: body }]}>
        {chest.keys.map((letter) => (
          <Key
            key={letter}
            letter={letter}
            size={key}
            state={
              !round.tried.includes(letter)
                ? letter === hint
                  ? 'hint'
                  : 'free'
                : wrong.includes(letter)
                  ? 'wrong'
                  : 'right'
            }
            disabled={open || round.tried.includes(letter)}
            onPress={() => press(letter)}
          />
        ))}
      </View>
    </Screen>
  );
}

type KeyProps = {
  letter: string;
  size: number;
  state: 'free' | 'hint' | 'right' | 'wrong';
  disabled: boolean;
  onPress: () => void;
};

function Key({ letter, size, state, disabled, onPress }: KeyProps) {
  const { colors, radii, elevation } = useTheme();
  const fill = {
    free: colors.surface,
    hint: colors.highlight,
    right: colors.correct,
    wrong: colors.surfaceShade,
  }[state];
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={letter}
      accessibilityState={{ disabled, selected: state === 'right' }}
      disabled={disabled}
      onPress={onPress}
      style={{ width: size, height: Math.max(size, touchTarget.kid) }}
    >
      <View
        style={[
          styles.key,
          {
            backgroundColor: fill,
            borderColor: state === 'hint' || state === 'right' ? colors.accentText : colors.border,
            borderWidth: state === 'hint' ? stroke.thick : stroke.thin,
            borderRadius: radii.sm,
            boxShadow: disabled ? undefined : (elevation.surface ?? undefined),
            opacity: state === 'wrong' ? dimmedOpacity : 1,
          },
        ]}
      >
        <ThemedText variant="option" color={state === 'right' ? 'onCorrect' : 'text'}>
          {letter}
        </ThemedText>
      </View>
    </PressScale>
  );
}

const CHEST_BOX = { width: 140, height: 110 };

/** A wooden clay chest; open, it shows the river stones the child collects. */
function ChestArt({ open, size }: { open: boolean; size: number }) {
  const { lemon, brown } = artPalette.tones;
  return (
    <ClayCanvas
      box={CHEST_BOX}
      height={size}
      tones={['ginger', 'brown', 'lemon', 'berry', 'sky', 'mint', 'charcoal']}
      shadow={{ cx: 70, cy: 104, rx: 56, ry: 5 }}
    >
      {(fill) => (
        <>
          {open ? (
            <>
              <Path d="M20 44 C18 14 34 4 70 4 C106 4 122 14 120 44 Z" fill={fill('brown')} />
              <Path d="M28 44 C28 20 42 13 70 13 C98 13 112 20 112 44 Z" fill={brown.shade} />
              <Circle cx={44} cy={44} r={13} fill={fill('lemon')} />
              <Circle cx={94} cy={43} r={14} fill={fill('sky')} />
              <Circle cx={69} cy={36} r={16} fill={fill('berry')} />
              <Circle cx={57} cy={50} r={11} fill={fill('mint')} />
              <Circle cx={82} cy={51} r={11} fill={fill('lemon')} />
              <Gloss cx={63} cy={28} rx={5} ry={3} />
              <Gloss cx={39} cy={38} rx={4} ry={2.4} />
              <Gloss cx={88} cy={36} rx={4} ry={2.4} />
            </>
          ) : (
            <>
              <Path d="M16 54 C14 26 30 14 70 14 C110 14 126 26 124 54 Z" fill={fill('ginger')} />
              <Path
                d="M34 18 L30 54 L42 54 L45 15 Z M106 18 L110 54 L98 54 L95 15 Z"
                fill={fill('lemon')}
              />
              <Gloss cx={58} cy={23} rx={13} ry={3.5} rotate={-4} />
            </>
          )}
          <Rect x={15} y={52} width={110} height={52} rx={11} fill={fill('ginger')} />
          <Path
            d="M20 70 H120 M20 87 H120"
            stroke={brown.light}
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.5}
          />
          <Rect x={30} y={52} width={12} height={52} rx={3} fill={fill('lemon')} />
          <Rect x={98} y={52} width={12} height={52} rx={3} fill={fill('lemon')} />
          <Rect x={12} y={48} width={116} height={11} rx={5.5} fill={fill('brown')} />
          {open ? null : (
            <>
              <Path
                d="M61 56 V49 C61 37 79 37 79 49 V56"
                fill="none"
                stroke={lemon.shade}
                strokeWidth={5}
              />
              <Rect x={55} y={54} width={30} height={27} rx={8} fill={fill('lemon')} />
              <Circle cx={70} cy={65} r={4} fill={fill('charcoal')} />
              <Path d="M68 66 H72 L73 75 H67 Z" fill={fill('charcoal')} />
              <Gloss cx={62} cy={60} rx={4} ry={2.4} />
            </>
          )}
        </>
      )}
    </ClayCanvas>
  );
}

const styles = StyleSheet.create({
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
  },
  grow: {
    flex: 1,
  },
  chest: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  locks: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.xs,
  },
  lock: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
  },
  keys: {
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.sm,
  },
  key: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
