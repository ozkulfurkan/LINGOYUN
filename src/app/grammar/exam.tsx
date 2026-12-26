import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { BlockProgress } from '@/components/BlockProgress';
import { CloseButton, GameFeedback } from '@/components/GameChrome';
import { GapSentence } from '@/components/GapSentence';
import { GrammarBadge } from '@/components/GrammarBadge';
import { PopIn } from '@/components/PopIn';
import { PrimaryButton } from '@/components/PrimaryButton';
import { QuizOptions } from '@/components/QuizOptions';
import { QuizPromptCard } from '@/components/QuizPromptCard';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { ThemedText } from '@/components/ThemedText';
import { findGrammarTopic } from '@/content/grammar';
import {
  buildLevelExam,
  GAP,
  GRAMMAR_LEVELS,
  hasBadge,
  isLevelOpen,
  isLevelPassed,
  PASS_MARK,
  recordLevel,
  type GrammarQuestion,
  type GrammarTopic,
} from '@/features/grammar';
import { findCourse, type CourseId, type LanguageCode } from '@/features/languages';
import { useActiveProfile } from '@/features/profiles';
import { seededRng } from '@/features/quiz/rng';
import { playFeedback } from '@/lib/feedback';
import { speak } from '@/lib/speech';
import { loadGrammar, saveGrammar } from '@/storage/grammar';
import { space, touchTarget } from '@/theme';

/** One exam level of a grammar topic: five questions, four to pass (LNG-49). */
export default function GrammarExamScreen() {
  const profile = useActiveProfile();
  const params = useLocalSearchParams<{ id?: string; level?: string }>();
  const [attempt, setAttempt] = useState(0);
  const topic = profile ? findGrammarTopic(profile.courseId, params.id ?? '') : undefined;
  const level = Number(params.level);
  if (
    !profile ||
    !topic ||
    topic.profileType !== profile.type ||
    !isLevelOpen(loadGrammar(profile.id, profile.courseId), topic.id, level)
  ) {
    return <Redirect href="/" />;
  }
  return (
    <Exam
      key={`${topic.id}:${level}:${attempt}`}
      profileId={profile.id}
      courseId={profile.courseId}
      profileType={topic.profileType}
      topic={topic}
      level={level}
      onRetry={() => setAttempt((n) => n + 1)}
    />
  );
}

type ExamProps = {
  profileId: string;
  courseId: CourseId;
  profileType: GrammarTopic['profileType'];
  topic: GrammarTopic;
  level: number;
  onRetry: () => void;
};

function Exam({ profileId, courseId, profileType, topic, level, onRetry }: ExamProps) {
  const { t } = useTranslation();
  const target = findCourse(courseId)!.targetLang;
  const [questions] = useState(() => buildLevelExam(topic, level, seededRng(Date.now())));
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [result, setResult] = useState<{ passed: boolean; badge: boolean } | null>(null);

  if (result) {
    return (
      <Result
        topic={topic}
        level={level}
        right={right}
        total={questions.length}
        {...result}
        onRetry={onRetry}
      />
    );
  }

  const question = questions[index];
  const onPick = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    const ok = i === question.answer;
    if (ok) setRight((n) => n + 1);
    playFeedback(ok ? 'correct' : 'wrong');
    speak(spokenAnswer(question), target);
  };

  const onContinue = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPick(null);
      return;
    }
    const before = loadGrammar(profileId, courseId);
    const after = recordLevel(before, topic.id, level, right);
    saveGrammar(profileId, courseId, after);
    const badge = !hasBadge(before, topic.id) && hasBadge(after, topic.id);
    setResult({ passed: isLevelPassed(right), badge });
    playFeedback(isLevelPassed(right) ? 'correct' : 'wrong');
  };

  const answered = pick !== null;
  const feedback = answered
    ? (question.why ??
      (pick === question.answer
        ? t(`game.correct.${profileType}`)
        : t('game.answerWas', { answer: question.options[question.answer] })))
    : null;

  return (
    <Screen
      footer={
        answered ? (
          <View style={styles.footer}>
            {feedback ? <GameFeedback text={feedback} /> : null}
            <PrimaryButton label={t('common.continue')} onPress={onContinue} />
          </View>
        ) : undefined
      }
    >
      <View style={styles.header}>
        <CloseButton />
        <BlockProgress
          answered={index + (answered ? 1 : 0)}
          blockSize={questions.length}
          blocks={1}
          label={t('grammar.progress', { current: index + 1, total: questions.length })}
        />
      </View>
      <ThemedText variant="label" color="textMuted">
        {`${topic.title} · ${t('grammar.level', { n: level })}`}
      </ThemedText>
      <Prompt question={question} pick={pick} target={target} />
      <QuizOptions
        questionKey={`${index}`}
        options={question.options.map((text, i) => ({ conceptId: `${index}:${i}`, text }))}
        onPick={onPick}
        reveal={pick === null ? undefined : { picked: pick, correct: question.answer }}
      />
    </Screen>
  );
}

