
import React from 'react'

export default function HVACControlPanel({
  hvac,
  setHvac
}) {

  const update = (key, value) => {
    setHvac(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const slider = (
    label,
    key,
    min,
    max,
    step = 1,
    unit = ''
  ) => (

    <div style={{ marginBottom: 20 }}>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 8,
        fontSize: 13
      }}>
        <span>{label}</span>

        <span style={{ color: '#38bdf8' }}>
          {hvac[key]}{unit}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={hvac[key]}
        onChange={e =>
          update(key, Number(e.target.value))
        }
        style={{
          width: '100%',
          accentColor: '#38bdf8'
        }}
      />

    </div>
  )

  return (

    <div style={{
      position: 'absolute',
      top: 20,
      right: 20,
      width: 280,
      maxHeight: '90vh',
      overflowY: 'auto',
      padding: 20,
      borderRadius: 16,
      color: 'white',
      background: 'rgba(8,17,31,0.96)',
      border: '1px solid #24445d',
      fontFamily: 'Arial',
      zIndex: 10
    }}>

      <h2 style={{
        color: '#38bdf8',
        marginTop: 0
      }}>
        HVAC CONTROL
      </h2>

      {/* POWER */}

      <button
        onClick={() =>
          update('power', !hvac.power)
        }
        style={{
          width: '100%',
          padding: 14,
          marginBottom: 20,
          border: 0,
          borderRadius: 8,
          color: 'white',
          fontWeight: 'bold',
          background: hvac.power
            ? '#087f5b'
            : '#991b1b',
          cursor: 'pointer'
        }}
      >
        {hvac.power
          ? 'POWER ON'
          : 'POWER OFF'}
      </button>

      {/* TEMPERATURE DISPLAY */}

      <div style={{
        background: '#102b40',
        padding: 16,
        borderRadius: 10,
        marginBottom: 20,
        textAlign: 'center'
      }}>

        <small>ROOM TEMPERATURE</small>

        <h1 style={{
          color: '#38bdf8',
          margin: 5
        }}>
          {hvac.roomTemperature.toFixed(1)}°C
        </h1>

        <div style={{
          fontSize: 12,
          color: '#9ca3af'
        }}>
          AC TARGET: {hvac.temperature}°C
        </div>

        <div style={{
          marginTop: 8,
          fontSize: 12,
          color: hvac.power
            ? '#34d399'
            : '#f87171'
        }}>
          {hvac.power
            ? 'COOLING SYSTEM ACTIVE'
            : 'SYSTEM TURNED OFF'}
        </div>

      </div>

      {/* TEMPERATURE */}

      {slider(
        'AC Temperature',
        'temperature',
        16,
        30,
        1,
        '°C'
      )}

      {/* FAN */}

      {slider(
        'Fan Speed',
        'fanSpeed',
        1,
        5
      )}

      {/* AIRFLOW */}

      {slider(
        'Airflow Spread',
        'spread',
        0.5,
        8,
        0.1
      )}

      {/* PARTICLES */}

      {slider(
        'Particle Density',
        'particleCount',
        100,
        1000,
        100
      )}

      {/* MODE */}

      <div style={{ marginBottom: 20 }}>

        <label>Operating Mode</label>

        <select
          value={hvac.mode}
          onChange={e =>
            update('mode', e.target.value)
          }
          style={{
            width: '100%',
            padding: 10,
            marginTop: 8,
            background: '#102b40',
            color: 'white',
            border: '1px solid #24445d',
            borderRadius: 8
          }}
        >
          <option value="cool">Cool</option>
          <option value="fan">Fan Only</option>
          <option value="auto">Auto</option>
        </select>

      </div>

      {/* DIRECTION */}

      <div style={{ marginBottom: 20 }}>

        <label>Airflow Direction</label>

        <select
          value={hvac.direction}
          onChange={e =>
            update('direction', e.target.value)
          }
          style={{
            width: '100%',
            padding: 10,
            marginTop: 8,
            background: '#102b40',
            color: 'white',
            border: '1px solid #24445d',
            borderRadius: 8
          }}
        >
          <option value="forward">Forward</option>
          <option value="backward">Backward</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
          <option value="down">Downward</option>
          <option value="up">Upward</option>
        </select>

      </div>

      {/* THERMAL */}

      <label style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: 20
      }}>
        Thermal Visualization

        <input
          type="checkbox"
          checked={hvac.thermalEnabled}
          onChange={e =>
            update(
              'thermalEnabled',
              e.target.checked
            )
          }
        />
      </label>

      {/* RESET */}

      <button
        onClick={() => setHvac({
          power: true,
          temperature: 18,
          roomTemperature: 28,
          fanSpeed: 3,
          spread: 2.5,
          particleCount: 500,
          direction: 'forward',
          mode: 'cool',
          thermalEnabled: true
        })}
        style={{
          width: '100%',
          padding: 10,
          borderRadius: 8,
          border: '1px solid #38bdf8',
          background: 'transparent',
          color: 'white',
          cursor: 'pointer'
        }}
      >
        Reset Settings
      </button>

    </div>
  )
}
