import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT} from '../brand/tokens';
import {E, mix, prog} from '../lib/anim';
import {PRODUCT_CONFIG} from '../productConfig';
import {BetterCatPhone3D, ScreenSlideDirection} from './BetterCatPhone3D';
import {FlowingDitherBackground} from './FlowingDitherBackground';

const PAPER = '#FFFFFF';
const ORANGE = '#F4A26B';
const ORANGE_DARK = '#9E4E2E';
const ORANGE_SOFT = '#FDE8D8';
const PERIOD_RED = '#E24F57';
const TOTAL = 1980;

const pad = (n: number, width: number) => String(Math.round(n)).padStart(width, '0');
const uiPath = (n: number) => `ui/frames/${pad(n, 6)}.png`;
const minePath = (n: number) => `ui/user-recordings/mine/${pad(n, 6)}.png`;
const catPath = (action: string, n: number) => `cat/cat/${action}-${pad(n, 2)}.png`;
const siameseKittenLiePath = (n: number) => `cat/cat/siamese-kitten-lie-${pad(n, 4)}.png`;
const siameseKittenRunPath = (n: number) => `cat/cat/siamese-kitten-run-${pad(n, 4)}.png`;
const clamp = (value: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
const segment = (frame: number, from: number, to: number, sourceFrom: number, sourceTo: number) =>
  Math.round(mix(sourceFrom, sourceTo, prog(frame, from, to, E.linear)));
const windowAlpha = (frame: number, from: number, to: number, fade = 24) =>
  prog(frame, from, from + fade, E.out) * (1 - prog(frame, to - fade, to, E.in));
const withRedPeriods = (text: string) => text.split(/(\.)/g).map((part, index) => (
  part === '.' ? <span key={`${part}-${index}`} style={{color: PERIOD_RED}}>{part}</span> : part
));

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
  <div
    style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      opacity: prog(frame, 124, 160, E.smooth),
    }}
  >
    <FlowingDitherBackground />
  </div>
);

const Copy: React.FC<{
  frame: number;
  from: number;
  to: number;
  eyebrow: string;
  lines: string[];
  left: number;
  top: number;
  width: number;
  align?: 'left' | 'center';
  fontSize?: number;
}> = ({frame, from, to, eyebrow, lines, left, top, width, align = 'left', fontSize = 104}) => {
  const enter = prog(frame, from, from + 34, E.out);
  const leave = prog(frame, to - 30, to, E.in);
  const opacity = enter * (1 - leave);
  const direction = align === 'left' ? -1 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left,
        top,
        width,
        zIndex: 20,
        textAlign: align,
        opacity,
        transform: `translateX(${(1 - enter) * 64 * direction - leave * 72}px) translateY(${(1 - enter) * 20}px)`,
      }}
    >
      <div style={{fontFamily: FONT.mono, fontSize: 22, fontWeight: 650, letterSpacing: '0.15em', color: ORANGE_DARK, marginBottom: 24}}>
        {eyebrow}
      </div>
      {lines.map((line) => (
        <div key={line} style={{fontFamily: FONT.sans, fontSize, lineHeight: 0.94, fontWeight: 650, letterSpacing: '-0.065em', color: C.ink}}>
          {withRedPeriods(line)}
        </div>
      ))}
    </div>
  );
};

const PageLabel: React.FC<{label: string; centerX: number; top: number; opacity: number}> = ({label, centerX, top, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: centerX - 100,
      top,
      width: 200,
      zIndex: 24,
      opacity,
      textAlign: 'center',
      fontFamily: FONT.sans,
      fontSize: 26,
      fontWeight: 620,
      letterSpacing: '-0.025em',
      color: C.ink,
    }}
  >
    {label}
  </div>
);

const PixelCatAction: React.FC<{frame: number; action: string; count: number; hold?: number; size: number}> = ({frame, action, count, hold = 5, size}) => {
  const index = 1 + (Math.floor(Math.max(0, frame) / hold) % count);
  return <Img src={staticFile(catPath(action, index))} style={{width: size, height: size, objectFit: 'contain', imageRendering: 'pixelated'}} />;
};

