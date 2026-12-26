import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Share, StyleSheet, View } from 'react-native';

import { BlockProgress } from '@/components/BlockProgress';
import { CloseButton } from '@/components/GameChrome';
import { GapSentence } from '@/components/GapSentence';
import { PopIn } from '@/components/PopIn';
import { PressScale } from '@/components/PressScale';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { examBank } from '@/content/exam';
import { talkNarration } from '@/content/exam/audio';
import {
  answerExam,
  beginSection,
  courseBandFor,
  examProgress,
  examResult,
  GAP,
  PLAN,
  SECTIONS,
  startExam,
  timeLeft,
  timeUp,
  toRecord,
  type ExamRecord,
  type ExamState,
  type ListeningPassage,
  type ReadingPassage,
} from '@/features/exam';
import { findCourse, type LanguageCode } from '@/features/languages';
import { defaultCourseId } from '@/features/onboarding/flow';
import { seededRng } from '@/features/quiz/rng';
import { useActiveProfile } from '@/features/profiles';
import { changeLevel } from '@/lib/changeLevel';
import { goHome } from '@/lib/goHome';
import { narrate, readAloud, stopSpeaking } from '@/lib/speech';
import { saveExamRecord } from '@/storage/exam';
import { space, stroke, touchTarget, useTheme } from '@/theme';

/**
 * Pitches of a talk's speakers in order of first line, for when the recording
 * cannot play: the phone has one voice, so the second speaker is read lower.
 */
const SPEAKER_PITCHES = [1.1, 0.75] as const;

function speakerPitch(passage: ListeningPassage, speaker: string): number {
  const order = [...new Set(passage.lines.map((l) => l.speaker))];
  return SPEAKER_PITCHES[Math.min(order.indexOf(speaker), SPEAKER_PITCHES.length - 1)];
}

/** Plays of a talk allowed. */
const MAX_PLAYS = 2;

/** The free proficiency test itself: three timed, adaptive sections (LNG-52). */
export default function LevelTestRun() {
  const [attempt, setAttempt] = useState(0);
  return <Run key={attempt} onAgain={() => setAttempt((n) => n + 1)} />;
}

function Run({ onAgain }: { onAgain: () => void }) {
  const { t, i18n } = useTranslation();
  const target = findCourse(defaultCourseId(i18n.language))!.targetLang;
  const [rng] = useState(() => seededRng(Date.now()));
  const [state, setState] = useState<ExamState>(() => startExam(examBank, rng, Date.now()));
  /** The section whose intro was passed; the clock runs only after it. */
  const [begun, setBegun] = useState(-1);
  const [pick, setPick] = useState<number | null>(null);
  const [record, setRecord] = useState<ExamRecord | null>(null);
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  /** Moves to a new state; a finished test is saved once, here. */
  const advance = (nextState: ExamState) => {
    setPick(null);
    setState(nextState);
    if (nextState.done && !record) {
      const r = toRecord(examResult(nextState), Date.now());
      saveExamRecord(r, nextState.mistakes);
      setRecord(r);
    }
  };

  // The section's time ran out: what is left counts as not answered.
  const now = useClock(begun === state.section && !state.done, (at) => {
    const s = latest.current;
    if (s.done || timeLeft(s, at) > 0) return;
    stopSpeaking();
    advance(timeUp(s, examBank, rng, at));
  });

  // Leaving the test stops a talk being read.
  useEffect(() => stopSpeaking, []);

  if (record) {
    return <Result record={record} mistakes={state.mistakes.length} onAgain={onAgain} />;
  }
  if (state.done || !state.current) return null;

  const section = SECTIONS[state.section];
  if (begun !== state.section) {
    return (
      <SectionIntro
        n={state.section + 1}
        onBegin={() => {
          setState(beginSection(state, Date.now()));
          setBegun(state.section);
        }}
      />
    );
  }

  const shown = state.current;
  const progress = examProgress(state);
  const next = (choice: number | null) => {
    stopSpeaking();
    advance(answerExam(state, choice, examBank, rng, Date.now()));
  };
  // Until the first tick `now` can be older than the section's start.
  const seconds = Math.min(PLAN[section].minutes * 60, Math.ceil(timeLeft(state, now) / 1000));
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const unitKey = `${shown.passage?.id ?? shown.question.prompt}`;

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <PrimaryButton label={t('levelTest.next')} onPress={() => pick !== null && next(pick)} />
          <SecondaryButton label={t('levelTest.dontKnow')} onPress={() => next(null)} />
        </View>
      }
    >
      <View style={styles.header}>
        <CloseButton />
        <BlockProgress
          answered={progress.units}
          blockSize={progress.total}
          blocks={1}
          label={t('levelTest.progress', {
            section: t(`levelTest.sections.${section}`),
            current: Math.min(progress.units + 1, progress.total),
            total: progress.total,
          })}
        />
      </View>
      <ThemedText variant="label" color="textMuted" accessibilityLiveRegion="polite">
        {`${t(`levelTest.sections.${section}`)} · ${t('levelTest.timeLeft', { time: clock })}`}
      </ThemedText>
      {shown.section === 'reading' && shown.passage ? (
        <Passage passage={shown.passage as ReadingPassage} />
      ) : null}
      {shown.section === 'listening' && shown.passage ? (
        <Talk key={unitKey} passage={shown.passage as ListeningPassage} target={target}>
          <Question shown={shown} pick={pick} onPick={setPick} />
        </Talk>
      ) : (
        <Question shown={shown} pick={pick} onPick={setPick} />
      )}
    </Screen>
  );
}

