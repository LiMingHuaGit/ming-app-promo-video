import React, {useEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {
  BufferAttribute,
  DoubleSide,
  LinearFilter,
  Mesh,
  Object3D,
  PCFSoftShadowMap,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';

const MODEL_PATH = staticFile('models/iphone18-screen-fixed-side-safe-no-sensor-holes-v2.glb');
const SCREEN_OBJECT = 'Object_60';
const PHONE_CENTER_Z = 0.0816;

const HIDDEN_FRONT_OBJECTS = new Set([
  'Object_4',
  'Object_10',
  'Object_14',
  'Object_66',
  'Object_80',
  'Object_82',
]);

export type ScreenSlideDirection = 'left' | 'up';

const useFrameTextures = (sources: [string, string]) => {
  const textures = useLoader(TextureLoader, sources) as Texture[];
  for (const texture of textures) {
    texture.colorSpace = SRGBColorSpace;
    texture.flipY = true;
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
  }
  useEffect(() => () => {
    for (const [index, src] of sources.entries()) {
      if (sources.indexOf(src) === index) {
        textures[index].dispose();
        useLoader.clear(TextureLoader, src);
      }
    }
  }, [sources[0], sources[1], textures]);
  return textures;
};

const prepareScreenGeometry = (screen: Mesh) => {
  const geometry = screen.geometry.clone();
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const position = geometry.getAttribute('position');
  if (!box || !position) {
    throw new Error('The iPhone screen geometry has no usable position bounds.');
  }

  const extents = {
    x: box.max.x - box.min.x,
    y: box.max.y - box.min.y,
    z: box.max.z - box.min.z,
  };
  const [verticalAxis, horizontalAxis] = (Object.entries(extents) as Array<['x' | 'y' | 'z', number]>)
    .sort((a, b) => b[1] - a[1])
    .map(([axis]) => axis);
  const getAxis = (index: number, axis: 'x' | 'y' | 'z') => {
    if (axis === 'x') return position.getX(index);
    if (axis === 'y') return position.getY(index);
    return position.getZ(index);
  };
  const minAxis = (axis: 'x' | 'y' | 'z') => axis === 'x' ? box.min.x : axis === 'y' ? box.min.y : box.min.z;
  const maxAxis = (axis: 'x' | 'y' | 'z') => axis === 'x' ? box.max.x : axis === 'y' ? box.max.y : box.max.z;
  const width = maxAxis(horizontalAxis) - minAxis(horizontalAxis);
  const height = maxAxis(verticalAxis) - minAxis(verticalAxis);
  const uv = new Float32Array(position.count * 2);

  for (let index = 0; index < position.count; index++) {
    uv[index * 2] = (getAxis(index, horizontalAxis) - minAxis(horizontalAxis)) / width;
    uv[index * 2 + 1] = (getAxis(index, verticalAxis) - minAxis(verticalAxis)) / height;
  }

  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  screen.geometry = geometry;
};

const PhoneModelWithTexture: React.FC<{
  texture: Texture;
  nextTexture: Texture;
  transition: number;
  slideDirection: ScreenSlideDirection;
  yaw: number;
  pitch: number;
  roll: number;
  scale: number;
}> = ({texture, nextTexture, transition, slideDirection, yaw, pitch, roll, scale}) => {
  const gltf = useLoader(GLTFLoader, MODEL_PATH);
  const screenMaterial = useMemo(() => new ShaderMaterial({
    uniforms: {
      fromMap: {value: texture},
      toMap: {value: nextTexture},
      progress: {value: 0},
      slideAxis: {value: new Vector2(1, 0)},
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D fromMap;
      uniform sampler2D toMap;
      uniform float progress;
      uniform vec2 slideAxis;
      varying vec2 vUv;

      void main() {
        float p = clamp(progress, 0.0, 1.0);
        vec4 color;
        const float chromeStart = 0.938;

        if (vUv.y >= chromeStart) {
          float chromeMix = smoothstep(0.35, 0.65, p);
          color = mix(texture2D(fromMap, vUv), texture2D(toMap, vUv), chromeMix);
        } else if (slideAxis.x > 0.5) {
          if (vUv.x < 1.0 - p) {
            color = texture2D(fromMap, vec2(vUv.x + p, vUv.y));
          } else {
            color = texture2D(toMap, vec2(vUv.x - (1.0 - p), vUv.y));
          }
        } else {
          float bodyY = vUv.y / chromeStart;
          if (bodyY >= p) {
            color = texture2D(fromMap, vec2(vUv.x, (bodyY - p) * chromeStart));
          } else {
            color = texture2D(toMap, vec2(vUv.x, (bodyY + (1.0 - p)) * chromeStart));
          }
        }

        float high = max(color.r, max(color.g, color.b));
        float low = min(color.r, min(color.g, color.b));
        float chroma = high - low;
        float luma = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
        float neutralWhite = smoothstep(0.82, 0.97, luma) * (1.0 - smoothstep(0.018, 0.065, chroma));
        color.rgb = mix(color.rgb, vec3(1.0), neutralWhite * 0.78);

        gl_FragColor = color;
        #include <colorspace_fragment>
      }
    `,
    side: DoubleSide,
    toneMapped: false,
  }), [nextTexture, texture]);

  screenMaterial.uniforms.progress.value = transition;
  screenMaterial.uniforms.slideAxis.value.set(slideDirection === 'left' ? 1 : 0, slideDirection === 'up' ? 1 : 0);

  useEffect(() => () => screenMaterial.dispose(), [screenMaterial]);

  const phone = useMemo(() => {
    const clone = gltf.scene.clone(true);
    let foundScreen = false;

    clone.traverse((child: Object3D) => {
      child.visible = !HIDDEN_FRONT_OBJECTS.has(child.name);
      if (!(child instanceof Mesh)) {
        return;
      }
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.name === SCREEN_OBJECT) {
        prepareScreenGeometry(child);
        child.material = screenMaterial;
        child.renderOrder = 12;
        foundScreen = true;
      }
    });

    if (!foundScreen) {
      throw new Error(`Could not find ${SCREEN_OBJECT} in the iPhone GLB.`);
    }
    return clone;
  }, [gltf.scene, screenMaterial]);

  return (
    <group
      scale={scale}
      rotation={[pitch * Math.PI / 180, yaw * Math.PI / 180, roll * Math.PI / 180]}
      position={[0, -PHONE_CENTER_Z, 0]}
    >
      <primitive object={phone} />
    </group>
  );
};

const PhoneModelFromFrame: React.FC<{
  screenSrc: string;
  screenNextSrc: string;
  screenTransition: number;
  screenSlideDirection: ScreenSlideDirection;
  yaw: number;
  pitch: number;
  roll: number;
  scale: number;
}> = ({screenSrc, screenNextSrc, screenTransition, screenSlideDirection, yaw, pitch, roll, scale}) => {
  const [texture, nextTexture] = useFrameTextures([screenSrc, screenNextSrc]);
  return (
    <PhoneModelWithTexture
      texture={texture}
      nextTexture={nextTexture}
      transition={screenTransition}
      slideDirection={screenSlideDirection}
      yaw={yaw}
      pitch={pitch}
      roll={roll}
      scale={scale}
    />
  );
};

export const BetterCatPhone3D: React.FC<{
  screenSrc: string;
  screenNextSrc?: string;
  screenTransition?: number;
  screenSlideDirection?: ScreenSlideDirection;
  yaw: number;
  pitch?: number;
  roll?: number;
  scale?: number;
  opacity?: number;
  translateX?: number;
  translateY?: number;
  stageLeft?: number;
  stageTop?: number;
  stageScale?: number;
  zIndex?: number;
}> = ({
  screenSrc,
  screenNextSrc = screenSrc,
  screenTransition = 0,
  screenSlideDirection = 'left',
  yaw,
  pitch = 0,
  roll = 0,
  scale = 1,
  opacity = 1,
  translateX = 0,
  translateY = 0,
  stageLeft = 850,
  stageTop = 0,
  stageScale = 1,
  zIndex = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: stageLeft,
        top: stageTop,
        width: 1070,
        height: 1080,
        opacity,
        zIndex,
        transformOrigin: 'top left',
        transform: `translate(${translateX}px, ${translateY}px) scale(${stageScale})`,
        filter: 'drop-shadow(0 48px 46px rgba(11,11,12,0.20))',
      }}
    >
      <ThreeCanvas
        width={1070}
        height={1080}
        camera={{position: [0, 0, 0.65], fov: 18, near: 0.01, far: 10}}
        gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}}
        onCreated={({gl}) => {
          gl.setClearColor(0x000000, 0);
          gl.outputColorSpace = SRGBColorSpace;
          gl.shadowMap.enabled = true;
          gl.shadowMap.type = PCFSoftShadowMap;
        }}
      >
        <ambientLight intensity={1.45} />
        <directionalLight position={[-0.6, 0.7, 1.4]} intensity={2.8} color="#f8fbff" />
        <directionalLight position={[0.8, -0.3, 0.9]} intensity={1.5} color="#dce8ff" />
        <directionalLight position={[0.1, 0.5, -1.2]} intensity={1.8} color="#9db9ef" />
        <PhoneModelFromFrame
          screenSrc={screenSrc}
          screenNextSrc={screenNextSrc}
          screenTransition={screenTransition}
          screenSlideDirection={screenSlideDirection}
          yaw={yaw}
          pitch={pitch}
          roll={roll}
          scale={scale}
        />
      </ThreeCanvas>
    </div>
  );
};

export const BetterCatPhone3DTest: React.FC = () => {
  const frame = useCurrentFrame();
  const yaw = -22 + (frame / 119) * 44;
  const screenFrame = Math.min(1800, 1 + Math.round((frame / 119) * 1799));
  const src = staticFile(`ui/frames/${String(screenFrame).padStart(6, '0')}.png`);
  return (
    <AbsoluteFill style={{background: '#FFF8F1'}}>
      <BetterCatPhone3D screenSrc={src} yaw={yaw} scale={0.98} />
    </AbsoluteFill>
  );
};
