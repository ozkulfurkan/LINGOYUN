import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

import { WordPicture } from '@/components/art/words/WordPicture';
import { CloseIcon } from '@/components/illustrations';
import { CardFace } from '@/components/CardFace';
import { PressScale } from '@/components/PressScale';
import { ThemedText } from '@/components/ThemedText';
import { artPalette } from '@/theme/artPalette';
import { dimmedOpacity, space, stroke, touchTarget, useTheme } from '@/theme';

import { ClayCanvas, Gloss } from '../art/clay';

/** Hold this long to leave a game: a stray tap must not end a child's session (kids-ux). */
export const EXIT_HOLD_MS = 700;

export type PictureState = 'idle' | 'right' | 'wrong' | 'hint';

type PictureCardProps = {
  image: string | undefined;
  /** Spoken by screen readers: the word in the UI language. */
  label: string;
  size: number;
  state?: PictureState;
  disabled?: boolean;
  /** Show only the picture's shadow shape ("find the shadow"). */
  silhouette?: boolean;
  /** The written word under the picture, for children who have started to read. */
  caption?: string;
  onPress: () => void;
};

/**
 * A big clay card holding one word picture. Right shows mint with a thick
 * border, a miss goes soft and faded, the hint glows lemon: never colour alone
 * (border width and opacity change too).
 */
export function PictureCard({
  image,
  label,
  size,
  state = 'idle',
  disabled = false,
  silhouette = false,
  caption,
  onPress,
}: PictureCardProps) {
  const { colors, radii, elevation } = useTheme();
  const background =
    state === 'right' ? colors.correct : state === 'hint' ? colors.highlight : colors.surface;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: state === 'right' }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.card,
        {
          width: size,
          height: size,
          borderRadius: radii.lg,
          opacity: state === 'wrong' ? dimmedOpacity : 1,
        },
      ]}
    >
      <CardFace
        backgroundColor={background}
        borderColor={state === 'idle' || state === 'wrong' ? colors.border : colors.accentText}
        borderWidth={state === 'idle' || state === 'wrong' ? stroke.thin : stroke.thick}
        borderRadius={radii.lg}
        boxShadow={
          state === 'right' ? (elevation.correct ?? undefined) : (elevation.surface ?? undefined)
        }
      />
      <WordPicture image={image} size={size * (caption ? 0.64 : 0.8)} silhouette={silhouette} />
      {caption ? <Caption text={caption} width={size - space.md} /> : null}
    </PressScale>
  );
}

/** The written word under a picture. */
function Caption({ text, width }: { text: string; width: number }) {
  return (
    <ThemedText
      variant="option"
      numberOfLines={1}
      adjustsFontSizeToFit
      style={[styles.caption, { maxWidth: width }]}
    >
      {text}
    </ThemedText>
  );
}

type WordCardProps = {
  /** The written word (target language); also what screen readers say. */
  word: string;
  width: number;
  state?: PictureState;
  /** Tapped once: read out and waiting for a second tap to answer. */
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/**
 * A big clay card with one written word, for "find the word". Same states as
 * PictureCard; a selected card gets a thick border and grows a little.
 */
export function WordCard({
  word,
  width,
  state = 'idle',
  selected = false,
  disabled = false,
  onPress,
}: WordCardProps) {
  const { colors, radii, elevation } = useTheme();
  const marked = selected || state === 'right' || state === 'hint';
  const background =
    state === 'right' ? colors.correct : state === 'hint' ? colors.highlight : colors.surface;
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={word}
      accessibilityState={{ disabled, selected: selected || state === 'right' }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.wordCard,
        {
          width,
          borderRadius: radii.lg,
          opacity: state === 'wrong' ? dimmedOpacity : 1,
          transform: [{ scale: selected && state === 'idle' ? 1.05 : 1 }],
        },
      ]}
    >
      <CardFace
        backgroundColor={background}
        borderColor={marked ? colors.accentText : colors.border}
        borderWidth={marked ? stroke.thick : stroke.thin}
        borderRadius={radii.lg}
        boxShadow={
          state === 'right' ? (elevation.correct ?? undefined) : (elevation.surface ?? undefined)
        }
      />
      <ThemedText
        variant="title"
        // Two words may take two lines; one word gets smaller instead of breaking.
        numberOfLines={word.includes(' ') ? 2 : 1}
        adjustsFontSizeToFit
        style={styles.wordText}
      >
        {word}
      </ThemedText>
    </PressScale>
  );
}

