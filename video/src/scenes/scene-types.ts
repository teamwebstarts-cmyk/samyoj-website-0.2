import type { SceneCopy } from "../copy/content";
import type { CanvasLayout } from "../layout";

export type SceneProps = {
  copy: SceneCopy;
  layout: CanvasLayout;
  /** Duration of this scene after cut-specific timing is applied. */
  durationInFrames: number;
};
