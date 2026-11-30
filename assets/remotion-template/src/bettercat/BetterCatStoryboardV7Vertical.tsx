import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from '../brand/tokens';
import {E, mix, prog} from '../lib/anim';
import {PRODUCT_CONFIG} from '../productConfig';
import {BetterCatPhone3D, ScreenSlideDirection} from './BetterCatPhone3D';
import {FlowingDitherBackground} from './FlowingDitherBackground';

const PAPER = '#FFFFFF';
const ORANGE_DARK = '#9E4E2E';
const PERIOD_RED = '#E24F57';
const TOTAL = 1980;
const PHONE_SCALE = 1.72;
const PHONE_CENTER_X = 540;
const PHONE_CENTER_NO_COPY_Y = 960;
const PHONE_CENTER_WITH_COPY_Y = 1080;
const PHONE_CENTER_END_Y = 1180;

const pad = (n: number, width: number) => String(Math.round(n)).padStart(width, '0');
const uiPath = (n: number) => `ui/frames/${pad(n, 6)}.png`;
const minePath = (n: number) => `ui/user-recordings/mine/${pad(n, 6)}.png`;
const siameseKittenLiePath = (n: number) => `cat/cat/siamese-kitten-lie-${pad(n, 4)}.png`;
const siameseKittenRunPath = (n: number) => `cat/cat/siamese-kitten-run-${pad(n, 4)}.png`;
const clamp = (value: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
const segment = (frame: number, from: number, to: number, sourceFrom: number, sourceTo: number) =>
  Math.round(mix(sourceFrom, sourceTo, prog(frame, from, to, E.linear)));
const withRedPeriods = (text: string) => text.split(/(\.)/g).map((part, index) => (
  part === '.' ? <span key={`${part}-${index}`} style={{color: PERIOD_RED}}>{part}</span> : part
));
const phonePose = (frame: number) => {
  if (frame < 160) return {yaw: -18, pitch: -3, roll: -5};
  if (frame < 230) {
    const p = prog(frame, 160, 230, E.inOut);
    return {yaw: mix(-18, 0, p), pitch: mix(-3, 0, p), roll: mix(-5, 0, p)};
  }
  if (frame < 430) return {yaw: 0, pitch: 0, roll: 0};
  if (frame < 675) {
    const p = prog(frame, 430, 480, E.inOut);
    return {yaw: mix(0, 12, p), pitch: 0, roll: 0};
  }
  if (frame < 900) {
    const p = prog(frame, 675, 735, E.inOut);
    return {yaw: mix(12, -14, p), pitch: 0, roll: 0};
  }
  if (frame < 1400) {
    const p = prog(frame, 900, 960, E.inOut);
    return {yaw: mix(-14, 16, p), pitch: 0, roll: 0};
  }
  if (frame < 1665) {
    const p = prog(frame, 1400, 1460, E.inOut);
    return {yaw: mix(16, -15, p), pitch: 0, roll: 0};
  }
  const p = prog(frame, 1665, 1740, E.inOut);
  return {yaw: mix(-15, 0, p), pitch: 0, roll: 0};
};

const phoneCenterY = (frame: number) => {
  if (frame < 420) return PHONE_CENTER_NO_COPY_Y;
  if (frame < 480) {
    return mix(PHONE_CENTER_NO_COPY_Y, PHONE_CENTER_WITH_COPY_Y, prog(frame, 420, 480, E.inOut));
  }
  if (frame < 1665) return PHONE_CENTER_WITH_COPY_Y;
  return mix(PHONE_CENTER_WITH_COPY_Y, PHONE_CENTER_END_Y, prog(frame, 1665, 1740, E.inOut));
};

type PhoneProps = {
  src: string;
  nextSrc?: string;
  transition?: number;
  slideDirection?: ScreenSlideDirection;
  centerX: number;
  centerY: number;
  stageScale: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  opacity?: number;
  zIndex?: number;
};

const Phone: React.FC<PhoneProps> = ({
  src,
  nextSrc = src,
  transition = 0,
  slideDirection = 'left',
  centerX,
  centerY,
  stageScale,
  yaw = 0,
  pitch = 0,
  roll = 0,
  opacity = 1,
  zIndex = 2,
}) => (
  <BetterCatPhone3D
    screenSrc={staticFile(src)}
    screenNextSrc={staticFile(nextSrc)}
    screenTransition={transition}
    screenSlideDirection={slideDirection}
    yaw={yaw}
    pitch={pitch}
    roll={roll}
    opacity={opacity}
    stageLeft={centerX - 535 * stageScale}
    stageTop={centerY - 540 * stageScale}
    stageScale={stageScale}
    zIndex={zIndex}
  />
);

const Stage: React.FC<{frame: number}> = ({frame}) => (
  <div style={{position: 'absolute', inset: 0, zIndex: 0, opacity: prog(frame, 124, 160, E.smooth)}}>
    <FlowingDitherBackground />
  </div>
);

const Copy: React.FC<{
  frame: number;
  from: number;
  to: number;
  eyebrow: string;
  lines: string[];
  top: number;
  fontSize?: number;
  align?: 'left' | 'center';
}> = ({frame, from, to, eyebrow, lines, top, fontSize = 66, align = 'center'}) => {
  const enter = prog(frame, from, from + 34, E.out);
  const leave = prog(frame, to - 30, to, E.in);
  const opacity = enter * (1 - leave);
  return (
    <div
      style={{
        position: 'absolute', left: 70, top, width: 940, zIndex: 30, textAlign: align, opacity,
        transform: `translateY(${(1 - enter) * 28 - leave * 22}px)`,
      }}
    >
      <div style={{fontFamily: FONT.mono, fontSize: 17, fontWeight: 650, letterSpacing: '0.15em', color: ORANGE_DARK, marginBottom: 16}}>
        {eyebrow}
      </div>
      {lines.map((line) => (
        <div key={line} style={{fontFamily: FONT.sans, fontSize, lineHeight: 0.96, fontWeight: 650, letterSpacing: '-0.058em', color: C.ink}}>
          {withRedPeriods(line)}
        </div>
      ))}
    </div>
  );
};

const YarnBall: React.FC<{x: number; y: number; rotation: number; squash: number; opacity: number}> = ({x, y, rotation, squash, opacity}) => (
  <div style={{position: 'absolute', left: x - 72, top: y - 72, width: 144, height: 144, opacity, transform: `scaleX(${2 - squash}) scaleY(${squash})`, transformOrigin: '50% 50%', zIndex: 5, filter: 'drop-shadow(0 20px 18px rgba(0,0,0,0.16))'}}>
    <svg width="144" height="144" viewBox="0 0 156 156" fill="none" style={{transform: `rotate(${rotation}deg)`, transformOrigin: '50% 50%'}}>
      <circle cx="78" cy="78" r="67" fill="#08090A" />
      <path d="M26 48C57 25 108 27 132 58" stroke="#343537" strokeWidth="8" strokeLinecap="round" />
      <path d="M18 79C52 55 112 54 139 84" stroke="#242527" strokeWidth="7" strokeLinecap="round" />
      <path d="M28 112C58 87 103 86 130 112" stroke="#3B3C3F" strokeWidth="7" strokeLinecap="round" />
      <path d="M52 17C38 52 43 105 70 138" stroke="#2E2F31" strokeWidth="7" strokeLinecap="round" />
      <path d="M93 13C73 49 76 105 101 141" stroke="#414245" strokeWidth="7" strokeLinecap="round" />
      <path d="M126 34C99 61 92 106 104 136" stroke="#1D1E20" strokeWidth="6" strokeLinecap="round" />
    </svg>
  </div>
);

const OpeningStory: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= 160) return null;
  const drop = prog(frame, 12, 50, E.in);
  const rebound = prog(frame, 50, 70, E.out);
  const ballY = frame < 50 ? mix(-120, 1080, drop) : 1080 - Math.sin(rebound * Math.PI) * 42;
  const roll = prog(frame, 62, 118, E.smooth);
  const ballWorldX = mix(360, 690, roll);
  const cameraFirst = mix(0, 420, prog(frame, 62, 118, E.smooth));
  const cameraX = mix(cameraFirst, 1420, prog(frame, 118, 160, E.inOut));
  const ballX = ballWorldX - cameraX;
  const impact = prog(frame, 49, 53, E.out) * (1 - prog(frame, 53, 68, E.out));
  const squash = 1 - impact * 0.24;
  const ballOpacity = prog(frame, 12, 18, E.out) * (1 - prog(frame, 145, 156, E.in));
  const trailLength = 330 * roll;
  const attachX = ballX - 52;
  const attachY = ballY + 15;
  const catRunProgress = prog(frame, 106, 148, E.smooth);
  const catRunDistance = 230 * catRunProgress;
  const catX = 1250 - catRunDistance - cameraX;
  const catLieIndex = 1 + (Math.floor(Math.max(0, frame - 82) / 6) % 7);
  const catRunIndex = 1 + (Math.floor(catRunDistance / 40) % 6);
  const catRunBlend = prog(frame, 104, 112, E.out);
  const pose = phonePose(frame);

  return (
    <AbsoluteFill style={{zIndex: 4, pointerEvents: 'none'}}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible', zIndex: 3, opacity: clamp(roll * 4) * (1 - prog(frame, 142, 154, E.in))}}>
        <path d={`M ${attachX} ${attachY} C ${attachX - trailLength * 0.18} ${attachY + 28 * roll}, ${attachX - trailLength * 0.64} ${attachY - 18 * roll}, ${attachX - trailLength} ${attachY + 10 * Math.sin(roll * Math.PI * 1.3)}`} fill="none" stroke="#090A0B" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: ballX - 92, top: 1148, width: 184, height: 30, borderRadius: '50%', background: 'rgba(0,0,0,0.10)', filter: 'blur(14px)', opacity: ballOpacity * prog(frame, 40, 58, E.out), zIndex: 2}} />
      <div style={{position: 'absolute', left: catX - 205, top: 795, width: 410, height: 410, zIndex: 4, filter: 'drop-shadow(0 26px 24px rgba(28,18,20,0.13))'}}>
        <Img src={staticFile(siameseKittenLiePath(catLieIndex))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', transform: 'scaleX(-1)', opacity: 1 - catRunBlend}} />
        <Img src={staticFile(siameseKittenRunPath(catRunIndex))} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', transform: 'scaleX(-1)', opacity: catRunBlend}} />
      </div>
      <YarnBall x={ballX} y={ballY} rotation={roll * 520} squash={squash} opacity={ballOpacity} />
      <Phone src={uiPath(1800)} centerX={PHONE_CENTER_X} centerY={PHONE_CENTER_NO_COPY_Y} stageScale={PHONE_SCALE} yaw={pose.yaw} pitch={pose.pitch} roll={pose.roll} opacity={prog(frame, 145, 158, E.out)} zIndex={10} />
    </AbsoluteFill>
  );
};

