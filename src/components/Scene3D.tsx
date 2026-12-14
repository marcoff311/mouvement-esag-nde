import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

/** Particules discrètes et sept points dorés (un par candidat) en orbite. */
function Constellation({ visible, compact }: { visible: boolean; compact: boolean }) {
  const group = useRef<THREE.Group>(null)
  const dust = useMemo(() => {
    const count = compact ? 130 : 260
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) a.set([(Math.random() - .5) * 16, (Math.random() - .5) * 10, (Math.random() - .5) * 6], i * 3)
    return a
  }, [compact])
  const seven = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const t = (i / 7) * Math.PI * 2
    return new THREE.Vector3(Math.cos(t) * 4.2, Math.sin(t) * 2.9, Math.sin(t * 2) * .8)
  }), [])
  const ring = useMemo(() => new THREE.BufferGeometry().setFromPoints([...seven, seven[0]]), [seven])
  useFrame(({ clock, pointer }) => {
    const g = group.current
    if (!g || !visible) return
    g.rotation.z = clock.elapsedTime * .025
    g.rotation.y += (pointer.x * .25 - g.rotation.y) * .03
    g.rotation.x += (-pointer.y * .18 - g.rotation.x) * .03
  })
  return (
    <group ref={group} position={compact ? [.5, 1.1, 0] : [1.4, 0, 0]} scale={compact ? .4 : 1}>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[dust, 3]} /></bufferGeometry>
        <pointsMaterial color="#035DAB" size={compact ? .075 : .035} transparent opacity={compact ? .3 : .35} depthWrite={false} />
      </points>
      <line>
        <primitive object={ring} attach="geometry" />
        <lineBasicMaterial color="#A7862E" transparent opacity={.3} />
      </line>
      {seven.map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[i ? (compact ? .15 : .06) : (compact ? .24 : .11), 16, 16]} /><meshBasicMaterial color="#D5B45C" /></mesh>
      ))}
    </group>
  )
}

export default function Scene3D({ visible, compact = false }: { visible: boolean; compact?: boolean }) {
  return (
    <Canvas aria-hidden="true" dpr={compact ? [1, 1.3] : [1, 1.5]} camera={{ position: [0, 0, 7], fov: 50 }} frameloop={visible ? 'always' : 'never'}
      eventSource={document.getElementById('root')!} eventPrefix="client" style={{ pointerEvents: 'none' }}>
      <Constellation visible={visible} compact={compact} />
    </Canvas>
  )
}
