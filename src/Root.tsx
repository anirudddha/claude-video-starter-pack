import {Composition} from 'remotion';
import {Check3D, CheckCase, CheckPsych} from './setup-check';

// Register each video's Composition and thumbnail Still here (all earlier videos deleted 2026-12-04).
// The Check* compositions are for `npm run setup:check` (same output on every machine); keep them.
export const Root = () => (
  <>
    <Composition id="CheckPsych" component={CheckPsych} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="CheckCase" component={CheckCase} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="Check3D" component={Check3D} width={1080} height={1920} fps={30} durationInFrames={60} />
  </>
);