const CleanPhoneOpening: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= 160) return null;
  const reveal = prog(frame, 18, 72, E.out);
  const settle = prog(frame, 28, 142, E.inOut);
  const pose = phonePose(frame);
  return (
    <Phone
      src={uiPath(1800)}
      centerX={PHONE_CENTER_X}
      centerY={mix(1040, PHONE_CENTER_NO_COPY_Y, settle)}
      stageScale={mix(1.48, PHONE_SCALE, settle)}
      yaw={pose.yaw}
      pitch={pose.pitch}
      roll={pose.roll}
      opacity={reveal}
      zIndex={10}
    />
  );
};

const CalendarPages: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 1200 || frame >= 1510) return null;
  const handoff = prog(frame, 1498, 1510, E.in);
  let src = uiPath(1081);
  let nextSrc = uiPath(1001);
  let transition = prog(frame, 1220, 1260, E.inOut);

  if (frame >= 1260 && frame < 1320) {
    src = uiPath(1001);
    nextSrc = uiPath(941);
    transition = prog(frame, 1280, 1320, E.inOut);
  } else if (frame >= 1320 && frame < 1380) {
    src = uiPath(941);
    nextSrc = uiPath(1140);
    transition = prog(frame, 1340, 1380, E.inOut);
  } else if (frame >= 1380 && frame < 1450) {
    src = uiPath(1140);
    nextSrc = uiPath(1220);
    transition = prog(frame, 1400, 1450, E.inOut);
  } else if (frame >= 1450) {
    src = uiPath(1220);
    nextSrc = uiPath(1300);
    transition = prog(frame, 1450, 1500, E.inOut);
  }

  const pose = phonePose(frame);
  return <Phone src={src} nextSrc={nextSrc} transition={transition} slideDirection="left" centerX={PHONE_CENTER_X} centerY={phoneCenterY(frame)} stageScale={PHONE_SCALE} yaw={pose.yaw} pitch={pose.pitch} roll={pose.roll} opacity={1 - handoff} zIndex={12} />;
};

