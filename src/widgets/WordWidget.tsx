import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  minimumScaleFactor,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { WidgetCard } from '@/features/saved-words';

type Paper = { background: string; text: string; muted: string; accent: string };

export type WordWidgetProps = WidgetCard & {
  /** Opens the word list. */
  url: string;
  /** Colors of the grown-up theme; the lock screen uses the system's own. */
  light: Paper;
  dark: Paper;
};

/**
 * iPhone widget (LNG-66). It runs outside the app: only its props, the
 * environment and SwiftUI parts exist here, so nothing from this file's top
 * level may be used inside. Fonts of the app are not available either.
 */
const WordWidget = (props: WordWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const { word, meaning, sentence, native, side } = props;

  // Lock screen: about three short lines, one side of the card at a time.
  if (environment.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack
        alignment="leading"
        spacing={1}
        modifiers={[containerBackground('#00000000', 'widget'), widgetURL(props.url)]}
      >
        {side === 'sentence' ? (
          <HStack>
            <Text
              modifiers={[
                font({ size: 14, weight: 'medium' }),
                lineLimit(4),
                minimumScaleFactor(0.75),
              ]}
            >
              {sentence}
            </Text>
            <Spacer minLength={0} />
          </HStack>
        ) : (
          <HStack>
            <VStack alignment="leading" spacing={1}>
              <Text
                modifiers={[
                  font({ size: 18, weight: 'bold', design: 'serif' }),
                  lineLimit(1),
                  minimumScaleFactor(0.6),
                ]}
              >
                {word}
              </Text>
              <Text modifiers={[font({ size: 14 }), lineLimit(2), minimumScaleFactor(0.75)]}>
                {meaning}
              </Text>
            </VStack>
            <Spacer minLength={0} />
          </HStack>
        )}
      </VStack>
    );
  }

  // Home screen: the whole card, in the colors of the app.
  const paper = environment.colorScheme === 'dark' ? props.dark : props.light;
  const wide = environment.widgetFamily === 'systemMedium';
  return (
    <HStack modifiers={[containerBackground(paper.background, 'widget'), widgetURL(props.url)]}>
      <VStack alignment="leading" spacing={4}>
        <Text
          modifiers={[
            font({ size: wide ? 24 : 20, weight: 'bold', design: 'serif' }),
            foregroundStyle(paper.accent),
            lineLimit(1),
            minimumScaleFactor(0.5),
          ]}
        >
          {word}
        </Text>
        <Text
          modifiers={[
            font({ size: 15, weight: 'semibold' }),
            foregroundStyle(paper.text),
            lineLimit(2),
            minimumScaleFactor(0.7),
          ]}
        >
          {meaning}
        </Text>
        <Spacer minLength={0} />
        {sentence ? (
          <Text
            modifiers={[
              font({ size: 13 }),
              foregroundStyle(paper.text),
              lineLimit(wide ? 2 : 4),
              minimumScaleFactor(0.75),
            ]}
          >
            {sentence}
          </Text>
        ) : null}
        {wide && native ? (
          <Text
            modifiers={[
              font({ size: 12 }),
              foregroundStyle(paper.muted),
              lineLimit(2),
              minimumScaleFactor(0.75),
            ]}
          >
            {native}
          </Text>
        ) : null}
      </VStack>
      <Spacer minLength={0} />
    </HStack>
  );
};

export default createWidget('WordWidget', WordWidget);
