import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { CHARACTERS, type CharacterId, type Expression } from '@/components/art/characters';
import { BlockProgress } from '@/components/BlockProgress';
import { Confetti } from '@/components/Confetti';
import { DraggableBlock, measureView, type Measurable } from '@/components/DraggableBlock';
import { GemCount } from '@/components/GameChrome';
import { LetterGame, SpellGame } from '@/components/mini/LetterGames';
import {
  WrittenWords,
  Basket,
  HoldToExit,
  MemoryCardView,
  PictureCard,
  StageStars,
  Sticker,
  WordCard,
} from '@/components/mini/MiniParts';
import { Balloon, BALLOON_TONES } from '@/components/mini/Balloon';
import { Burst } from '@/components/mini/Burst';
import { FogGame } from '@/components/mini/FogGame';
import { JigsawGame } from '@/components/mini/JigsawGame';
import { MissingGame } from '@/components/mini/MissingGame';
import { TrainGame } from '@/components/mini/TrainGame';
import { Bounce, Shake } from '@/components/Motion';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { content } from '@/content/bundle';
import { getEntry } from '@/content';
import {
  activityWords,
  buildMiniSession,
  firstLetter,
  choiceGrade,
  closeOpen,
  currentStage,
  findWorld,
  finishStageSession,
  flipCard,
  isFaceUp,
  isGraded,
  isMemoryDone,
  miniCanStart,
  pickChoice,
  showHint,
  STAGE_COUNT,
  stagePool,
  START_CHOICE,
  startMemory,
  tapWord,
  topicState,
  type ChoiceState,
  type MemoryState,
  type MiniActivity,
  type MiniKind,
  type MiniWorld,
  type TrainState,
  awardStickers,
  sessionWords,
} from '@/features/games/mini';
import { findCourse, isLanguageCode, type CourseId, type LanguageCode } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import { completeSession, type SessionReward } from '@/features/progress';
import { seededRng } from '@/features/quiz/rng';
import { learnedCount, localDay, recordAnswer, type Grade } from '@/features/srs';
import { playFeedback } from '@/lib/feedback';
import { comboEvent, trailingRun } from '@/lib/feedbackEvents';
import { goHome } from '@/lib/goHome';
import { speakSequence, type CancelSpeech } from '@/lib/speech';
import { currentAccess } from '@/lib/purchases';
import { useAccess } from '@/lib/useAccess';
import { loadProgress, saveProgress } from '@/storage/progress';
import { loadDeck, saveDeck } from '@/storage/srs';
import { loadAlbum, saveAlbum } from '@/storage/stickers';
import { loadTopics, saveTopics } from '@/storage/topics';
import { space, touchTarget, useTheme } from '@/theme';

/** Games whose word appears only once they are solved; the others show it while playing. */
const WRITTEN_AFTER: readonly MiniKind[] = [
  'fog',
  'jigsaw',
  'balloon',
  'basket',
  'missing',
  'train',
];

/** How long a non-matching memory pair stays face up before turning back. */
const MISMATCH_MS = 1000;
/** How long the bush stays aside when the child looks behind it. */
const PEEK_MS = 1500;

function memoryFor(activity: MiniActivity | undefined): MemoryState | null {
  return activity?.kind === 'memory' ? startMemory(activity.pairs, seededRng(Date.now())) : null;
}

/** A session of picture games in one stage of a topic, for ages 2–7 (LNG-33, LNG-58). */
export default function MiniGameScreen() {
  const profile = useActiveProfile();
  const { world: worldId, stage: asked } = useLocalSearchParams<{
    world?: string;
    stage?: string;
  }>();
  const [round, setRound] = useState(0);
  // Checked once on the way in (the stored state, offline too): a finished
  // session's summary must not be taken away when the store answers later.
  const [allowed] = useState(
    () => !!profile && miniCanStart(currentAccess(), loadProgress(profile.id).stats.sessions),
  );
  const world = worldId ? findWorld(content, profile?.courseId ?? 'tr-en', worldId) : undefined;
  // The stage asked for when it is open, else the one the child has reached.
  const [stage, setStage] = useState(() => {
    if (!profile || !worldId) return 1;
    const reached = currentStage(loadTopics(profile.id, profile.courseId), worldId);
    const wanted = Number(asked);
    return Number.isInteger(wanted) && wanted >= 1 && wanted <= reached ? wanted : reached;
  });

  if (!profile || profile.type !== 'mini' || !world || !allowed) return <Redirect href="/" />;
  return (
    <Session
      key={round}
      profileId={profile.id}
      courseId={profile.courseId}
      reads={!!profile.reads}
      world={world}
      stage={stage}
      onPlay={(next) => {
        setStage(next);
        setRound((r) => r + 1);
      }}
    />
  );
}

