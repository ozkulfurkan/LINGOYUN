import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Bounce, Shake } from '@/components/Motion';
import { PressScale } from '@/components/PressScale';
import { ThemedText } from '@/components/ThemedText';
import {
  isSpelled,
  showHint,
  spellHint,
  startSpell,
  tapLetter,
  type ChoiceState,
} from '@/features/games/mini';
import type { LanguageCode } from '@/features/languages';
import { seededRng } from '@/features/quiz/rng';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

import { PictureCard } from './MiniParts';

// The two letter games for children who have started to read (LNG-61).

type TileState = 'idle' | 'wrong' | 'hint' | 'right' | 'used';

/** A big clay letter to tap. */
function LetterTile({
  letter,
  state,
  size,
  disabled,
  onPress,
}: {
  letter: string;
  state: TileState;
  size: number;
  disabled: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const marked = state === 'hint' || state === 'right';
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t('letters.tile', { letter })}
      accessibilityHint={state === 'hint' ? t('letters.hintLabel') : undefined}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          // A used tile keeps its place so the others do not jump around.
          opacity: state === 'used' ? dimmedOpacity / 4 : state === 'wrong' ? dimmedOpacity : 1,
          backgroundColor:
            state === 'right'
              ? colors.correct
              : state === 'hint'
                ? colors.highlight
                : colors.surface,
          borderColor: marked ? colors.accentText : colors.border,
          borderWidth: marked ? stroke.thick : stroke.thin,
          borderRadius: radii.md,
          boxShadow: state === 'used' ? undefined : (elevation.surface ?? undefined),
        },
      ]}
    >
      <ThemedText variant="title">{letter}</ThemedText>
    </PressScale>
  );
}

/** An empty or filled place in the written word. */
function LetterBox({ letter, size, solved }: { letter: string; size: number; solved: boolean }) {
  const { colors, radii } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          backgroundColor: solved ? colors.correct : letter ? colors.surface : colors.backgroundAlt,
          borderColor: letter ? colors.accentText : colors.textMuted,
          borderStyle: letter ? 'solid' : 'dashed',
          borderWidth: stroke.thick,
          borderRadius: radii.sm,
        },
      ]}
    >
      <ThemedText variant="title">{letter}</ThemedText>
    </View>
  );
}

function usePictureSize() {
  const { width, height } = useWindowDimensions();
  return Math.min(width - space.xl * 2, height * 0.2, 190);
}

type LetterProps = {
  word: string;
  letters: string[];
  /** The missing letter. */
  right: string;
  choice: ChoiceState;
  image: string | undefined;
  label: string;
  onPick: (letter: string) => void;
};

/** A picture and its word without the first letter: which one is missing? */
export function LetterGame({ word, letters, right, choice, image, label, onPick }: LetterProps) {
  const picture = usePictureSize();
  const { width } = useWindowDimensions();
  // All three side by side, on a small phone too.
  const size = Math.min((width - space.xl * 2 - space.lg * 2) / 3, touchTarget.mini * 1.3);
  const { solved } = choice;
  return (
    <View style={styles.game}>
      <Bounce trigger={solved}>
        <PictureCard
          image={image}
          label={label}
          size={picture}
          state={solved ? 'right' : 'idle'}
          disabled
          onPress={() => undefined}
        />
      </Bounce>
      <View style={styles.word} accessible accessibilityLabel={word} testID={`letter:${right}`}>
        <LetterBox
          letter={solved ? [...word][0] : ''}
          size={touchTarget.mini * 0.85}
          solved={solved}
        />
        <ThemedText variant="title" numberOfLines={1} adjustsFontSizeToFit style={styles.rest}>
          {[...word].slice(1).join('')}
        </ThemedText>
      </View>
      <View style={styles.row}>
        {letters.map((letter) => (
          <Shake
            key={letter}
            trigger={choice.wrong.includes(letter) ? choice.wrong.indexOf(letter) + 1 : 0}
          >
            <LetterTile
              letter={letter}
              size={size}
              state={
                solved && letter === right
                  ? 'right'
                  : choice.wrong.includes(letter)
                    ? 'wrong'
                    : showHint(choice) && letter === right
                      ? 'hint'
                      : 'idle'
              }
              disabled={solved}
              onPress={() => onPick(letter)}
            />
          </Shake>
        ))}
      </View>
    </View>
  );
}

type SpellProps = {
  word: string;
  language: LanguageCode;
  image: string | undefined;
  label: string;
  onPlaced: () => void;
  onWrong: () => void;
  onSolved: () => void;
};

/** Hear a short word, tap its letters in order. */
export function SpellGame({
  word,
  language,
  image,
  label,
  onPlaced,
  onWrong,
  onSolved,
}: SpellProps) {
  const picture = usePictureSize();
  const { width } = useWindowDimensions();
  const [state, setState] = useState(() => startSpell(word, language, seededRng(Date.now())));
  const solved = isSpelled(state);
  const hint = spellHint(state);
  const box = Math.min(
    (width - space.xl * 2 - space.sm * (state.letters.length - 1)) / state.letters.length,
    touchTarget.mini,
  );

  const tap = (id: number) => {
    const { state: next, result } = tapLetter(state, id);
    if (result === 'ignored') return;
    setState(next);
    if (result === 'wrong') onWrong();
    else if (result === 'placed') onPlaced();
    else onSolved();
  };

  return (
    <View style={styles.game}>
      <Bounce trigger={solved}>
        <PictureCard
          image={image}
          label={label}
          size={picture}
          state={solved ? 'right' : 'idle'}
          disabled
          onPress={() => undefined}
        />
      </Bounce>
      <View style={styles.word} testID={`spell:${state.letters.join('')}`}>
        {state.letters.map((letter, i) => (
          <LetterBox
            key={i}
            letter={i < state.placed.length ? letter : ''}
            size={box}
            solved={solved}
          />
        ))}
      </View>
      {/* Four or five letters stand in two rows of about the same length. */}
      <View
        style={[
          styles.row,
          state.tiles.length > 3 && {
            maxWidth:
              Math.ceil(state.tiles.length / 2) * (touchTarget.mini + space.lg) + stroke.thin,
          },
        ]}
      >
        {state.tiles.map((tile) => {
          const used = state.placed.includes(tile.id);
          const missed = state.wrong.indexOf(tile.id);
          return (
            <Shake key={tile.id} trigger={missed + 1}>
              <LetterTile
                letter={tile.letter}
                size={touchTarget.mini}
                state={used ? 'used' : tile.id === hint ? 'hint' : missed >= 0 ? 'wrong' : 'idle'}
                disabled={used || solved}
                onPress={() => tap(tile.id)}
              />
            </Shake>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  game: {
    alignItems: 'center',
    gap: space.lg,
  },
  word: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  rest: {
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