/** A woven clay basket; children drop the asked picture into it. */
export function Basket({ size, children }: { size: number; children?: ReactNode }) {
  const { t } = useTranslation();
  const height = size * 0.62;
  return (
    <View accessible accessibilityLabel={t('mini.basketLabel')} style={{ width: size, height }}>
      <ClayCanvas box={{ width: 100, height: 62 }} height={height} tones={['ginger', 'brown']}>
        {(fill) => (
          <G>
            <Ellipse
              cx={50}
              cy={58}
              rx={40}
              ry={3.5}
              fill={artPalette.shadow}
              opacity={artPalette.shadowOpacity}
            />
            <Path
              d="M14 22 C14 4 86 4 86 22"
              fill="none"
              stroke={artPalette.tones.brown.face}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <Path
              d="M8 24 L92 24 L84 56 C84 58 82 59 80 59 L20 59 C18 59 16 58 16 56 Z"
              fill={fill('ginger')}
            />
            {[34, 44].map((y) => (
              <Path
                key={y}
                d={`M12 ${y} L88 ${y}`}
                stroke={artPalette.tones.ginger.shade}
                strokeWidth={2.2}
                opacity={0.6}
              />
            ))}
            {[28, 42, 58, 72].map((x) => (
              <Path
                key={x}
                d={`M${x} 26 L${x - 2} 57`}
                stroke={artPalette.tones.ginger.shade}
                strokeWidth={2.2}
                opacity={0.5}
              />
            ))}
            <Rect x={6} y={21} width={88} height={7} rx={3.5} fill={fill('brown')} />
            <Gloss cx={22} cy={30} rx={7} ry={3} opacity={0.4} />
          </G>
        )}
      </ClayCanvas>
      {children ? <View style={styles.inBasket}>{children}</View> : null}
    </View>
  );
}

type MemoryCardProps = {
  image: string | undefined;
  /** The written word, for children who have started to read. */
  caption?: string;
  faceUp: boolean;
  matched: boolean;
  label: string;
  size: number;
  onPress: () => void;
};

/** A memory card: clay back with a star when face down, the picture when face up. */
export function MemoryCardView({
  image,
  caption,
  faceUp,
  matched,
  label,
  size,
  onPress,
}: MemoryCardProps) {
  const { colors, radii, elevation } = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: matched, selected: faceUp }}
      disabled={matched}
      onPress={onPress}
      style={[
        styles.card,
        {
          width: size,
          height: size,
          backgroundColor: matched ? colors.correct : faceUp ? colors.surface : colors.info,
          borderColor: matched ? colors.accentText : colors.border,
          borderWidth: matched ? stroke.thick : stroke.thin,
          borderRadius: radii.md,
          boxShadow: elevation.surface ?? undefined,
        },
      ]}
    >
      {faceUp ? (
        <>
          <WordPicture image={image} size={size * (caption ? 0.62 : 0.8)} />
          {caption ? <Caption text={caption} width={size - space.md} /> : null}
        </>
      ) : (
        <Svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24" accessible={false}>
          <Path
            d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z"
            fill={colors.onInfo}
            opacity={0.85}
          />
        </Svg>
      )}
    </PressScale>
  );
}

/** Stickers sit a little crooked, like real ones; the tilt comes from the word so it stays put. */
const STICKER_TILTS = ['-6deg', '4deg', '-2deg', '7deg', '-4deg'] as const;

function tiltOf(id: string): string {
  let sum = 0;
  for (const ch of id) sum += ch.charCodeAt(0);
  return STICKER_TILTS[sum % STICKER_TILTS.length];
}