type SessionProps = {
  profileId: string;
  courseId: CourseId;
  /** The child has started to read: words are written, letter games come up. */
  reads: boolean;
  world: MiniWorld;
  stage: number;
  /** Starts a new session in this stage. */
  onPlay: (stage: number) => void;
};

function Session({ profileId, courseId, reads, world, stage, onPlay }: SessionProps) {
  const { t, i18n } = useTranslation();
  const course = findCourse(courseId)!;
  // Instructions in the language the app is shown in; words in the target language.
  const uiLang: LanguageCode = isLanguageCode(i18n.language) ? i18n.language : course.nativeLang;
  const [today] = useState(() => localDay(new Date()));
  const [activities] = useState<MiniActivity[]>(() => {
    const { done, met } = topicState(loadTopics(profileId, courseId), world.id);
    return buildMiniSession({
      world,
      stage,
      met: stage > done ? met : [],
      deck: loadDeck(profileId, courseId),
      today,
      rng: seededRng(Date.now()),
      written: reads
        ? {
            word: (id) => getEntry(content, course.targetLang, id)?.text ?? '',
            language: course.targetLang,
          }
        : undefined,
    });
  });
  const [stageDone, setStageDone] = useState(false);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<ChoiceState>(START_CHOICE);
  const [memory, setMemory] = useState<MemoryState | null>(() => memoryFor(activities[0]));
  const [grades, setGrades] = useState<Grade[]>([]);
  const [gems, setGems] = useState(() => loadProgress(profileId).gems);
  const [reward, setReward] = useState<SessionReward | null>(null);
  const [stickers, setStickers] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  // "find the word": the word tapped once, read out and waiting for a second tap.
  const [selected, setSelected] = useState<string | null>(null);
  // Fog, jigsaw and train keep their own state and only report that they are done.
  const [finished, setFinished] = useState(false);
  // "Who is hiding?": a picture has gone and the question may be asked.
  const [hiding, setHiding] = useState(false);
  // "Who is hiding": the bush is aside, so the child can see who is behind it.
  const [peeking, setPeeking] = useState(false);
  const peekTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(peekTimer.current), []);
  const access = useAccess();

  const activity = activities[index];
  const word = (id: string) => getEntry(content, course.targetLang, id)?.text ?? '';
  const label = (id: string) => getEntry(content, course.nativeLang, id)?.text ?? word(id);
  /** The written word, only for a child who has started to read. */
  const caption = reads ? word : undefined;
  const image = (id: string) => content.concepts.find((c) => c.id === id)?.image;

  const inTarget = (id: string) => ({ text: word(id), language: course.targetLang });

  /**
   * The spoken instruction of a game. A line that is not recorded yet
   * (npm run voices) is read by the phone's voice: another voice is better
   * than the wrong question (BUG-2).
   */
  const instructionFor = (
    kind: Exclude<MiniKind, 'memory'>,
  ): { text: string; language: LanguageCode }[] => {
    return [{ text: t(`mini.${kind}`), language: uiLang }];
  };

  /**
   * Says what an activity asks. The instruction ("Which one?") only the first
   * time in a session; later ones just say the word. "Find the word" and "who
   * is hiding" never say their word (that would give the answer away), and the
   * steamed-up window keeps its secret until it is clear.
   */
  const ask = (a: MiniActivity | undefined, replay = false): CancelSpeech | undefined => {
    if (!a) return undefined;
    if (a.kind === 'memory') return speakSequence([{ text: t('mini.memory'), language: uiLang }]);
    const instruction = a.intro || replay ? instructionFor(a.kind) : [];
    switch (a.kind) {
      case 'read':
      case 'fog':
        return instruction.length > 0 ? speakSequence(instruction) : undefined;
      case 'missing':
        // While looking, the moving hand is the instruction; the question comes after.
        return hiding && replay ? speakSequence(instruction) : undefined;
      case 'train':
        return speakSequence([...(a.intro ? instruction : []), ...a.order.map(inTarget)]);
      default:
        return speakSequence([...(a.intro ? instruction : []), inTarget(a.target)]);
    }
  };

  const askWhoHides = () => {
    setHiding(true);
    speakSequence(instructionFor('missing'));
  };

  /** Lets the child look behind the bush again for a moment, as often as needed. */
  const peek = () => {
    clearTimeout(peekTimer.current);
    setPeeking(true);
    peekTimer.current = setTimeout(() => setPeeking(false), PEEK_MS);
  };

  // Each activity is spoken when it comes up (the children cannot read yet).
  // Leaving stops only these words, never what the next screen says.
  useEffect(() => {
    return ask(activity);
    // Only when a new activity starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // A non-matching memory pair turns back after a moment.
  useEffect(() => {
    if (!memory || memory.open.length < 2) return;
    const timer = setTimeout(() => setMemory((m) => (m ? closeOpen(m) : m)), MISMATCH_MS);
    return () => clearTimeout(timer);
  }, [memory]);

  if (reward) {
    const sessions = loadProgress(profileId).stats.sessions;
    return (
      <Summary
        reward={reward}
        stickers={stickers}
        sayWords={(ids) => ids.map((id) => ({ text: word(id), language: course.targetLang }))}
        label={label}
        image={image}
        needsAccess={!miniCanStart(access, sessions)}
        stage={stage}
        stageDone={stageDone}
        onPlay={onPlay}
        reads={reads}
        uiLang={uiLang}
      />
    );
  }
  if (!activity) return <Redirect href="/" />;

  /** A picture, a word or (in "letter") a letter was picked. */
  const answer = (picked: string) => {
    if (activity.kind !== 'letter' && (!('options' in activity) || activity.kind === 'train')) {
      return;
    }
    const wanted =
      activity.kind === 'letter'
        ? firstLetter(word(activity.target), course.targetLang)
        : activity.target;
    const { state, right } = pickChoice(choice, wanted, picked);
    setChoice(state);
    if (right) {
      // Shape matching ("shadow") is praised but does not count as knowing the word.
      if (isGraded(activity.kind)) {
        const grade = choiceGrade(state);
        const next = [...grades, grade];
        setGrades(next);
        saveDeck(
          profileId,
          courseId,
          recordAnswer(loadDeck(profileId, courseId), activity.target, grade, today),
        );
        if (grade === 'good') setGems((g) => g + 1);
        const combo = grade === 'good' ? comboEvent(trailingRun(next)) : null;
        playFeedback(combo ?? 'correct');
      } else {
        playFeedback('correct');
      }
      speakSequence([
        { text: t('mini.right'), language: uiLang },
        { text: word(activity.target), language: course.targetLang },
      ]);
    } else if (!choice.wrong.includes(picked)) {
      setMisses((m) => m + 1);
      playFeedback('wrong');
      // Forgotten who hid: look behind the bush again.
      if (activity.kind === 'missing') peek();
      // Kerem encourages, then the word is said again (not in "find the word"
      // and "who is hiding": there the word is the answer).
      speakSequence([
        { text: t('mini.tryAgain'), language: uiLang },
        ...(activity.kind === 'read' || activity.kind === 'missing'
          ? []
          : [inTarget(activity.target)]),
      ]);
    }
  };

  /** A fog, jigsaw or train game is done: praise it and say its words. */
  const finishOwn = (words: readonly string[], grade?: Grade) => {
    setFinished(true);
    if (grade) {
      // The train's words are graded by their own games; here they earn a gem.
      setGrades([...grades, grade]);
      if (grade === 'good') setGems((g) => g + 1);
    }
    playFeedback('correct');
    speakSequence([{ text: t('mini.right'), language: uiLang }, ...words.map(inTarget)]);
  };

  const spellMissed = (id: string) => {
    setMisses((m) => m + 1);
    playFeedback('wrong');
    speakSequence([{ text: t('mini.tryAgain'), language: uiLang }, inTarget(id)]);
  };

  const trainMissed = (train: TrainState) => {
    setMisses((m) => m + 1);
    playFeedback('wrong');
    speakSequence([
      { text: t('mini.tryAgain'), language: uiLang },
      ...train.order.slice(train.loaded, train.loaded + 1).map(inTarget),
    ]);
  };

  const trainBoarded = (train: TrainState) => {
    playFeedback('tap');
    speakSequence(train.order.slice(train.loaded).map(inTarget));
  };

  /** "Find the word": a first tap reads the word out, a second tap on it answers. */
  const tapReadWord = (id: string) => {
    if (choice.solved) return;
    const tap = tapWord(selected, id);
    if (tap.kind === 'select') {
      setSelected(tap.selected);
      speakSequence([{ text: word(id), language: course.targetLang }]);
      return;
    }
    setSelected(null);
    answer(tap.picked);
  };

  const flip = (i: number) => {
    if (!memory) return;
    const { state, result } = flipCard(memory, i);
    setMemory(state);
    if (result === 'ignored') return;
    speakSequence([{ text: word(state.cards[i].conceptId), language: course.targetLang }]);
    if (result === 'match') playFeedback(isMemoryDone(state) ? 'combo3' : 'correct');
  };

  const done =
    activity.kind === 'memory' ? !!memory && isMemoryDone(memory) : choice.solved || finished;

  const next = () => {
    if (index + 1 < activities.length) {
      setIndex(index + 1);
      setChoice(START_CHOICE);
      setMemory(memoryFor(activities[index + 1]));
      setMisses(0);
      setSelected(null);
      setFinished(false);
      setHiding(false);
      clearTimeout(peekTimer.current);
      setPeeking(false);
      return;
    }
    // Rewards only for a finished session; no level-up for ages 2–7.
    const deck = loadDeck(profileId, courseId);
    const result = completeSession(loadProgress(profileId), {
      grades,
      today,
      wordsLearned: learnedCount(deck),
    });
    saveProgress(profileId, result.progress);
    const words = sessionWords(activities);
    const finished = finishStageSession(loadTopics(profileId, courseId), world, stage, words);
    saveTopics(profileId, courseId, finished.topics);
    setStageDone(finished.stageDone);
    // New stickers for the album (LNG-34): the words just played come first.
    const award = awardStickers({
      album: loadAlbum(profileId),
      // Only words the child has already reached.
      world: { ...world, concepts: stagePool(world, stage) },
      sessionWords: words,
      perfect: result.reward.perfect,
      today,
      rng: seededRng(Date.now()),
    });
    saveAlbum(profileId, award.album);
    setStickers(award.added);
    setReward(result.reward);
  };

  const speaker: CharacterId = done ? 'nehir' : misses > 0 ? 'kerem' : 'zeynep';
  const expression: Expression = done ? 'happy' : 'talking';

  return (
    <Screen
      footer={
        done ? (
          <PrimaryButton label={t('mini.next')} icon="next" iconOnly={!reads} onPress={next} />
        ) : (
          <SecondaryButton
            label={t('mini.replay')}
            icon="listen"
            iconOnly={!reads}
            onPress={() => {
              ask(activity, true);
              if (activity.kind === 'missing' && hiding) peek();
            }}
          />
        )
      }
    >
      <View style={styles.header}>
        <HoldToExit onExit={() => goHome()} />
        <BlockProgress
          answered={index + (done ? 1 : 0)}
          blockSize={activities.length}
          blocks={1}
          label={t('mini.progress', { current: index + 1, total: activities.length })}
        />
        <GemCount gems={gems} />
      </View>
      <Speaker id={speaker} expression={expression} cheer={done ? index + 1 : 0} />
      <View testID={`activity:${activity.kind}`}>
        {activity.kind === 'listen' ? (
          <Pictures
            options={activity.options}
            target={activity.target}
            choice={choice}
            label={label}
            image={image}
            caption={caption}
            onPick={answer}
          />
        ) : activity.kind === 'read' ? (
          <ReadGame
            options={activity.options}
            target={activity.target}
            choice={choice}
            selected={selected}
            word={word}
            image={image}
            onTap={tapReadWord}
          />
        ) : activity.kind === 'shadow' ? (
          <ShadowGame
            options={activity.options}
            target={activity.target}
            choice={choice}
            label={label}
            image={image}
            caption={caption}
            onPick={answer}
          />
        ) : activity.kind === 'balloon' ? (
          <BalloonGame
            options={activity.options}
            target={activity.target}
            choice={choice}
            label={label}
            image={image}
            onPick={answer}
          />
        ) : activity.kind === 'basket' ? (
          <BasketGame
            options={activity.options}
            target={activity.target}
            choice={choice}
            label={label}
            image={image}
            onPick={answer}
          />
        ) : activity.kind === 'fog' ? (
          <FogGame
            key={index}
            image={image(activity.target)}
            label={label(activity.target)}
            solved={finished}
            onSolved={() => finishOwn([activity.target])}
          />
        ) : activity.kind === 'jigsaw' ? (
          <JigsawGame
            key={index}
            image={image(activity.target)}
            label={label(activity.target)}
            solved={finished}
            onSolved={() => finishOwn([activity.target])}
          />
        ) : activity.kind === 'letter' ? (
          <LetterGame
            word={word(activity.target)}
            letters={activity.letters}
            right={firstLetter(word(activity.target), course.targetLang)}
            choice={choice}
            image={image(activity.target)}
            label={label(activity.target)}
            onPick={answer}
          />
        ) : activity.kind === 'spell' ? (
          <SpellGame
            key={index}
            word={word(activity.target)}
            language={course.targetLang}
            image={image(activity.target)}
            label={label(activity.target)}
            onPlaced={() => playFeedback('tap')}
            onWrong={() => spellMissed(activity.target)}
            onSolved={() => finishOwn([activity.target])}
          />
        ) : activity.kind === 'missing' ? (
          <MissingGame
            key={index}
            shown={activity.shown}
            options={activity.options}
            target={activity.target}
            choice={choice}
            label={label}
            image={image}
            onLook={(id) => speakSequence([inTarget(id)])}
            peeking={peeking}
            onPeek={peek}
            onHidden={askWhoHides}
            onPick={answer}
          />
        ) : activity.kind === 'train' ? (
          <TrainGame
            key={index}
            order={activity.order}
            options={activity.options}
            label={label}
            image={image}
            onBoarded={trainBoarded}
            onWrong={trainMissed}
            onSolved={(grade) => finishOwn(activity.order, grade)}
          />
        ) : memory ? (
          <Memory memory={memory} label={label} image={image} caption={caption} onFlip={flip} />
        ) : null}
      </View>
      {reads && done && WRITTEN_AFTER.includes(activity.kind) ? (
        <WrittenWords words={activityWords(activity).map(word)} />
      ) : null}
    </Screen>
  );
}

/** The character speaking right now: Zeynep asks, Kerem encourages, Nehir cheers. */
function Speaker({
  id,
  expression,
  cheer,
}: {
  id: CharacterId;
  expression: Expression;
  /** Not 0 once the activity is solved: clay crumbs fly around the character. */
  cheer: number;
}) {
  const { Component } = CHARACTERS[id];
  const { height } = useWindowDimensions();
  return (
    <View style={styles.speaker}>
      {cheer > 0 ? <Burst radius={120} seed={cheer} /> : null}
      <Bounce trigger={expression === 'happy'}>
        {/* Smaller on a low phone, so the game fits without scrolling. */}
        <Component size={Math.min(120, height * 0.14)} framing="portrait" expression={expression} />
      </Bounce>
    </View>
  );
}

type ChoiceProps = {
  options: string[];
  target: string;
  choice: ChoiceState;
  label: (id: string) => string;
  image: (id: string) => string | undefined;
  /** The written word of a picture, for children who have started to read. */
  caption?: (id: string) => string;
  onPick: (id: string) => void;
};

function pictureState(id: string, target: string, choice: ChoiceState) {
  if (choice.solved && id === target) return 'right' as const;
  if (choice.wrong.includes(id)) return 'wrong' as const;
  if (showHint(choice) && id === target) return 'hint' as const;
  return 'idle' as const;
}

/** Hear a word, tap its picture: four big cards in two rows. */
function Pictures({ options, target, choice, label, image, caption, onPick }: ChoiceProps) {
  const { width } = useWindowDimensions();
  const size = Math.min((width - space.xl * 2 - space.lg) / 2, 200);
  return (
    <View style={styles.grid}>
      {options.map((id) => (
        <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
          <Bounce trigger={choice.solved && id === target}>
            <PictureCard
              image={image(id)}
              label={label(id)}
              caption={caption?.(id)}
              size={size}
              state={pictureState(id, target, choice)}
              disabled={choice.solved}
              onPress={() => onPick(id)}
            />
          </Bounce>
        </Shake>
      ))}
    </View>
  );
}

type ReadProps = {
  options: string[];
  target: string;
  choice: ChoiceState;
  selected: string | null;
  word: (id: string) => string;
  image: (id: string) => string | undefined;
  onTap: (id: string) => void;
};

/** See a picture, find its written word among four; a tap reads a word out. */
function ReadGame({ options, target, choice, selected, word, image, onTap }: ReadProps) {
  const { width } = useWindowDimensions();
  const cardWidth = (width - space.xl * 2 - space.lg) / 2;
  const pictureSize = Math.min(width - space.xl * 2, 190);
  return (
    <View style={styles.read}>
      {/* testID only: tests read the asked word; screen readers never get it. */}
      <View testID={`read-target:${target}`}>
        <Bounce trigger={choice.solved}>
          <PictureCard
            image={image(target)}
            // Not the word: a screen reader would give the answer away.
            label=""
            size={pictureSize}
            state={choice.solved ? 'right' : 'idle'}
            disabled
            onPress={() => undefined}
          />
        </Bounce>
      </View>
      <View style={styles.grid}>
        {options.map((id) => (
          <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
            <Bounce trigger={choice.solved && id === target}>
              <WordCard
                word={word(id)}
                width={cardWidth}
                state={pictureState(id, target, choice)}
                selected={selected === id}
                disabled={choice.solved}
                onPress={() => onTap(id)}
              />
            </Bounce>
          </Shake>
        ))}
      </View>
    </View>
  );
}

/** See a picture (its word is said), tap its shadow among three. */
function ShadowGame({ options, target, choice, label, image, caption, onPick }: ChoiceProps) {
  const { width } = useWindowDimensions();
  const pictureSize = Math.min(width - space.xl * 2, 170);
  const size = Math.min((width - space.xl * 2 - space.md * 2) / 3, 130);
  return (
    <View style={styles.read}>
      <Bounce trigger={choice.solved}>
        <PictureCard
          image={image(target)}
          label={label(target)}
          caption={caption?.(target)}
          size={pictureSize}
          state={choice.solved ? 'right' : 'idle'}
          disabled
          onPress={() => undefined}
        />
      </Bounce>
      <View style={styles.row}>
        {options.map((id) => (
          <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
            <Bounce trigger={choice.solved && id === target}>
              <PictureCard
                image={image(id)}
                label={label(id)}
                size={size}
                state={pictureState(id, target, choice)}
                disabled={choice.solved}
                // The right shadow turns into the picture once found.
                silhouette={!(choice.solved && id === target)}
                onPress={() => onPick(id)}
              />
            </Bounce>
          </Shake>
        ))}
      </View>
    </View>
  );
}

/** Hear a word, pop the balloon carrying its picture. */
function BalloonGame({ options, target, choice, label, image, onPick }: ChoiceProps) {
  const { width } = useWindowDimensions();
  const balloonWidth = Math.min((width - space.xl * 2 - space.xl) / 2, 150);
  return (
    <View style={styles.balloons}>
      {options.map((id, i) => (
        <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
          <Balloon
            image={image(id)}
            label={label(id)}
            width={balloonWidth}
            tone={BALLOON_TONES[i % BALLOON_TONES.length]}
            index={i}
            state={
              choice.solved && id === target
                ? 'popped'
                : choice.wrong.includes(id)
                  ? 'wrong'
                  : showHint(choice) && id === target
                    ? 'hint'
                    : 'idle'
            }
            disabled={choice.solved}
            onPress={() => onPick(id)}
          />
        </Shake>
      ))}
    </View>
  );
}

/** Hear a word, drag (or tap) its picture into the basket. */
function BasketGame({ options, target, choice, label, image, onPick }: ChoiceProps) {
  const { width } = useWindowDimensions();
  const basketRef = useRef<Measurable | null>(null);
  const size = Math.min((width - space.xl * 2 - space.md * 2) / 3, 130);
  return (
    <View style={styles.basketGame}>
      <View style={styles.row}>
        {options.map((id) =>
          choice.solved && id === target ? (
            <View key={id} style={{ width: size, height: size }} />
          ) : (
            <Shake key={id} trigger={choice.wrong.includes(id) ? choice.wrong.indexOf(id) + 1 : 0}>
              <DraggableBlock
                measureZone={(cb) => measureView(basketRef.current, cb)}
                onDrop={() => onPick(id)}
                disabled={choice.solved}
              >
                <PictureCard
                  image={image(id)}
                  label={label(id)}
                  size={size}
                  state={pictureState(id, target, choice)}
                  disabled={choice.solved}
                  onPress={() => onPick(id)}
                />
              </DraggableBlock>
            </Shake>
          ),
        )}
      </View>
      <View
        ref={(view) => {
          basketRef.current = view as unknown as Measurable | null;
        }}
        style={styles.basket}
      >
        <Bounce trigger={choice.solved}>
          <Basket size={Math.min(width - space.xl * 2, 260)}>
            {choice.solved ? (
              <PictureCard
                image={image(target)}
                label={label(target)}
                size={size}
                state="right"
                disabled
                onPress={() => undefined}
              />
            ) : null}
          </Basket>
        </Bounce>
      </View>
    </View>
  );
}

type MemoryProps = {
  memory: MemoryState;
  label: (id: string) => string;
  image: (id: string) => string | undefined;
  caption?: (id: string) => string;
  onFlip: (index: number) => void;
};

/** Six cards in two rows of three; find the three pairs. */
function Memory({ memory, label, image, caption, onFlip }: MemoryProps) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const size = Math.min((width - space.xl * 2 - space.md * 2) / 3, 130);
  return (
    <View style={styles.memory}>
      {memory.cards.map((card, i) => {
        const up = isFaceUp(memory, i);
        return (
          <MemoryCardView
            key={i}
            image={image(card.conceptId)}
            caption={caption?.(card.conceptId)}
            faceUp={up}
            matched={memory.matched.includes(i)}
            label={up ? label(card.conceptId) : t('mini.cardBack', { n: i + 1 })}
            size={size}
            onPress={() => onFlip(i)}
          />
        );
      })}
    </View>
  );
}

