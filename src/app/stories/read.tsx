import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
  type ScrollViewInstance,
} from 'react-native';

import { StoryArt } from '@/components/art/StoryArt';
import { CloseButton } from '@/components/GameChrome';
import { SpeakerIcon } from '@/components/illustrations';
import { PressScale } from '@/components/PressScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { StoryStage } from '@/components/story/StoryStage';
import { WordBubble } from '@/components/WordBubble';
import { findStory, storyDictionary } from '@/content/stories';
import { narrationOf } from '@/content/stories/audio';
import { findCourse, type CourseId, type LanguageCode } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import {
  lookupWord,
  markRead,
  phraseAt,
  sceneOf,
  sentenceSeconds,
  shotAt,
  STAGE_HEIGHT,
  storySentences,
  tokenize,
  type Story,
} from '@/features/stories';
import { playFeedback } from '@/lib/feedback';
import { levelName } from '@/lib/levelName';
import { narrate, readAloud, SLOW_NARRATION, speak, stopSpeaking } from '@/lib/speech';
import { loadReadStories, saveReadStories } from '@/storage/stories';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/** Largest part of the screen's height a moving picture may take. */
const STAGE_SHARE = 0.36;

/** Story mode: the text is read aloud, the sentence being read is marked (LNG-50). */
export default function StoryScreen() {
  const profile = useActiveProfile();
  const params = useLocalSearchParams<{ id?: string }>();
  const story = profile ? findStory(profile.courseId, params.id ?? '') : undefined;
  if (!profile || !story || story.profileType !== profile.type) return <Redirect href="/" />;
  return <Reader key={story.id} story={story} profileId={profile.id} courseId={profile.courseId} />;
}

type Bubble =
  | { kind: 'word'; x: number; y: number; word: string; meaning: string | null }
  | { kind: 'sentence'; x: number; y: number; native: string };

