import { render } from '@testing-library/react-native';

import { artPalette } from '@/theme/artPalette';

import { silhouetteMatrix } from './clay';
import { WordPicture } from './words/WordPicture';

const json = (tree: unknown) => JSON.stringify(tree);

describe('silhouette mode ("find the shadow")', () => {
  it('builds a colour matrix that paints one colour and keeps alpha', () => {
    expect(silhouetteMatrix('#FF8000')).toBe('0 0 0 0 1 0 0 0 0 0.502 0 0 0 0 0 0 0 0 1 0');
    expect(silhouetteMatrix(artPalette.silhouette).split(' ')).toHaveLength(20);
  });

  it('draws a picture through the filter only when asked', async () => {
    const plain = await render(<WordPicture image="animal.cat" size={64} />);
    expect(json(plain.toJSON())).not.toContain('-sil');
    plain.unmount();
    const shadow = await render(<WordPicture image="animal.cat" size={64} silhouette />);
    expect(json(shadow.toJSON())).toContain('-sil');
  });
});
