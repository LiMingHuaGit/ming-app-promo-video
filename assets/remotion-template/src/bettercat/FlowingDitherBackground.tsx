import React, {useEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {Color, ShaderMaterial, SRGBColorSpace, Vector2} from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec3 uDeepSilver;
  uniform vec3 uWhite;
  varying vec2 vUv;

  vec3 permute(vec3 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }

  float simplexNoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) +
      i.x + vec3(0.0, i1.x, 1.0)
    );
    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float bayer4x4(vec2 coord) {
    int x = int(mod(coord.x, 4.0));
    int y = int(mod(coord.y, 4.0));
    int matrix[16];
    matrix[0] = 0;  matrix[1] = 8;  matrix[2] = 2;  matrix[3] = 10;
    matrix[4] = 12; matrix[5] = 4;  matrix[6] = 14; matrix[7] = 6;
    matrix[8] = 3;  matrix[9] = 11; matrix[10] = 1; matrix[11] = 9;
    matrix[12] = 15; matrix[13] = 7; matrix[14] = 13; matrix[15] = 5;
    return float(matrix[y * 4 + x]) / 16.0;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime;
    float noise = simplexNoise(uv * 1.55 + vec2(t * 0.045, t * 0.028)) * 0.23;
    float diagonal = (uv.x + uv.y) * 0.5;
    float field = diagonal * 1.18 + noise;

    vec3 softSilver = mix(uDeepSilver, uWhite, 0.38);
    vec3 lightSilver = mix(uDeepSilver, uWhite, 0.74);
    vec3 color;
    if (field < 0.30) {
      color = uDeepSilver;
    } else if (field < 0.55) {
      color = softSilver;
    } else if (field < 0.80) {
      color = lightSilver;
    } else {
      color = uWhite;
    }

    float dither = bayer4x4(gl_FragCoord.xy);
    float threshold = fract(field * 4.0);
    if (field < 0.30 && threshold > dither * 0.5) {
      color = softSilver;
    } else if (field < 0.55 && threshold > dither * 0.5) {
      color = lightSilver;
    } else if (field < 0.80 && threshold > dither * 0.5) {
      color = uWhite;
    }

    float upperLeftFade = smoothstep(0.0, 0.28, length(uv));
    color = mix(uWhite, color, upperLeftFade);

    float edge = smoothstep(1.20, 0.28, length(uv - 0.5));
    color = mix(color, color * 0.975, (1.0 - edge) * 0.24);
    color = mix(color, uWhite, 0.16);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const DitherPlane: React.FC<{frame: number; fps: number; width: number; height: number}> = ({frame, fps, width, height}) => {
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {
      uTime: {value: 0},
      uResolution: {value: new Vector2(width, height)},
      uDeepSilver: {value: new Color('#AEB6C2')},
      uWhite: {value: new Color('#FFFFFF')},
    },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  }), [height, width]);

  material.uniforms.uTime.value = frame / fps;
  material.uniforms.uResolution.value.set(width, height);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};

export const FlowingDitherBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{background: '#FFFFFF', zIndex: 0}}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{position: [0, 0, 1]}}
        gl={{alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power'}}
        onCreated={({gl}) => {
          gl.outputColorSpace = SRGBColorSpace;
          gl.setClearColor(0xffffff, 1);
        }}
      >
        <DitherPlane frame={frame} fps={fps} width={width} height={height} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
