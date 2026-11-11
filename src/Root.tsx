import {Composition, Still} from 'remotion';
import {HALO_SECONDS, HaloThumbnail} from './halo';
import {HaloReel} from './halo-reel';

export const Root = () => (
  <>
    <Composition id="HaloReel" component={HaloReel} width={1080} height={1920} fps={30} durationInFrames={HALO_SECONDS * 30} />
    <Still id="HaloThumbnail" component={HaloThumbnail} width={1080} height={1920} />
  </>
);