const YarnBall: React.FC<{x: number; y: number; rotation: number; squash: number; opacity: number}> = ({x, y, rotation, squash, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: x - 78,
      top: y - 78,
      width: 156,
      height: 156,
      opacity,
      transform: `scaleX(${2 - squash}) scaleY(${squash})`,
      transformOrigin: '50% 50%',
      zIndex: 5,
      filter: 'drop-shadow(0 20px 18px rgba(0,0,0,0.16))',
    }}
  >
    <svg
      width="156"
      height="156"
      viewBox="0 0 156 156"
      fill="none"
      style={{transform: `rotate(${rotation}deg)`, transformOrigin: '50% 50%'}}
    >
      <circle cx="78" cy="78" r="67" fill="#08090A" />
      <path d="M26 48C57 25 108 27 132 58" stroke="#343537" strokeWidth="8" strokeLinecap="round" />
      <path d="M18 79C52 55 112 54 139 84" stroke="#242527" strokeWidth="7" strokeLinecap="round" />
      <path d="M28 112C58 87 103 86 130 112" stroke="#3B3C3F" strokeWidth="7" strokeLinecap="round" />
      <path d="M52 17C38 52 43 105 70 138" stroke="#2E2F31" strokeWidth="7" strokeLinecap="round" />
      <path d="M93 13C73 49 76 105 101 141" stroke="#414245" strokeWidth="7" strokeLinecap="round" />
      <path d="M126 34C99 61 92 106 104 136" stroke="#1D1E20" strokeWidth="6" strokeLinecap="round" />
      <path d="M36 31C79 59 108 93 122 130" stroke="#55565A" strokeWidth="5" strokeLinecap="round" opacity="0.72" />
    </svg>
  </div>
);

const OpeningStory: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= 160) return null;

  const drop = prog(frame, 12, 50, E.in);
  const reboundPhase = prog(frame, 50, 70, E.out);
  const ballY = frame < 50 ? mix(-120, 560, drop) : 560 - Math.sin(reboundPhase * Math.PI) * 42;
  const roll = prog(frame, 62, 118, E.smooth);
  const ballWorldX = mix(960, 1420, roll);
  const cameraFirst = mix(0, 1000, prog(frame, 62, 118, E.smooth));
  const cameraX = mix(cameraFirst, 2140, prog(frame, 118, 160, E.inOut));
  const ballX = ballWorldX - cameraX;
  const ballRotation = roll * 520;
  const impact = prog(frame, 49, 53, E.out) * (1 - prog(frame, 53, 68, E.out));
  const squash = 1 - impact * 0.24;
  const ballOpacity = prog(frame, 12, 18, E.out) * (1 - prog(frame, 145, 156, E.in));
  const strandOpacity = clamp(roll * 4) * (1 - prog(frame, 142, 154, E.in));
  const trailLength = 430 * roll;
  const yarnAttachX = ballX - 57;
  const yarnAttachY = ballY + 18;
  const yarnTailX = yarnAttachX - trailLength;
  const yarnTailY = yarnAttachY + 14 * Math.sin(roll * Math.PI * 1.3);
  const catRunProgress = prog(frame, 106, 148, E.smooth);
  const catRunDistance = 260 * catRunProgress;
  const catWorldX = 2200 - catRunDistance;
  const catX = catWorldX - cameraX;
  const catLieIndex = 1 + (Math.floor(Math.max(0, frame - 82) / 6) % 7);
  const catRunIndex = 1 + (Math.floor(catRunDistance / 44) % 6);
  const catRunBlend = prog(frame, 104, 112, E.out);
  const phoneWorldX = 3100;
  const phoneCenterX = phoneWorldX - cameraX;

  return (
    <AbsoluteFill style={{zIndex: 4, pointerEvents: 'none'}}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible', zIndex: 3, opacity: strandOpacity}}>
        <path
          d={`M ${yarnAttachX} ${yarnAttachY} C ${yarnAttachX - trailLength * 0.18} ${yarnAttachY + 34 * roll}, ${yarnAttachX - trailLength * 0.64} ${yarnAttachY - 22 * roll}, ${yarnTailX} ${yarnTailY}`}
          fill="none"
          stroke="#090A0B"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: ballX - 102,
          top: 632,
          width: 204,
          height: 32,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0.10)',
          filter: 'blur(14px)',
          opacity: ballOpacity * prog(frame, 40, 58, E.out) * (1 - Math.min(0.55, Math.abs(ballY - 560) / 280)),
          transform: `scaleX(${1 + impact * 0.22})`,
          zIndex: 2,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: catX - 235,
          top: 218,
          width: 470,
          height: 470,
          zIndex: 4,
          filter: 'drop-shadow(0 26px 24px rgba(28,18,20,0.13))',
        }}
      >
        <Img
          src={staticFile(siameseKittenLiePath(catLieIndex))}
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', transform: 'scaleX(-1)', opacity: 1 - catRunBlend}}
        />
        <Img
          src={staticFile(siameseKittenRunPath(catRunIndex))}
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', imageRendering: 'pixelated', transform: 'scaleX(-1)', opacity: catRunBlend}}
        />
      </div>

      <YarnBall x={ballX} y={ballY} rotation={ballRotation} squash={squash} opacity={ballOpacity} />

      <Phone
        src={uiPath(1800)}
        centerX={phoneCenterX}
        centerY={540}
        stageScale={0.90}
        opacity={prog(frame, 122, 142, E.out)}
        zIndex={10}
      />
    </AbsoluteFill>
  );
};

