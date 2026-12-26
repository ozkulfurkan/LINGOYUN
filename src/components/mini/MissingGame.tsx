import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Circle, Path } from 'react-native-svg';

import { ClayCanvas, Gloss } from '@/components/art/clay';
import { Bounce, Shake } from '@/components/Motion';
import { PopIn } from '@/components/PopIn';
import { PressScale } from '@/components/PressScale';
import { showHint, type ChoiceState } from '@/features/games/mini';
import { space, useTheme } from '@/theme';

import { HandHint } from './HandHint';
import { PictureCard } from './MiniParts';

/** Wait after the last look, in celebrate durations: long enough to hear a word. */
const LOOK_PAUSE = 1.5;

type Props = {
  shown: string[];
  options: string[];
  target: string;
  choice: ChoiceState;
  label: (id: string) => string;
  image: (id: string) => string | undefined;
  /** Says a picture's word while the child is still looking. */
  onLook: (id: string) => void;
  /** The bush is aside for a moment: the hidden picture shows again. */
  peeking: boolean;
  /** The child taps the bush to look behind it. */
  onPeek: () => void;
  /** One picture has hidden: time to ask which one. */
  onHidden: () => void;
  onPick: (id: string) => void;
};

/**
 * Who is hiding? The child taps three pictures (each says its word); then a
 * bush covers one of them, and the child picks it below. The child decides
 * when looking is over by touching all three: no clock. Whoever forgot can
 * look behind the bush again: by tapping it, asking again or after a miss.
 */
export function MissingGame({
  shown,
  options,
  target,
  choice,
  label,
  image,
  onLook,
  peeking,
  onPeek,
  onHidden,
  onPick,
}: Props) {
  const { t } = useTranslation();
  const { motion } = useTheme();
  const { width } = useWindowDimensions();
  const [looked, setLooked] = useState<string[]>([]);
  const [hidden, setHidden] = useState(false);
  const size = Math.min((width - space.xl * 2 - space.lg * 2) / 3, 130);
  const ready = looked.length === shown.length;

  // Latest callback, so a re-render of the page never restarts the wait below.
  const hiddenCallback = useRef(onHidden);
  useEffect(() => {
    hiddenCallback.current = onHidden;
  });

  // A moment for the last word to be heard before the bush comes.
  useEffect(() => {
    if (!ready || hidden) return;
    const timer = setTimeout(() => {
      setHidden(true);
      hiddenCallback.current();
    }, motion.celebrate * LOOK_PAUSE);
    return () => clearTimeout(timer);
  }, [ready, hidden, motion.celebrate]);

  const nextToLook = shown.findIndex((id) => !looked.includes(id));
  return (
    <View style={styles.game} testID={hidden ? 'missing-ask' : 'missing-look'}>
      <View style={styles.row}>
        {shown.map((id) =>
          hidden && id === target && !choice.solved && !peeking ? (
            <PressScale
              key={id}
              accessibilityRole="button"
              accessibilityLabel={t('mini.missingBush')}
              onPress={onPeek}
            >
              <PopIn>
                <Bush size={size} />
              </PopIn>
            </PressScale>
          ) : (
            <Bounce key={id} trigger={choice.solved && id === target}>
              <PictureCard
                image={image(id)}
                label={label(id)}
                size={size}
                state={
                  (choice.solved && id === target) || (!hidden && looked.includes(id))
                    ? 'right'
                    : 'idle'
                }
                disabled={hidden}
                onPress={() => {
                  onLook(id);
                  setLooked((ids) => (ids.includes(id) ? ids : [...ids, id]));
                }}
              />
            </Bounce>
          ),
        )}
        {!hidden && nextToLook >= 0 ? (
          <HandHint
            height={56}
            left={nextToLook * (size + space.lg) + size * 0.4}
            top={size * 0.55}
          />
        ) : null}
      </View>
      {hidden && !choice.solved ? (
        <View style={styles.row}>
          {options.map((id) => (
            <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
              <PictureCard
                image={image(id)}
                label={label(id)}
                size={size}
                state={
                  choice.wrong.includes(id)
                    ? 'wrong'
                    : showHint(choice) && id === target
                      ? 'hint'
                      : 'idle'
                }
                onPress={() => onPick(id)}
              />
            </Shake>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** A round clay bush with a few berries. */
function Bush({ size }: { size: number }) {
  return (
    <ClayCanvas
      box={{ width: 100, height: 100 }}
      height={size}
      tones={['mint', 'berry']}
      shadow={{ cx: 50, cy: 92, rx: 40, ry: 5 }}
    >
      {(fill) => (
        <>
          <Circle cx={28} cy={60} r={25} fill={fill('mint')} />
          <Circle cx={73} cy={60} r={25} fill={fill('mint')} />
          <Circle cx={50} cy={38} r={30} fill={fill('mint')} />
          <Path
            d="M12 66 L88 66 C92 80 86 91 74 91 L26 91 C14 91 8 80 12 66 Z"
            fill={fill('mint')}
          />
          <Circle cx={38} cy={48} r={5} fill={fill('berry')} />
          <Circle cx={66} cy={56} r={5} fill={fill('berry')} />
          <Circle cx={48} cy={74} r={5} fill={fill('berry')} />
          <Gloss cx={40} cy={22} rx={9} ry={5} />
        </>
      )}
    </ClayCanvas>
  );
}

const styles = StyleSheet.create({
  game: {
    alignItems: 'center',
    gap: space.xxl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.lg,
  },
});
