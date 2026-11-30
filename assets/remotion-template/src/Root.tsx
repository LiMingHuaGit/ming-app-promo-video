import {Composition} from 'remotion';
import {BetterCatStoryboardV7, BETTER_CAT_STORYBOARD_V7_FRAMES} from './bettercat/BetterCatStoryboardV7';
import {BetterCatStoryboardV7Vertical, BETTER_CAT_STORYBOARD_V7_VERTICAL_FRAMES} from './bettercat/BetterCatStoryboardV7Vertical';
import {FontGate} from './lib/FontGate';

const WrappedStoryboard = () => (
  <FontGate>
    <BetterCatStoryboardV7 />
  </FontGate>
);

const WrappedVerticalStoryboard = () => (
  <FontGate>
    <BetterCatStoryboardV7Vertical />
  </FontGate>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="BetterCatStoryboardV7"
      component={WrappedStoryboard}
      durationInFrames={BETTER_CAT_STORYBOARD_V7_FRAMES}
      fps={60}
      width={1920}
      height={1080}
    />
    <Composition
      id="BetterCatStoryboardV7Vertical"
      component={WrappedVerticalStoryboard}
      durationInFrames={BETTER_CAT_STORYBOARD_V7_VERTICAL_FRAMES}
      fps={60}
      width={1080}
      height={1920}
    />
  </>
);