/** Ticks once a second while running, for the section clock; `onTick` sees each time. */
function useClock(running: boolean, onTick: (now: number) => void): number {
  const [now, setNow] = useState(() => Date.now());
  const tick = useRef(onTick);
  useEffect(() => {
    tick.current = onTick;
  });
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const at = Date.now();
      setNow(at);
      tick.current(at);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);
  return now;
}

function SectionIntro({ n, onBegin }: { n: number; onBegin: () => void }) {
  const { t } = useTranslation();
  const section = SECTIONS[n - 1];
  return (
    <Screen footer={<PrimaryButton label={t('levelTest.begin')} onPress={onBegin} />}>
      <View style={styles.header}>
        <CloseButton />
      </View>
      <ThemedText variant="label" color="accentText">
        {t('levelTest.sectionIntro', { n, total: SECTIONS.length })}
      </ThemedText>
      <ThemedText variant="title" accessibilityRole="header">
        {t(`levelTest.sections.${section}`)}
      </ThemedText>
      {section === 'listening' ? (
        <ThemedText color="textMuted">{t('levelTest.listenFirst')}</ThemedText>
      ) : null}
    </Screen>
  );
}

function Passage({ passage }: { passage: ReadingPassage }) {
  const { colors, radii } = useTheme();
  return (
    <View
      style={[
        styles.passage,
        { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.md },
      ]}
    >
      <ThemedText variant="option">{passage.title}</ThemedText>
      {passage.paragraphs.map((p, i) => (
        <ThemedText key={i}>{p}</ThemedText>
      ))}
    </View>
  );
}