type ScreenPlan = {src: string; nextSrc?: string; transition?: number; slideDirection?: ScreenSlideDirection};

const heroScreen = (frame: number): ScreenPlan => {
  if (frame < 430) return {src: uiPath(1800)};
  if (frame < 480) return {src: uiPath(1800), nextSrc: uiPath(145), transition: prog(frame, 430, 480, E.inOut), slideDirection: 'left'};
  if (frame < 675) return {src: uiPath(segment(frame, 480, 675, 145, 250))};
  if (frame < 725) return {src: uiPath(250), nextSrc: uiPath(355), transition: prog(frame, 675, 725, E.inOut), slideDirection: 'up'};
  if (frame < 900) return {src: uiPath(segment(frame, 725, 900, 355, 564))};
  if (frame < 1160) return {src: uiPath(segment(frame, 900, 1160, 565, 900))};
  if (frame < 1200) return {src: uiPath(900), nextSrc: uiPath(1081), transition: prog(frame, 1160, 1200, E.inOut), slideDirection: 'up'};
  if (frame < 1500) return {src: uiPath(1300)};
  if (frame < 1665) return {src: uiPath(segment(frame, 1500, 1665, 1300, 1590))};
  return {src: minePath(1 + ((frame - 1665) % 95))};
};

const HeroPhone: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 160 || (frame >= 1200 && frame < 1498)) return null;
  let opacity = 1;

  if (frame >= 1498 && frame < 1665) {
    opacity = prog(frame, 1498, 1510, E.out);
  }

  const screen = heroScreen(frame);
  const pose = phonePose(frame);
  return <Phone src={screen.src} nextSrc={screen.nextSrc} transition={screen.transition} slideDirection={screen.slideDirection} centerX={PHONE_CENTER_X} centerY={phoneCenterY(frame)} stageScale={PHONE_SCALE} yaw={pose.yaw} pitch={pose.pitch} roll={pose.roll} opacity={opacity} zIndex={10} />;
};