/** A round die-cut sticker: the word picture inside a thick white edge. */
export function Sticker({
  image,
  label,
  size,
  onPress,
}: {
  image: string | undefined;
  label: string;
  size: number;
  onPress?: () => void;
}) {
  const { colors, elevation } = useTheme();
  const face = (
    <View
      style={[
        styles.sticker,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: size * 0.06,
          borderColor: colors.surface,
          backgroundColor: colors.backgroundAlt,
          boxShadow: elevation.surface ?? undefined,
          transform: [{ rotate: tiltOf(image ?? label) }],
        },
      ]}
    >
      <WordPicture image={image} size={size * 0.78} />
    </View>
  );
  if (!onPress) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label}>
        {face}
      </View>
    );
  }
  return (
    <PressScale accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {face}
    </PressScale>
  );
}

/** A sticker's place not filled yet: a dashed round outline. */
export function StickerSlot({ size, label }: { size: number; label: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[
        styles.sticker,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke.thick,
          borderStyle: 'dashed',
          borderColor: colors.border,
        },
      ]}
    />
  );
}

/** The number of a stage as dots to count, for children who cannot read. */
export function StageDots({ stage, size }: { stage: number; size: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stars}>
      {Array.from({ length: stage }, (_, i) => (
        <View
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: colors.accentText,
          }}
        />
      ))}
    </View>
  );
}

/** The words of a game just solved, written large for a child who starts to read. */
export function WrittenWords({ words }: { words: string[] }) {
  return (
    <ThemedText variant="title" style={styles.wordText} testID="written-words">
      {words.join(' · ')}
    </ThemedText>
  );
}

const STAR = 'M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z';

/** One star per stage: filled once the stage is finished, an outline before. */
export function StageStars({ done, total, size }: { done: number; total: number; size: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.stars}>
      {Array.from({ length: total }, (_, i) => (
        <Svg key={i} width={size} height={size} viewBox="0 0 24 24" accessible={false}>
          <Path
            d={STAR}
            fill={i < done ? colors.reward : 'none'}
            stroke={i < done ? colors.text : colors.textMuted}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      ))}
    </View>
  );
}

/** A clay padlock on a stage that is not open yet. */
export function StageLock({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M7.5 11 V8 a4.5 4.5 0 0 1 9 0 V11"
        fill="none"
        stroke={colors.text}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Rect x={4.5} y={10.5} width={15} height={11} rx={3} fill={colors.reward} />
      <Path d="M12 14.5 V17.5" stroke={colors.text} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

/** An open album with a star on it: the way to the sticker album from home. */
export function AlbumIcon({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
      <Path d="M6 12 C14 8 20 9 24 13 L24 40 C20 36 14 35 6 39 Z" fill={colors.reward} />
      <Path d="M42 12 C34 8 28 9 24 13 L24 40 C28 36 34 35 42 39 Z" fill={colors.info} />
      <Path d="M24 13 L24 40" stroke={colors.text} strokeWidth={2} strokeLinecap="round" />
      <Path
        d="M15 17 L16.8 21 L21 21.4 L17.8 24.2 L18.8 28.4 L15 26.2 L11.2 28.4 L12.2 24.2 L9 21.4 L13.2 21 Z"
        fill={colors.surface}
      />
      <Ellipse cx={33} cy={23} rx={5} ry={5} fill={colors.surface} />
    </Svg>
  );
}

/** Leaves the game only when held: one tap does nothing (kids-ux: no accidental exits). */
export function HoldToExit({ onExit }: { onExit: () => void }) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={t('mini.exit')}
      accessibilityHint={t('mini.exitHint')}
      delayLongPress={EXIT_HOLD_MS}
      onLongPress={onExit}
      style={[
        styles.exit,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.sm },
      ]}
    >
      <CloseIcon />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  stars: {
    flexDirection: 'row',
    gap: space.xs,
  },
  card: {
    minWidth: touchTarget.mini,
    minHeight: touchTarget.mini,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: {
    textAlign: 'center',
  },
  wordCard: {
    // kids-ux: at least 64 pt; a little taller so two lines still fit.
    minHeight: touchTarget.mini * 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  wordText: {
    textAlign: 'center',
  },
  sticker: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inBasket: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -space.lg,
    alignItems: 'center',
  },
  exit: {
    width: touchTarget.kid,
    height: touchTarget.kid,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
  },
});
