
import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const SAMPLE_COUNT = 64

export default function ThermalAirflow({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  direction = 'forward',
  spread = 2.5,
  speed = 2,
  intensity = 1,
  particleCount = 500,
  power = true,
  onParticlePositions
}) {
  const particles = useRef()
  const airflowGroup = useRef()

  const count = Math.max(
    SAMPLE_COUNT,
    particleCount
  )

  const particleData = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 1.5,
      y: (Math.random() - 0.5) * 1.5,
      z: (Math.random() - 0.5) * 1.5,
      offset: Math.random() * Math.PI * 2,
      distance: Math.random() * 5
    }))
  }, [count])

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)

    particleData.forEach((p, i) => {
      arr[i * 3] = p.x
      arr[i * 3 + 1] = p.y
      arr[i * 3 + 2] = p.z
    })

    return arr
  }, [particleData, count])

  const worldSamples = useMemo(
    () => new Float32Array(SAMPLE_COUNT * 3),
    []
  )

  const axis = useMemo(() => {
    switch (direction) {
      case 'right':
        return new THREE.Vector3(1, 0, 0)

      case 'left':
        return new THREE.Vector3(-1, 0, 0)

      case 'up':
        return new THREE.Vector3(0, 1, 0)

      case 'down':
        return new THREE.Vector3(0, -1, 0)

      case 'backward':
        return new THREE.Vector3(0, 0, 1)

      default:
        return new THREE.Vector3(0, 0, -1)
    }
  }, [direction])

  const tempVector = useMemo(
    () => new THREE.Vector3(),
    []
  )

  useFrame((state) => {
    if (!particles.current || !airflowGroup.current) {
      return
    }

    const attr =
      particles.current.geometry.attributes.position

    const time = state.clock.elapsedTime

    particleData.forEach((p, i) => {

      if (power) {

        const t =
          (p.distance + time * speed) % 5

        const spreadAmount =
          (t / 5) * spread

        const wave =
          Math.sin(time * 2 + p.offset) * 0.2

        const x =
          p.x +
          axis.x * t +
          (axis.x === 0
            ? p.x * spreadAmount + wave
            : 0)

        const y =
          p.y +
          axis.y * t +
          (axis.y === 0
            ? p.y * spreadAmount + wave
            : 0)

        const z =
          p.z +
          axis.z * t +
          (axis.z === 0
            ? p.z * spreadAmount + wave
            : 0)

        attr.array[i * 3] = x
        attr.array[i * 3 + 1] = y
        attr.array[i * 3 + 2] = z
      }
    })

    attr.needsUpdate = true

    airflowGroup.current.updateWorldMatrix(
      true,
      false
    )

    const step = Math.max(
      1,
      Math.floor(count / SAMPLE_COUNT)
    )

    for (let i = 0; i < SAMPLE_COUNT; i++) {

      const particleIndex = Math.min(
        i * step,
        count - 1
      )

      tempVector.set(
        attr.array[particleIndex * 3],
        attr.array[particleIndex * 3 + 1],
        attr.array[particleIndex * 3 + 2]
      )

      airflowGroup.current.localToWorld(
        tempVector
      )

      worldSamples[i * 3] = power
        ? tempVector.x : 10000

      worldSamples[i * 3 + 1] = power
        ? tempVector.y : 10000

      worldSamples[i * 3 + 2] = power
        ? tempVector.z : 10000
    }

    onParticlePositions?.(worldSamples)
  })

  return (
    <group
      ref={airflowGroup}
      position={position}
      rotation={rotation}
    >
      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>

        <pointsMaterial
          color="#00cfff"
          size={0.09 * intensity}
          transparent
          opacity={
            power
              ? Math.min(1, 0.75 * intensity)
              : 0
          }
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  )
}