const CleanPhoneOpening: React.FC<{frame: number}> = ({frame}) => {
  if (frame >= 160) return null;
  const reveal = prog(frame, 18, 72, E.out);
  const settle = prog(frame, 28, 142, E.inOut);
  return (
    <Phone
      src={uiPath(1800)}
      centerX={960}
      centerY={mix(620, 540, settle)}
      stageScale={mix(0.72, 0.90, settle)}
      yaw={mix(-18, 0, settle)}
      opacity={reveal}
      zIndex={10}
    />
  );
};

const FeatureWidgets: React.FC<{frame: number}> = ({frame}) => {
  const check = windowAlpha(frame, 465, 695, 20);
  const eat = windowAlpha(frame, 725, 910, 20);
  const focus = windowAlpha(frame, 925, 1205, 20);
  const calendar = windowAlpha(frame, 1250, 1375, 20);
  const interact = windowAlpha(frame, 1410, 1685, 20);
  return (
    <>
      <div
        style={{
          position: 'absolute', left: 120, top: 505, width: 535, height: 142, zIndex: 25, opacity: check,
          borderRadius: 32, background: '#fff', border: '1px solid rgba(11,11,12,0.09)',
          boxShadow: '0 28px 65px -38px rgba(11,11,12,0.32)', display: 'flex', alignItems: 'center', padding: '0 38px', gap: 24,
          transform: `translateY(${(1 - check) * 28}px)`,
        }}
      >
        <div style={{width: 58, height: 58, borderRadius: 18, background: ORANGE, display: 'grid', placeItems: 'center', color: '#fff', fontFamily: FONT.sans, fontSize: 36, fontWeight: 700}}>✓</div>
        <div>
          <div style={{fontFamily: FONT.sans, fontSize: 29, fontWeight: 620, letterSpacing: '-0.03em', color: C.ink}}>Morning water</div>
          <div style={{fontFamily: FONT.mono, fontSize: 16, marginTop: 8, letterSpacing: '0.08em', color: C.mute}}>STREAK CONTINUES</div>
        </div>
      </div>

      {PRODUCT_CONFIG.catElements ? (
        <div style={{position: 'absolute', left: 1080, top: 505, zIndex: 25, opacity: eat, display: 'flex', alignItems: 'center', gap: 20, transform: `translateY(${(1 - eat) * 28}px)`}}>
          <PixelCatAction frame={frame - 725} action="drink" count={11} hold={5} size={155} />
          <div style={{padding: '16px 26px', borderRadius: 999, background: ORANGE_SOFT, color: ORANGE_DARK, fontFamily: FONT.sans, fontSize: 27, fontWeight: 620}}>Milk tea</div>
        </div>
      ) : null}

      {PRODUCT_CONFIG.catElements ? <div
        style={{
          position: 'absolute', left: 120, top: 545, width: 610, height: 132, zIndex: 25, opacity: focus,
          borderRadius: 68, background: C.ink, color: '#fff', boxShadow: '0 28px 70px -30px rgba(11,11,12,0.42)',
          display: 'flex', alignItems: 'center', padding: '0 30px', boxSizing: 'border-box', transform: `translateY(${(1 - focus) * 28}px)`,
        }}
      >
        <div style={{width: 74, height: 74, borderRadius: 23, background: ORANGE_SOFT, display: 'grid', placeItems: 'center', overflow: 'hidden'}}>
          <PixelCatAction frame={frame - 925} action="wake" count={13} hold={5} size={72} />
        </div>
        <div style={{marginLeft: 22, flex: 1}}>
          <div style={{fontFamily: FONT.sans, fontSize: 26, fontWeight: 610, letterSpacing: '-0.025em'}}>Focus together</div>
          <div style={{marginTop: 5, fontFamily: FONT.mono, fontSize: 15, color: 'rgba(255,255,255,0.56)', letterSpacing: '0.08em'}}>POMODORO · LIVE</div>
        </div>
        <div style={{fontFamily: FONT.mono, fontSize: 41, fontWeight: 620, fontVariantNumeric: 'tabular-nums'}}>24:40</div>
      </div> : null}

      <div style={{position: 'absolute', left: 518, top: 965, width: 884, zIndex: 25, opacity: calendar, display: 'flex', justifyContent: 'center', gap: 14}}>
        {['Day', 'Week', 'Month', 'Year'].map((label, index) => (
          <div
            key={label}
            style={{
              minWidth: 132, padding: '15px 25px', borderRadius: 999, textAlign: 'center',
              background: index === 3 ? ORANGE : '#fff', color: index === 3 ? '#fff' : C.ink,
              border: '1px solid rgba(158,78,46,0.14)', boxShadow: '0 18px 40px -30px rgba(11,11,12,0.34)',
              fontFamily: FONT.sans, fontSize: 23, fontWeight: 620,
            }}
          >
            {label}
          </div>
        ))}
      </div>

      {PRODUCT_CONFIG.catElements ? (
        <div style={{position: 'absolute', left: 120, top: 565, zIndex: 25, opacity: interact, transform: `translateY(${(1 - interact) * 28}px)`}}>
          <div style={{fontFamily: FONT.mono, fontSize: 20, color: ORANGE_DARK, letterSpacing: '0.12em'}}>PET · FEED · PLAY</div>
          <div style={{marginTop: 16}}><PixelCatAction frame={frame - 1450} action="tapc" count={3} hold={8} size={150} /></div>
        </div>
      ) : null}
    </>
  );
};

