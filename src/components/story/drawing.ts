import type { ComponentType } from 'react';

export type DrawingProps = { size: number; look: string };

/** An actor's drawing, in a square box standing at 92 % of its height. */
export type StoryDrawing = {
  Body: ComponentType<DrawingProps>;
  /** Drawn over the body; it can move on its own. */
  Head?: ComponentType<DrawingProps>;
  /** The look starts with a mood of art/face.tsx. */
  mood?: boolean;
  /** Any other looks it knows; a test checks the scenes against them. */
  looks?: readonly string[];
};