function Reader({
  story,
  profileId,
  courseId,
}: {
  story: Story;
  profileId: string;
  courseId: CourseId;
}) {
  const { t } = useTranslation();
  const { colors, text, fonts } = useTheme();
  const target: LanguageCode = findCourse(courseId)!.targetLang;
  const sentences = useMemo(() => storySentences(story), [story]);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bubble, setBubble] = useState<Bubble | null>(null);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const paragraphY = useRef<number[]>([]);
  const dictionary = storyDictionary();
  const narration = narrationOf(story.id);
  const scene = sceneOf(story.id);
  const { width, height } = useWindowDimensions();

  // Leaving the screen stops the voice.
  useEffect(() => stopSpeaking, []);

  // Keeps the paragraph being read in view.
  useEffect(() => {
    if (current === null) return;
    const y = paragraphY.current[sentences[current].paragraph];
    if (y !== undefined)
      scrollRef.current?.scrollTo({ y: Math.max(0, y - space.xl), animated: true });
  }, [current, sentences]);

  const finish = () => {
    setPlaying(false);
    setCurrent(null);
    setFinished(true);
    saveReadStories(profileId, courseId, markRead(loadReadStories(profileId, courseId), story.id));
    playFeedback('correct');
  };

  /** Read by the phone's own voice: stories without a recording, or when it cannot play. */
  const playByPhone = (from: number, slowly: boolean) =>
    readAloud(
      sentences.slice(from).map((s) => ({ text: s.target, language: target })),
      { slow: slowly, onPart: (i) => setCurrent(from + i), onDone: finish },
    );

  const play = (from: number, slowly = slow) => {
    setPlaying(true);
    setFinished(false);
    if (!narration) return playByPhone(from, slowly);
    narrate(narration, {
      from,
      slow: slowly,
      onPart: setCurrent,
      onDone: finish,
      onFail: (i) => playByPhone(i, slowly),
    });
  };
  const pause = () => {
    stopSpeaking();
    setPlaying(false);
  };

  /**
   * Opens the bubble at the touch. The overlay covers the whole window from its
   * top-left corner (the app draws edge to edge on iOS and Android), so page
   * coordinates are overlay coordinates.
   */
  const openAt = (e: GestureResponderEvent, make: (x: number, y: number) => Bubble) => {
    if (playing) pause();
    setBubble(make(e.nativeEvent.pageX, e.nativeEvent.pageY));
  };

  const onWord = (e: GestureResponderEvent, sentence: string, tokenIndex: number) => {
    const tokens = tokenize(sentence);
    const phrase = phraseAt(tokens, tokenIndex, story.glossary);
    const raw = tokens[tokenIndex].text;
    const found = phrase
      ? { lemma: phrase.phrase, meaning: phrase.meaning }
      : lookupWord(raw, story.glossary, dictionary);
    speak(phrase ? phrase.phrase : raw, target);
    openAt(e, (x, y) => ({
      kind: 'word',
      x,
      y,
      word: found?.lemma ?? raw.toLowerCase(),
      meaning: found?.meaning ?? null,
    }));
  };

  const onSentence = (e: GestureResponderEvent, native: string) =>
    openAt(e, (x, y) => ({ kind: 'sentence', x, y, native }));

  let index = -1;
  return (
    <Screen
      scrollRef={scrollRef}
      top={
        scene ? (
          // Stays in view while the text scrolls; on a low screen it is narrower.
          <View style={styles.stage}>
            <StoryStage
              scene={scene}
              shot={shotAt(scene, current, finished)}
              playing={playing}
              seconds={
                narration
                  ? sentenceSeconds(narration.starts, current ?? 0, slow ? SLOW_NARRATION : 1)
                  : undefined
              }
              width={Math.min(width, (height * STAGE_SHARE * 100) / STAGE_HEIGHT)}
            />
            <View style={styles.closeOnStage}>
              <CloseButton />
            </View>
          </View>
        ) : null
      }
      overlay={
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {bubble ? (
            <WordBubble tap={{ x: bubble.x, y: bubble.y }} onClose={() => setBubble(null)}>
              {bubble.kind === 'word' ? (
                <>
                  <View style={styles.bubbleRow}>
                    <ThemedText variant="option" color="accentText" style={styles.grow}>
                      {bubble.word}
                    </ThemedText>
                    <PressScale
                      accessibilityRole="button"
                      accessibilityLabel={t('stories.listenWord')}
                      onPress={() => speak(bubble.word, target, { slow: true })}
                      style={styles.speaker}
                    >
                      <SpeakerIcon />
                    </PressScale>
                  </View>
                  <ThemedText>{bubble.meaning ?? t('stories.noMeaning')}</ThemedText>
                </>
              ) : (
                <>
                  <ThemedText variant="label" color="accentText">
                    {t('stories.translation')}
                  </ThemedText>
                  <ThemedText>{bubble.native}</ThemedText>
                </>
              )}
            </WordBubble>
          ) : null}
        </View>
      }
      footer={
        <View style={styles.footer}>
          {finished ? (
            <ThemedText variant="option" color="accentText" accessibilityRole="alert">
              {t('stories.finished')}
            </ThemedText>
          ) : null}
          <PrimaryButton
            label={
              playing
                ? t('stories.pause')
                : current !== null
                  ? t('stories.resume')
                  : finished
                    ? t('stories.again')
                    : t('stories.play')
            }
            onPress={() => (playing ? pause() : play(current ?? 0))}
          />
          <SecondaryButton
            label={slow ? t('stories.normal') : t('stories.slow')}
            onPress={() => {
              const next = !slow;
              setSlow(next);
              // A change while reading takes effect from the current sentence.
              if (playing && current !== null) play(current, next);
            }}
          />
        </View>
      }
    >
      {scene ? null : (
        <>
          <View style={styles.header}>
            <CloseButton />
          </View>
          <View style={styles.art}>
            <StoryArt id={story.id} size={touchTarget.mini * 2.6} />
          </View>
        </>
      )}
      <ThemedText variant="label" color="accentText">
        {`${levelName(t, story.band)} · ${story.summary}`}
      </ThemedText>
      <ThemedText variant="title" accessibilityRole="header">
        {story.title}
      </ThemedText>
      <ThemedText color="textMuted">{story.nativeTitle}</ThemedText>
      <ThemedText variant="label" color="textMuted">
        {t('stories.tapHint')}
      </ThemedText>
      {story.paragraphs.map((paragraph, p) => (
        <View
          key={p}
          onLayout={(e) => {
            paragraphY.current[p] = e.nativeEvent.layout.y;
          }}
        >
          {/* Plain Text: sentences and words are nested, which ThemedText (string only) cannot hold. */}
          <Text
            style={[text.body, styles.paragraph, { color: colors.text, fontFamily: fonts.body }]}
          >
            {paragraph.map((sentence, s) => {
              index++;
              const reading = index === current;
              return (
                <Text
                  key={s}
                  onLongPress={(e) => onSentence(e, sentence.native)}
                  style={reading ? { backgroundColor: colors.highlight } : undefined}
                >
                  {tokenize(sentence.target).map((token, k) =>
                    token.word ? (
                      <Text
                        key={k}
                        suppressHighlighting
                        onPress={(e) => onWord(e, sentence.target, k)}
                        onLongPress={(e) => onSentence(e, sentence.native)}
                      >
                        {token.text}
                      </Text>
                    ) : (
                      token.text
                    ),
                  )}
                  {s < paragraph.length - 1 ? ' ' : ''}
                </Text>
              );
            })}
          </Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
  },
  closeOnStage: {
    position: 'absolute',
    left: space.md,
    top: space.md,
  },
  header: {
    flexDirection: 'row',
  },
  art: {
    alignItems: 'center',
  },
  paragraph: {
    // Room between lines so a finger can pick one word.
    lineHeight: touchTarget.mini * 0.6,
  },
  footer: {
    gap: space.md,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  speaker: {
    minWidth: touchTarget.mini * 0.75,
    minHeight: touchTarget.mini * 0.75,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.thin,
  },
  grow: {
    flex: 1,
  },
});