/** A talk: heard (twice at most) before its questions open. The text stays hidden. */
function Talk({
  passage,
  target,
  children,
}: {
  passage: ListeningPassage;
  target: LanguageCode;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const play = () => {
    setPlaying(true);
    setPlays((n) => n + 1);
    const onDone = () => setPlaying(false);
    /** Read by the phone: a talk without a recording, or when it cannot play. */
    const playByPhone = (from: number) =>
      readAloud(
        passage.lines.slice(from).map((l) => ({
          text: l.text,
          language: target,
          pitch: speakerPitch(passage, l.speaker),
        })),
        { onDone },
      );
    const narration = talkNarration(passage.id);
    if (narration) narrate(narration, { onDone, onFail: playByPhone });
    else playByPhone(0);
  };
  return (
    <>
      <ThemedText>{passage.context}</ThemedText>
      {playing ? (
        <ThemedText variant="option" color="accentText" accessibilityLiveRegion="polite">
          {t('levelTest.listening')}
        </ThemedText>
      ) : plays < MAX_PLAYS ? (
        <SecondaryButton
          label={plays === 0 ? t('levelTest.listen') : t('levelTest.listenAgain')}
          onPress={play}
        />
      ) : null}
      {plays > 0 && !playing ? children : null}
    </>
  );
}

function Question({
  shown,
  pick,
  onPick,
}: {
  shown: NonNullable<ExamState['current']>;
  pick: number | null;
  onPick: (i: number) => void;
}) {
  const { t } = useTranslation();
  const { colors, radii } = useTheme();
  const q = shown.question;
  const gap = shown.section === 'structure' && q.prompt.includes(GAP);
  const [before, after] = q.prompt.split(GAP);
  return (
    <>
      {gap ? (
        <>
          <ThemedText color="textMuted">{t('levelTest.ask.gap')}</ThemedText>
          <GapSentence
            before={before}
            after={after ?? ''}
            filled={pick === null ? undefined : q.options[pick]}
          />
        </>
      ) : (
        <ThemedText variant="option">{q.prompt}</ThemedText>
      )}
      <View style={styles.options} accessibilityRole="radiogroup">
        {q.options.map((option, i) => {
          const selected = pick === i;
          return (
            <PressScale
              key={`${q.prompt}:${option}`}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={option}
              onPress={() => onPick(i)}
              style={[
                styles.option,
                {
                  borderRadius: radii.md,
                  backgroundColor: selected ? colors.surfaceInverse : colors.surface,
                  borderColor: selected ? colors.accentText : colors.border,
                  borderWidth: selected ? stroke.thick : stroke.thin,
                },
              ]}
            >
              <ThemedText variant="body" color={selected ? 'onSurfaceInverse' : 'text'}>
                {option}
              </ThemedText>
            </PressScale>
          );
        })}
      </View>
    </>
  );
}

function Result({
  record,
  mistakes,
  onAgain,
}: {
  record: ExamRecord;
  mistakes: number;
  onAgain: () => void;
}) {
  const { t } = useTranslation();
  const profile = useActiveProfile();
  const { colors, radii } = useTheme();
  const name = t(`levels.cefr.${record.level}`);
  /**
   * A grown-up's path moves to this level. Without a profile, or while a child
   * plays, nothing moves: onboarding offers the result to a new grown-up.
   */
  const learn = () => {
    if (profile?.type === 'adult') changeLevel(profile, courseBandFor(record.level));
    goHome();
  };
  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <PrimaryButton label={t('levelTest.result.learn')} onPress={learn} />
          <SecondaryButton
            label={t('levelTest.result.share')}
            onPress={() =>
              void Share.share({
                message: t('levelTest.result.shareText', {
                  level: record.level,
                  name,
                  score: record.score,
                }),
              })
            }
          />
          <SecondaryButton label={t('levelTest.result.again')} onPress={onAgain} />
        </View>
      }
    >
      <ThemedText variant="label" color="textMuted">
        {t('levelTest.result.title')}
      </ThemedText>
      <PopIn>
        <View
          style={[
            styles.levelCard,
            { backgroundColor: colors.surfaceInverse, borderRadius: radii.lg },
          ]}
        >
          <ThemedText variant="word" color="onSurfaceInverse" accessibilityRole="header">
            {record.level}
          </ThemedText>
          <ThemedText variant="title" color="onSurfaceInverse" style={styles.centered}>
            {name}
          </ThemedText>
          <ThemedText color="onSurfaceInverse">
            {t('levelTest.result.score', { score: record.score })}
          </ThemedText>
        </View>
      </PopIn>
      <ThemedText>{t(`levelTest.result.can.${record.level}`)}</ThemedText>
      <ThemedText variant="option">{t('levelTest.result.sections')}</ThemedText>
      {SECTIONS.map((section) => (
        <View key={section} style={styles.sectionRow}>
          <View style={styles.sectionHead}>
            <ThemedText style={styles.grow}>{t(`levelTest.sections.${section}`)}</ThemedText>
            <ThemedText variant="option" color="accentText">
              {`${record.sections[section].level} · ${record.sections[section].score}`}
            </ThemedText>
          </View>
          <View
            style={[
              styles.track,
              { backgroundColor: colors.surfaceShade, borderRadius: radii.pill },
            ]}
          >
            <View
              style={[
                styles.fill,
                {
                  width: `${Math.max(2, record.sections[section].score)}%`,
                  backgroundColor: colors.accent,
                  borderRadius: radii.pill,
                },
              ]}
            />
          </View>
        </View>
      ))}
      {mistakes > 0 ? (
        <SecondaryButton
          label={t('levelTest.review.open', { count: mistakes })}
          onPress={() => router.push('/level-test/review')}
        />
      ) : null}
      <ThemedText variant="caption" color="textMuted">
        {t('levelTest.result.note')}
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  footer: { gap: space.md },
  passage: { gap: space.md, padding: space.lg, borderWidth: stroke.thin },
  options: { gap: space.sm },
  option: {
    minHeight: touchTarget.adult + space.md,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  levelCard: { alignItems: 'center', gap: space.sm, padding: space.xl },
  sectionRow: { gap: space.xs },
  sectionHead: { flexDirection: 'row', alignItems: 'center' },
  track: { height: space.sm, overflow: 'hidden' },
  fill: { height: '100%' },
  grow: { flex: 1 },
  centered: { textAlign: 'center' },
});
