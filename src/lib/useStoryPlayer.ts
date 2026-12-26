import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { narrationOf } from '@/content/stories/audio';
import type { LanguageCode } from '@/features/languages';
import { storySentences, type Story } from '@/features/stories';
import { narrate, readAloud, stopSpeaking } from '@/lib/speech';

/**
 * Plays a story sentence by sentence and says which one is being read: the
 * recording, or the phone's voice where there is none or it cannot play.
 */
export function useStoryPlayer(story: Story, language: LanguageCode, onFinished: () => void) {
  const sentences = useMemo(() => storySentences(story), [story]);
  // Kept: a new object each render would make `play` new too.
  const narration = useMemo(() => narrationOf(story.id), [story.id]);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const atEnd = useRef(onFinished);
  useEffect(() => {
    atEnd.current = onFinished;
  });

  // Leaving the screen stops the voice.
  useEffect(() => stopSpeaking, []);

  const play = useCallback(
    (from: number, slow = false) => {
      const finish = () => {
        setPlaying(false);
        setCurrent(null);
        setFinished(true);
        atEnd.current();
      };
      const playByPhone = (start: number) =>
        readAloud(
          sentences.slice(start).map((s) => ({ text: s.target, language })),
          { slow, onPart: (i) => setCurrent(start + i), onDone: finish },
        );
      setPlaying(true);
      setFinished(false);
      if (!narration) {
        playByPhone(from);
        return;
      }
      narrate(narration, {
        from,
        slow,
        onPart: setCurrent,
        onDone: finish,
        onFail: playByPhone,
      });
    },
    [sentences, narration, language],
  );

  const pause = useCallback(() => {
    stopSpeaking();
    setPlaying(false);
  }, []);

  return { sentences, narration, current, playing, finished, play, pause };
}