type SummaryProps = {
  reward: SessionReward;
  /** Stickers just earned (concept ids). */
  stickers: string[];
  sayWords: (ids: string[]) => { text: string; language: LanguageCode }[];
  label: (id: string) => string;
  image: (id: string) => string | undefined;
  needsAccess: boolean;
  reads: boolean;
  uiLang: LanguageCode;
  stage: number;
  /** This session finished the stage: a new star. */
  stageDone: boolean;
  onPlay: (stage: number) => void;
};

/** All three characters cheer; "see you tomorrow" without pushing (kids-ux). */
function Summary({
  reward,
  stickers,
  sayWords,
  label,
  image,
  needsAccess,
  reads,
  uiLang,
  stage,
  stageDone,
  onPlay,
}: SummaryProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [said] = useState(() => [
    { text: t('mini.done'), language: uiLang },
    ...(stickers.length > 0
      ? [{ text: t('mini.newStickers', { count: stickers.length }), language: uiLang }]
      : []),
    ...sayWords(stickers),
  ]);
  useEffect(() => {
    playFeedback('complete');
    return speakSequence(said);
  }, [said]);
  const goesOn = stageDone && stage < STAGE_COUNT;
  const size = Math.min((width - space.xl * 2 - space.md * 2) / 3, 120);
  const cheerSize = Math.min((width - space.xl * 2) / 3, 150);
  return (
    <>
      <Screen
        footer={
          <View style={styles.footer}>
            {needsAccess ? (
              // The first session is free; then a grown-up sees the plans (behind the gate).
              <PrimaryButton label={t('lock.parent')} onPress={() => router.replace('/paywall')} />
            ) : (
              <PrimaryButton
                label={t(goesOn ? 'mini.nextStage' : 'mini.again')}
                icon={goesOn ? 'next' : 'again'}
                iconOnly={!reads}
                onPress={() => onPlay(goesOn ? stage + 1 : stage)}
              />
            )}
            <SecondaryButton
              label={t('mini.home')}
              icon="home"
              iconOnly={!reads}
              onPress={() => goHome()}
            />
          </View>
        }
      >
        <View
          style={styles.cheer}
          {...(reads
            ? {}
            : {
                accessible: true,
                accessibilityRole: 'header' as const,
                accessibilityLabel: t('mini.done'),
              })}
        >
          {(['zeynep', 'nehir', 'kerem'] as const).map((id) => {
            const { Component } = CHARACTERS[id];
            // Three side by side must fit a small phone too.
            return <Component key={id} size={cheerSize} expression="happy" />;
          })}
        </View>
        {/* Said out loud; written only for children who have started to read. */}
        {reads ? (
          <ThemedText variant="title" accessibilityRole="header" style={styles.center}>
            {t('mini.done')}
          </ThemedText>
        ) : null}
        {stageDone ? (
          <Bounce trigger={1}>
            <View
              style={styles.star}
              accessible
              accessibilityLabel={t(goesOn ? 'mini.stageFinished' : 'mini.topicFinished')}
            >
              <StageStars done={stage} total={STAGE_COUNT} size={touchTarget.mini * 0.7} />
              {reads ? (
                <ThemedText variant="option" color="accentText" style={styles.center}>
                  {t(goesOn ? 'mini.stageFinished' : 'mini.topicFinished')}
                </ThemedText>
              ) : null}
            </View>
          </Bounce>
        ) : null}
        {stickers.length > 0 ? (
          <View style={styles.stickers}>
            {reads ? (
              <ThemedText color="textMuted" style={styles.center}>
                {t('mini.newStickers', { count: stickers.length })}
              </ThemedText>
            ) : null}
            <View style={styles.row}>
              {stickers.map((id, i) => (
                <Bounce key={id} trigger={i + 1}>
                  <Sticker image={image(id)} label={label(id)} size={size} />
                </Bounce>
              ))}
            </View>
          </View>
        ) : null}
        <View style={[styles.gems, { borderColor: colors.border }]}>
          <GemCount gems={reward.gems} />
        </View>
      </Screen>
      {reward.perfect || stageDone ? <Confetti /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  speaker: {
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.lg,
  },
  balloons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: space.xl,
    rowGap: space.md,
  },
  basketGame: {
    gap: space.xxl,
  },
  read: {
    alignItems: 'center',
    gap: space.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: space.md,
  },
  basket: {
    alignItems: 'center',
  },
  memory: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: space.md,
  },
  footer: {
    gap: space.md,
  },
  cheer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  center: {
    textAlign: 'center',
  },
  star: {
    alignItems: 'center',
    gap: space.sm,
  },
  stickers: {
    gap: space.sm,
  },
  gems: {
    alignItems: 'center',
  },
});
