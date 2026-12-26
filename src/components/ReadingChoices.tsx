import { useTranslation } from 'react-i18next';

import { READING_STAGES, type ReadingStage } from '@/features/profiles';

import { ChoiceCard } from './ChoiceCard';
import { KidArt, LettersArt, MiniArt } from './illustrations';

const ART = { none: MiniArt, starting: LettersArt, fluent: KidArt } as const;

/** "Can your child read?": the three answers a grown-up picks from (LNG-60). */
export function ReadingChoices({
  selected,
  onSelect,
}: {
  selected: ReadingStage | null;
  onSelect: (stage: ReadingStage) => void;
}) {
  const { t } = useTranslation();
  return READING_STAGES.map((stage) => {
    const Art = ART[stage];
    return (
      <ChoiceCard
        key={stage}
        title={t(`reading.${stage}.title`)}
        body={t(`reading.${stage}.body`)}
        art={<Art />}
        selected={selected === stage}
        onPress={() => onSelect(stage)}
      />
    );
  });
}