const FourMainPages: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 160 || frame >= 430) return null;
  const open = prog(frame, 160, 245, E.inOut);
  const close = prog(frame, 330, 420, E.inOut);
  const spread = clamp(open * (1 - close));
  const targets = [300, 740, 1180, 1620];
  const pages = [
    {label: 'Home', src: uiPath(1800)},
    {label: 'Calendar', src: uiPath(1061)},
    {label: 'Interact', src: uiPath(1220)},
    {label: 'Mine', src: minePath(48)},
  ];
  return (
    <>
      {pages.map((page, index) => {
        const delayed = clamp((spread - index * 0.035) / 0.9);
        const centerX = mix(960, targets[index], spread);
        return (
          <React.Fragment key={page.label}>
            <Phone
              src={page.src}
              centerX={centerX}
              centerY={mix(540, 535, spread)}
              stageScale={mix(0.90, 0.50, spread)}
              yaw={mix(0, (index - 1.5) * 5, spread)}
              roll={mix(0, (index - 1.5) * 0.7, spread)}
              opacity={index === 0 ? 1 : delayed}
              zIndex={index === 0 ? 12 : 6 + index}
            />
            <PageLabel label={page.label} centerX={centerX} top={820} opacity={spread * (index === 0 ? 1 : delayed)} />
          </React.Fragment>
        );
      })}
    </>
  );
};