const EndLockup: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 1680) return null;
  const p = prog(frame, 1715, 1790, E.out);
  return (
    <div style={{position: 'absolute', left: 70, top: 60, width: 940, zIndex: 30, opacity: p, textAlign: 'center', transform: `translateY(${(1 - p) * -42}px)`}}>
      <Img src={staticFile(PRODUCT_CONFIG.appIcon)} style={{width: 84, height: 84, borderRadius: 22, boxShadow: '0 20px 44px -26px rgba(158,78,46,0.55)'}} />
      <div style={{marginTop: 12, fontFamily: FONT.sans, fontSize: 48, fontWeight: 650, letterSpacing: '-0.05em', color: C.ink}}>{PRODUCT_CONFIG.appName}</div>
      {PRODUCT_CONFIG.tagline ? <div style={{marginTop: 8, fontFamily: FONT.sans, fontSize: 21, color: C.mute2, letterSpacing: '-0.02em'}}>{withRedPeriods(PRODUCT_CONFIG.tagline)}</div> : null}
    </div>
  );
};

export const BetterCatStoryboardV7Vertical: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: PAPER}}>
      <Stage frame={frame} />
      {PRODUCT_CONFIG.catElements ? <OpeningStory frame={frame} /> : <CleanPhoneOpening frame={frame} />}
      <HeroPhone frame={frame} />
      <CalendarPages frame={frame} />
      <Copy frame={frame} from={445} to={700} eyebrow="01 / CHECK IN" lines={['Check in.']} top={105} />
      {PRODUCT_CONFIG.catElements ? <Copy frame={frame} from={710} to={900} eyebrow="02 / CAT EATS IT" lines={['Let your cat', 'tame the craving.']} top={105} /> : null}
      <Copy frame={frame} from={900} to={1210} eyebrow="03 / FOCUS" lines={['Stay focused.']} top={105} />
      <Copy frame={frame} from={1250} to={1370} eyebrow="04 / CALENDAR" lines={['See your progress', 'from every angle.']} top={105} />
      {PRODUCT_CONFIG.catElements ? <Copy frame={frame} from={1405} to={1690} eyebrow="05 / INTERACT" lines={['Feeling drained?', 'Unwind with your cats.']} top={105} /> : null}
      <EndLockup frame={frame} />
      <Audio src={staticFile('audio/soundtrack.wav')} />
      {PRODUCT_CONFIG.soundEffects.catMeow ? <Sequence from={92} durationInFrames={74}><Audio src={staticFile('audio/cat-meow-r9.mp3')} volume={0.82} /></Sequence> : null}
    </AbsoluteFill>
  );
};

export const BETTER_CAT_STORYBOARD_V7_VERTICAL_FRAMES = TOTAL;