/** The English heard after answering: the full sentence for a gap, else the right option. */
function spokenAnswer(q: GrammarQuestion): string {
  if (q.kind !== 'gap') return q.options[q.answer];
  const [before, after] = q.prompt.split(GAP);
  return `${before}${q.options[q.answer]}${after}`;
}

function Prompt({
  question,
  pick,
  target,
}: {
  question: GrammarQuestion;
  pick: number | null;
  target: LanguageCode;
}) {
  const { t } = useTranslation();
  if (question.kind === 'translate') {
    return (
      <QuizPromptCard
        prompt={question.prompt}
        hint={t('grammar.ask.translate')}
        onSpeak={() => speak(question.options[question.answer], target)}
      />
    );
  }
  if (question.kind === 'gap') {
    const [before, after] = question.prompt.split(GAP);
    return (
      <>
        <ThemedText variant="option">{t('grammar.ask.gap')}</ThemedText>
        <GapSentence
          before={before}
          after={after ?? ''}
          filled={pick === null ? undefined : question.options[question.answer]}
        />
      </>
    );
  }
  return <ThemedText variant="option">{t('grammar.ask.correct')}</ThemedText>;
}

function Result({
  topic,
  level,
  right,
  total,
  passed,
  badge,
  onRetry,
}: {
  topic: GrammarTopic;
  level: number;
  right: number;
  total: number;
  passed: boolean;
  badge: boolean;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  const next = passed && level < GRAMMAR_LEVELS;
  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {next ? (
            <PrimaryButton
              label={t('grammar.result.next')}
              onPress={() =>
                router.replace({
                  pathname: '/grammar/exam',
                  params: { id: topic.id, level: String(level + 1) },
                })
              }
            />
          ) : passed ? null : (
            <PrimaryButton label={t('grammar.result.retry')} onPress={onRetry} />
          )}
          <SecondaryButton label={t('grammar.result.back')} onPress={() => router.back()} />
        </View>
      }
    >
      <View style={styles.center}>
        <PopIn>
          <GrammarBadge
            label={topic.badge}
            earned={passed && level === GRAMMAR_LEVELS}
            passed={passed ? level : level - 1}
            size={touchTarget.mini * 3}
          />
        </PopIn>
      </View>
      <ThemedText variant="title" accessibilityRole="header">
        {passed ? t('grammar.result.passed') : t('grammar.result.failed')}
      </ThemedText>
      <ThemedText>{t('grammar.result.score', { right, total })}</ThemedText>
      {passed ? null : (
        <ThemedText color="textMuted">{t('grammar.result.need', { count: PASS_MARK })}</ThemedText>
      )}
      {badge ? (
        <ThemedText variant="option" color="accentText">
          {t('grammar.result.badge', { title: topic.title })}
        </ThemedText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  footer: {
    gap: space.md,
  },
  center: {
    alignItems: 'center',
    paddingVertical: space.lg,
  },
});