const FourCalendarPages: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 1200 || frame >= 1510) return null;
  const open = prog(frame, 1200, 1280, E.inOut);
  const merge = prog(frame, 1350, 1425, E.inOut);
  const spread = clamp(open * (1 - merge));
  const handoff = prog(frame, 1498, 1510, E.in);
  const targets = [300, 740, 1180, 1620];
  const pages = [
    {label: 'Day', src: uiPath(1081)},
    {label: 'Week', src: uiPath(1001)},
    {label: 'Month', src: uiPath(941)},
    {label: 'Year', src: uiPath(1140)},
  ];
  return (
    <>
      {pages.map((page, index) => {
        const centerX = mix(1190, targets[index], spread);
        const singleCenterY = mix(635, 550, prog(frame, 1370, 1425, E.inOut));
        const centerY = mix(singleCenterY, 635, spread);
        const stageScale = mix(1.04, 0.49, spread);
        const yaw = mix(-5, (index - 1.5) * 4.5, spread);
        const opacity = index === 0 ? 1 - handoff : open * (1 - merge);
        let src = page.src;
        let nextSrc = page.src;
        let transition = 0;
        let slideDirection: ScreenSlideDirection = 'left';

        if (index === 0 && frame < 1410) {
          nextSrc = uiPath(1220);
          transition = prog(frame, 1360, 1410, E.inOut);
        } else if (index === 0) {
          src = uiPath(1220);
          nextSrc = uiPath(1300);
          transition = prog(frame, 1450, 1500, E.inOut);
          slideDirection = 'left';
        }

        return (
          <React.Fragment key={page.label}>
            <Phone
              src={src}
              nextSrc={nextSrc}
              transition={transition}
              slideDirection={slideDirection}
              centerX={centerX}
              centerY={centerY}
              stageScale={stageScale}
              yaw={yaw}
              opacity={opacity}
              zIndex={index === 0 ? 12 : 6 + index}
            />
            <PageLabel label={page.label} centerX={centerX} top={900} opacity={spread} />
          </React.Fragment>
        );
      })}
    </>
  );
};

type ScreenPlan = {
  src: string;
  nextSrc?: string;
  transition?: number;
  slideDirection?: ScreenSlideDirection;
};

const heroScreen = (frame: number): ScreenPlan => {
  if (frame < 430) return {src: uiPath(1800)};
  if (frame < 480) {
    return {src: uiPath(1800), nextSrc: uiPath(145), transition: prog(frame, 430, 480, E.inOut), slideDirection: 'left'};
  }
  if (frame < 675) return {src: uiPath(segment(frame, 480, 675, 145, 250))};
  if (frame < 725) {
    return {src: uiPath(250), nextSrc: uiPath(355), transition: prog(frame, 675, 725, E.inOut), slideDirection: 'up'};
  }
  if (frame < 900) return {src: uiPath(segment(frame, 725, 900, 355, 564))};
  if (frame < 1160) return {src: uiPath(segment(frame, 900, 1160, 565, 900))};
  if (frame < 1200) {
    return {src: uiPath(900), nextSrc: uiPath(1081), transition: prog(frame, 1160, 1200, E.inOut), slideDirection: 'up'};
  }
  if (frame < 1500) return {src: uiPath(1300)};
  if (frame < 1665) return {src: uiPath(segment(frame, 1500, 1665, 1300, 1590))};
  if (frame < 1725) {
    return {src: uiPath(1590), nextSrc: uiPath(1800), transition: prog(frame, 1665, 1725, E.inOut), slideDirection: 'up'};
  }
  return {src: uiPath(1800)};
};

