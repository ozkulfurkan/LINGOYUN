import { createElement } from 'react';

import { SilhouetteContext } from '../clay';
import { wordArt } from './index';

/**
 * Draws the picture of a word by its image id; nothing when it has none.
 * `silhouette` draws only its shadow shape ("find the shadow" game).
 */
export function WordPicture({
  image,
  size,
  silhouette = false,
}: {
  image: string | undefined;
  size: number;
  silhouette?: boolean;
}) {
  const art = wordArt(image);
  if (!art) return null;
  // createElement: the component comes from a static registry, not made per render.
  const picture = createElement(art, { size });
  return silhouette ? (
    <SilhouetteContext.Provider value>{picture}</SilhouetteContext.Provider>
  ) : (
    picture
  );
}
