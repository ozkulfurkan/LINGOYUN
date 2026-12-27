import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { WordPicture } from '@/components/art/words/WordPicture';
import { DraggableBlock, measureView, type Measurable } from '@/components/DraggableBlock';
import { Bounce, Shake } from '@/components/Motion';
import { PressScale } from '@/components/PressScale';
import {
  hintPlace,
  isJigsawDone,
  placePiece,
  selectPiece,
  startJigsaw,
} from '@/features/games/mini';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { space, stroke, touchTarget, useTheme } from '@/theme';

import { HandHint } from './HandHint';

/** How strongly the finished picture shows through on the empty board. */
const GUIDE_OPACITY = 0.18;

type Props = {
  image: string | undefined;
  /** Name of the picture, for screen readers. */
  label: string;
  solved: boolean;
  onSolved: () => void;
};

/**
 * A picture cut in four. Drag a piece near its place and it snaps in; or tap a
 * piece, then its place. A wrong place costs nothing.
 */
export function JigsawGame({ image, label, solved, onSolved }: Props) {
  const { t } = useTranslation();
  const { colors, radii, elevation } = useTheme();
  const { width } = useWindowDimensions();
  const [state, setState] = useState(() => startJigsaw(seededRng(Date.now())));
  const [touched, setTouched] = useState(false);
  const places = useRef<(Measurable | null)[]>([]);

  const place = Math.min((width - space.xl * 2) / 2, 120);
  const piece = Math.max(
    touchTarget.mini,
    Math.min((width - space.xl * 2 - space.lg * 3) / 4, place * 0.8),
  );
  const hint = hintPlace(state);

  const put = (n: number, at: number) => {
    const { state: next, fits } = placePiece(state, n, at);
    if (next === state) return;
    setTouched(true);
    setState(next);
    if (!fits) return playFeedback('wrong');
    if (isJigsawDone(next)) onSolved();
    else playFeedback('tap');
  };

  return (
    <View style={styles.game}>
      <Bounce trigger={solved}>
        <Shake trigger={state.misses}>
          <View
            accessible={solved}
            accessibilityLabel={solved ? label : undefined}
            style={[
              styles.board,
              {
                width: place * 2,
                height: place * 2,
                borderRadius: radii.md,
                backgroundColor: solved ? colors.correct : colors.surface,
                boxShadow: elevation.surface ?? undefined,
              },
            ]}
          >
            <View style={[StyleSheet.absoluteFill, { opacity: GUIDE_OPACITY }]}>
              <WordPicture image={image} size={place * 2} />
            </View>
            {[0, 1, 2, 3].map((n) => (
              <View
                key={n}
                ref={(view) => {
                  places.current[n] = view as unknown as Measurable | null;
                }}
              >
                <PressScale
                  accessibilityRole="button"
                  accessibilityLabel={t('mini.jigsawPlace', { n: n + 1 })}
                  disabled={solved || state.placed.includes(n)}
                  onPress={() => state.selected !== null && put(state.selected, n)}
                  style={[
                    {
                      width: place,
                      height: place,
                      borderColor: hint === n ? colors.accentText : colors.border,
                      borderWidth: solved ? 0 : hint === n ? stroke.thick : stroke.thin,
                      borderStyle: state.placed.includes(n) ? 'solid' : 'dashed',
                    },
                  ]}
                >
                  {state.placed.includes(n) ? (
                    <Quarter image={image} piece={n} size={place - (solved ? 0 : 2)} />
                  ) : null}
                </PressScale>
              </View>
            ))}
          </View>
        </Shake>
      </Bounce>
      <View style={styles.tray}>
        {state.tray.map((n) =>
          state.placed.includes(n) ? (
            <View key={n} style={{ width: piece, height: piece }} />
          ) : (
            <DraggableBlock
              key={n}
              // Only its own place catches a piece; anywhere else it springs back.
              measureZone={(cb) => measureView(places.current[n], cb)}
              onDrop={() => put(n, n)}
              disabled={solved}
            >
              <PressScale
                accessibilityRole="button"
                accessibilityLabel={t('mini.jigsawPiece', { n: n + 1 })}
                accessibilityState={{ selected: state.selected === n }}
                onPress={() => {
                  setTouched(true);
                  setState(selectPiece(state, n));
                }}
                style={{
                  borderRadius: radii.sm,
                  overflow: 'hidden',
                  backgroundColor: state.selected === n ? colors.highlight : colors.surface,
                  borderColor: state.selected === n ? colors.accentText : colors.border,
                  borderWidth: state.selected === n ? stroke.thick : stroke.thin,
                  boxShadow: elevation.surface ?? undefined,
                }}
              >
                <Quarter
                  image={image}
                  piece={n}
                  size={piece - (state.selected === n ? stroke.thick : stroke.thin) * 2}
                />
              </PressScale>
            </DraggableBlock>
          ),
        )}
        {touched || solved ? null : (
          <HandHint height={64} left={piece * 0.35} top={piece * 0.4} dy={-piece * 1.6} />
        )}
      </View>
    </View>
  );
}

/** One quarter of a picture: the whole drawing, seen through a square hole. */
function Quarter({
  image,
  piece,
  size,
}: {
  image: string | undefined;
  piece: number;
  size: number;
}) {
  return (
    <View pointerEvents="none" style={[styles.hole, { width: size, height: size }]}>
      <View
        style={[styles.whole, { left: piece % 2 === 0 ? 0 : -size, top: piece < 2 ? 0 : -size }]}
      >
        <WordPicture image={image} size={size * 2} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  game: {
    alignItems: 'center',
    gap: space.xl,
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    overflow: 'hidden',
  },
  tray: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.lg,
  },
  hole: {
    overflow: 'hidden',
  },
  whole: {
    position: 'absolute',
  },
});
