
import React, {
  useMemo,
  useCallback,
  useEffect
} from 'react'

import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

import ThermalAirflow from './ThermalAirflow.jsx'

import {
  createThermalMaterial
} from './ThermalMaterial.jsx'

import {
  createRoomThermalMaterial
} from './ThermalMaterialTwo.jsx'


export function Model({ hvac, ...props }) {

  const { scene } = useGLTF('/Model.glb')


  // AC THERMAL MATERIAL
  const thermal = useMemo(() => {

    const clone = scene.clone(true)

    const material = createThermalMaterial()

    clone.traverse(child => {

      if (child.isMesh) {
        child.material = material
      }

    })

    return {
      clone,
      material
    }

  }, [scene])


  // ROOM TEMPERATURE MATERIAL
  const roomThermal = useMemo(() => {

    const clone = scene.clone(true)

    const material = createRoomThermalMaterial()

    clone.traverse(child => {

      if (child.isMesh) {
        child.material = material
      }

    })

    return {
      clone,
      material
    }

  }, [scene])


  // UPDATE AIRFLOW POSITIONS
  const updateThermal = useCallback((positions) => {

    const points =
      thermal.material.uniforms.airflowPoints.value

    for (let i = 0; i < 64; i++) {

      points[i].set(
        positions[i * 3],
        positions[i * 3 + 1],
        positions[i * 3 + 2]
      )

    }

  }, [thermal])


  // UPDATE BOTH THERMAL MATERIALS
  useFrame((state) => {

    // AC THERMAL
    const uniforms = thermal.material.uniforms

    uniforms.time.value =
      state.clock.elapsedTime

    uniforms.enabled.value =
      hvac.power && hvac.thermalEnabled ? 1 : 0

    uniforms.coolingLevel.value =
      THREE.MathUtils.clamp(
        (30 - hvac.temperature) / 14,
        0,
        1
      )

    uniforms.heatRadius.value =
      hvac.spread * 0.48

    uniforms.heatStrength.value =
      hvac.mode === 'fan' ? 0.35 : 0.9


    // ROOM TEMPERATURE THERMAL
    const roomUniforms =
      roomThermal.material.uniforms

    roomUniforms.roomTemperature.value =
      hvac.roomTemperature

    roomUniforms.enabled.value =
      hvac.thermalEnabled ? 1 : 0

  })


  // CLEANUP
  useEffect(() => {

    return () => {

      thermal.material.dispose()

      roomThermal.material.dispose()

    }

  }, [thermal, roomThermal])


  return (

    <group {...props}>

      {/* ORIGINAL ROOM */}
      <primitive object={scene} />

      {/* ROOM TEMPERATURE VISUALIZATION */}
      <primitive object={roomThermal.clone} />

      {/* AC AIRFLOW THERMAL VISUALIZATION */}
      <primitive object={thermal.clone} />

      {/* AIRFLOW PARTICLES */}
      <ThermalAirflow
        position={[-1, 8.5, 15]}
        rotation={[0, 0, 0]}
        direction={hvac.direction}
        spread={hvac.spread}
        speed={hvac.fanSpeed}
        particleCount={hvac.particleCount}
        power={hvac.power}
        intensity={hvac.power ? 1 : 0}
        onParticlePositions={updateThermal}
      />

    </group>

  )

}

useGLTF.preload('/Model.glb')
