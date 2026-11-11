import type {ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CORAL, CREAM, INK, sora} from './kit';

// Reusable 9:16 cover. Keep the key content inside y 285-1635: that is what the 4:5 profile grid shows.
export type ThumbProps = {
  tag: string;
  lines: [text: string, highlight?: boolean][];
  footer: string;
  bg: string;
  logo?: string; // path inside 01_raw, e.g. 'images/logo.png'
  art?: ReactNode;
};

export const Thumbnail = ({tag, lines, footer, bg, logo, art}: ThumbProps) => (
  <AbsoluteFill style={{background: bg, fontFamily: sora, color: INK}}>
    {art}
    {logo && <Img src={staticFile(logo)} style={{position: 'absolute', top: 20, left: 390, width: 300, height: 300, objectFit: 'contain'}} />}
    <div style={{position: 'absolute', top: 310, width: '100%', textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: INK, color: CREAM, fontWeight: 600, fontSize: 34, letterSpacing: '0.12em', padding: '12px 28px', borderRadius: 40}}>
        {tag}
      </span>
    </div>
    <div style={{position: 'absolute', top: 410, left: 70, width: 940, textAlign: 'center', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.08}}>
      {lines.map(([text, highlight], i) => (
        <div key={i} style={{fontSize: highlight ? 150 : 112, marginTop: highlight ? 18 : 0}}>
          <span style={highlight ? {background: CORAL, color: CREAM, padding: '0 26px', borderRadius: 24} : undefined}>{text}</span>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 1560, width: '100%', textAlign: 'center', fontWeight: 600, fontSize: 52}}>{footer}</div>
  </AbsoluteFill>
);
