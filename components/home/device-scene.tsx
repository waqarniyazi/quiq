'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import * as THREE from 'three'

// One run of the test, as a pure function of t in [0, 1]:
// the drop falls, soaks in, blood runs along the strip, the fill window reddens, the lines develop.
export function testState(t: number) {
  const seg = (a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1)
  return {
    fall: seg(0, 0.14), // drop above the well -> in it
    soak: seg(0.14, 0.24), // drop shrinks into the pad
    flow: seg(0.22, 0.62), // flow front along the strip
    fill: seg(0.58, 0.66), // the "enough blood" window turns red
    lines: seg(0.55, 0.85), // control and test lines develop
  }
}

const STRIP_FRAG = /* glsl */ `
  uniform float uFlow; uniform float uLines; uniform float uTest;
  uniform vec3 uPaper; uniform vec3 uWet; uniform vec3 uLine;
  varying vec2 vUv;
  float band(float c, float w) { return smoothstep(w, 0.0, abs(vUv.x - c)); }
  void main() {
    float wet = smoothstep(uFlow, uFlow - 0.04, vUv.x);
    vec3 col = mix(uPaper, uWet, wet * 0.55);
    float lines = uLines * wet;
    col = mix(col, uLine, band(0.42, 0.022) * lines * uTest);
    col = mix(col, uLine, band(0.72, 0.022) * lines);
    col *= 0.9 + 0.1 * smoothstep(0.0, 0.2, min(vUv.y, 1.0 - vUv.y)); // shade under the window lip
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`
const STRIP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`

const RED = new THREE.Color('#a3172f')
const WHITE = new THREE.Color('#f2efe9')

type Props = {
  /** Drives the test from outside (0..1); without it the hero loops on its own. */
  progress?: MutableRefObject<number>
  /** How dark the test line gets, 0..1. */
  test?: number
  spin?: boolean
}

function Device({ progress, test = 0.75, spin = true }: Props) {
  const { nodes } = useGLTF('/models/device.glb') as unknown as { nodes: Record<string, THREE.Mesh> }
  const group = useRef<THREE.Group>(null)
  const drop = useRef<THREE.Mesh>(null)
  const still = useMemo(() => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const strip = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STRIP_VERT,
        fragmentShader: STRIP_FRAG,
        uniforms: {
          uFlow: { value: 0 }, uLines: { value: 0 }, uTest: { value: test },
          uPaper: { value: new THREE.Color('#f4f1ea') }, uWet: { value: new THREE.Color('#e7a6ae') }, uLine: { value: new THREE.Color('#8e1430') },
        },
      }),
    [test],
  )
  const fill = useMemo(() => new THREE.MeshStandardMaterial({ color: WHITE.clone(), roughness: 0.6 }), [])
  const pad = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ebe6dc', roughness: 0.95 }), [])
  const body = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#f5f4f1', roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.3, sheen: 0.2 }),
    [],
  )

  const mark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d9d6cf', roughness: 0.5 }), [])

  useFrame(({ clock, pointer }) => {
    const time = clock.getElapsedTime()
    const t = progress ? progress.current : still ? 0.9 : (time % 10) / 10
    const s = testState(t)
    strip.uniforms.uFlow.value = s.flow * 1.08
    strip.uniforms.uLines.value = s.lines
    fill.color.copy(WHITE).lerp(RED, s.fill)
    pad.color.set('#ebe6dc').lerp(RED, Math.min(1, s.soak * 1.4) * 0.85)
    if (drop.current) {
      drop.current.visible = s.soak < 1
      drop.current.position.y = 0.06 + (1 - s.fall) * 0.9
      drop.current.scale.setScalar(0.07 * (1 - s.soak * 0.95))
    }
    if (group.current && !still) {
      const yaw = spin ? Math.sin(time * 0.25) * 0.35 : 0
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, yaw + pointer.x * 0.25, 0.05)
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.55 - pointer.y * 0.12, 0.05)
    }
  })

  // The device is 1.8 units long: keep it inside narrow (phone) canvases with a margin.
  const width = useThree((st) => st.viewport.width)
  const fit = Math.min(0.8, (width * 0.86) / 1.8)

  return (
    <group ref={group} rotation={[0.55, 0, 0]} scale={fit}>
      <mesh geometry={nodes.Body.geometry} material={body} castShadow />
      <mesh geometry={nodes.Strip.geometry} material={strip} />
      <mesh geometry={nodes.Mark.geometry} material={mark} />
      <mesh geometry={nodes.Pad.geometry} position={nodes.Pad.position} material={pad} />
      <mesh geometry={nodes.Fill.geometry} position={nodes.Fill.position} material={fill} />
      <mesh ref={drop} position={[-0.6, 0.5, 0]}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshPhysicalMaterial color="#9e0f24" roughness={0.08} clearcoat={1} />
      </mesh>
    </group>
  )
}

export default function DeviceScene(props: Props & { className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={box} className={props.className} aria-hidden="true">
      <Canvas
        frameloop={onScreen ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 2.75], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[2, 4, 3]} intensity={1.4} />
        <directionalLight position={[-3, 1.5, -2]} intensity={0.9} color="#ffd9df" />
        <Device {...props} />
        <ContactShadows position={[0, -0.6, 0]} opacity={0.4} scale={8} blur={3} far={2} resolution={512} />
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 2]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[-4, 1, 1]} scale={[2, 4, 1]} />
          <Lightformer form="ring" color="#ff3355" intensity={0.6} position={[4, 0.5, -2]} scale={2} />
        </Environment>
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/device.glb')
