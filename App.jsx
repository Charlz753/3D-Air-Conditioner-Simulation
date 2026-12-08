
import React, { useState, useRef } from 'react'

import {
  Canvas,
  useFrame
} from '@react-three/fiber'

import {
  OrbitControls,
  Center
} from '@react-three/drei'

import { Model } from './Model.jsx'
import HVACControlPanel from './HVACControlPanel.jsx'

// Normal room temperature
const AMBIENT_TEMPERATURE = 28

// Room temperature simulation
function TemperatureSimulation({ setHvac }) {

  const elapsed = useRef(0)

  useFrame((state, delta) => {

    elapsed.current += delta

    if (elapsed.current < 0.5) {
      return
    }

    const dt = elapsed.current

    elapsed.current = 0

    setHvac((prev) => {

      const isCooling =
        prev.power &&
        prev.mode !== 'fan' &&
        prev.roomTemperature > prev.temperature

      const targetTemperature = isCooling
        ? prev.temperature
        : AMBIENT_TEMPERATURE

      const coolingRate = isCooling
        ? 0.025 * prev.fanSpeed
        : 0.008

      const temperatureDifference =
        targetTemperature - prev.roomTemperature

      const nextTemperature =
        prev.roomTemperature +
        temperatureDifference *
        (1 - Math.exp(-coolingRate * dt))

      return {
        ...prev,
        roomTemperature: Number(
          nextTemperature.toFixed(2)
        )
      }

    })

  })

  return null
}


// Main application
export default function App() {

  const [hvac, setHvac] = useState({

    power: true,

    temperature: 18,

    roomTemperature: AMBIENT_TEMPERATURE,

    fanSpeed: 3,

    spread: 2.5,

    particleCount: 500,

    direction: 'forward',

    mode: 'cool',

    thermalEnabled: true

  })


  return (

    <div
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        background: '#080d18'
      }}
    >

      <Canvas
        camera={{
          position: [12, 10, 14],
          fov: 50
        }}
        gl={{
          toneMapping: 2,
          toneMappingExposure: 0.0006
        }}
      >

        <color
          attach="background"
          args={['#080d18']}
        />

        <ambientLight intensity={0.03} />

        <ambientLight intensity={0.2} />

        <directionalLight
          intensity={1.5}
          position={[0, 0, 0]}
          color="#455277"
        />

        <hemisphereLight
          skyColor="#091935"
          groundColor="#080d18"
          intensity={0.08}
        />

        {/* Temperature simulation */}
        <TemperatureSimulation
          setHvac={setHvac}
        />

        {/* 3D Room */}
        <Center>
          <Model hvac={hvac} />
        </Center>

        {/* Camera controls */}
        <OrbitControls makeDefault />

      </Canvas>


      {/* HVAC Control Panel */}
      <HVACControlPanel
        hvac={hvac}
        setHvac={setHvac}
      />

    </div>

  )

}