import { render, screen } from '@testing-library/react-native';

import { storiesFor } from '@/content/stories';
import { wordArt } from './words';
import { hasStoryArt, StoryArt } from './StoryArt';

jest.mock('./words/WordPicture', () => {
  const { Text } = jest.requireActual('react-native');
  return { WordPicture: ({ image }: { image: string }) => <Text>{image}</Text> };
});

const stories = [...storiesFor('tr-en', 'kid'), ...storiesFor('tr-en', 'adult')];

describe('story pictures (LNG-56)', () => {
  it('has a picture for every story', () => {
    expect(stories.length).toBeGreaterThan(0);
    expect(stories.map((s) => s.id).filter((id) => !hasStoryArt(id))).toEqual([]);
  });

  it.each(stories.map((s) => s.id))('%s draws, with pictures that exist', async (id) => {
    await render(<StoryArt id={id} size={86} />);
    const used = screen.queryAllByText(/\./, { includeHiddenElements: true });
    if (id.startsWith('kid.')) expect(used.length).toBeGreaterThan(0);
    for (const u of used) expect(wordArt(u.props.children as string)).not.toBeNull();
  });
});