const HeroPhone: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 160) return null;
  if ((frame >= 160 && frame < 430) || (frame >= 1200 && frame < 1498)) return null;

  let centerX = 960;
  let centerY = 540;
  let stageScale = 0.90;
  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  let opacity = 1;

  if (frame < 480) {
    const p = prog(frame, 420, 480, E.inOut);
    centerX = mix(960, 1200, p);
    centerY = mix(540, 650, p);
    stageScale = mix(0.90, 1.42, p);
  } else if (frame < 675) {
    const settle = prog(frame, 480, 525, E.out);
    centerX = mix(1200, 1170, settle);
    centerY = mix(650, 670, settle);
    stageScale = mix(1.42, 1.48, settle);
    yaw = mix(8, 0, settle);
  } else if (frame < 880) {
    const p = prog(frame, 675, 750, E.inOut);
    centerX = mix(1170, 520, p);
    centerY = mix(670, 545, p);
    stageScale = mix(1.48, 0.94, p);
    yaw = mix(0, -7, p);
  } else if (frame < 1200) {
    const move = prog(frame, 880, 955, E.inOut);
    const zoomIn = prog(frame, 930, 1005, E.inOut);
    const zoomOut = prog(frame, 1050, 1140, E.inOut);
    centerX = mix(520, 1190, move);
    centerY = mix(545, 680, zoomIn * (1 - zoomOut));
    stageScale = mix(0.94, 1.72, zoomIn * (1 - zoomOut));
    stageScale = mix(stageScale, 1.08, zoomOut);
    yaw = mix(-7, 3, move);
    centerY = mix(centerY, 635, prog(frame, 1160, 1200, E.inOut));
  } else if (frame < 1665) {
    centerX = 1190;
    centerY = 550;
    stageScale = 1.04;
    yaw = -5;
    opacity = prog(frame, 1498, 1510, E.out);
  } else {
    const p = prog(frame, 1665, 1760, E.inOut);
    centerX = mix(1190, 1335, p);
    centerY = mix(550, 545, p);
    stageScale = mix(1.04, 0.88, p);
    yaw = mix(-5, 10, p);
  }

  const screen = heroScreen(frame);
  return (
    <Phone
      src={screen.src}
      nextSrc={screen.nextSrc}
      transition={screen.transition}
      slideDirection={screen.slideDirection}
      centerX={centerX}
      centerY={centerY}
      stageScale={stageScale}
      yaw={yaw}
      pitch={pitch}
      roll={roll}
      opacity={opacity}
      zIndex={10}
    />
  );
};

const EndLockup: React.FC<{frame: number}> = ({frame}) => {
  if (frame < 1680) return null;
  const p = prog(frame, 1715, 1790, E.out);
  return (
    <div style={{position: 'absolute', left: 150, top: 375, zIndex: 30, opacity: p, transform: `translateX(${(1 - p) * -90}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <Img src={staticFile(PRODUCT_CONFIG.appIcon)} style={{width: 132, height: 132, borderRadius: 32, boxShadow: '0 24px 56px -28px rgba(158,78,46,0.55)'}} />
        <div>
          <div style={{fontFamily: FONT.sans, fontSize: 91, fontWeight: 650, letterSpacing: '-0.06em', color: C.ink}}>{PRODUCT_CONFIG.appName}</div>
          {PRODUCT_CONFIG.tagline ? <div style={{marginTop: 14, fontFamily: FONT.sans, fontSize: 31, color: C.mute2, letterSpacing: '-0.025em'}}>{withRedPeriods(PRODUCT_CONFIG.tagline)}</div> : null}
        </div>
      </div>
    </div>
  );
};

export const BetterCatStoryboardV7: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: PAPER}}>
      <Stage frame={frame} />
      {PRODUCT_CONFIG.catElements ? <OpeningStory frame={frame} /> : <CleanPhoneOpening frame={frame} />}
      <HeroPhone frame={frame} />
      <FourMainPages frame={frame} />
      <FourCalendarPages frame={frame} />

      <Copy frame={frame} from={445} to={700} eyebrow="01 / CHECK IN" lines={['Check in.']} left={120} top={260} width={650} />
      {PRODUCT_CONFIG.catElements ? <Copy frame={frame} from={710} to={915} eyebrow="02 / CAT EATS IT" lines={['Let your cat', 'tame the craving.']} left={1030} top={260} width={770} fontSize={84} /> : null}
      <Copy frame={frame} from={900} to={1210} eyebrow="03 / FOCUS" lines={['Stay', 'focused.']} left={120} top={225} width={700} />
      <Copy frame={frame} from={1250} to={1370} eyebrow="04 / CALENDAR" lines={['See your progress', 'from every angle.']} left={360} top={60} width={1200} align="center" />
      {PRODUCT_CONFIG.catElements ? <Copy frame={frame} from={1405} to={1690} eyebrow="05 / INTERACT" lines={['Feeling drained?', 'Unwind with', 'your cats.']} left={120} top={185} width={760} /> : null}
      <FeatureWidgets frame={frame} />

      <EndLockup frame={frame} />
      <Audio src={staticFile('audio/soundtrack.wav')} />
      {PRODUCT_CONFIG.soundEffects.catMeow ? (
        <Sequence from={92} durationInFrames={74}>
          <Audio src={staticFile('audio/cat-meow-r9.mp3')} volume={0.82} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

export const BETTER_CAT_STORYBOARD_V7_FRAMES = TOTAL;
