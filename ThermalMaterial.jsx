
import * as THREE from 'three'

const SAMPLE_COUNT = 64

export function createThermalMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,

    uniforms: {
      time: { value: 0 },

      enabled: { value: 1 },

      coolingLevel: { value: 0.7 },

      airflowPoints: {
        value: Array.from(
          { length: SAMPLE_COUNT },
          () => new THREE.Vector3(10000, 10000, 10000)
        )
      },

      heatRadius: { value: 1.2 },
      heatStrength: { value: 0.9 }
    },

    vertexShader: `
      varying vec3 vWorldPosition;

      void main() {
        vec4 worldPosition =
          modelMatrix * vec4(position, 1.0);

        vWorldPosition = worldPosition.xyz;

        gl_Position =
          projectionMatrix *
          viewMatrix *
          worldPosition;
      }
    `,

    fragmentShader: `
      uniform float time;
      uniform float enabled;
      uniform float coolingLevel;

      uniform vec3 airflowPoints[64];

      uniform float heatRadius;
      uniform float heatStrength;

      varying vec3 vWorldPosition;

      void main() {

        if (enabled < 0.5) discard;

        float influence = 0.0;

        for (int i = 0; i < 64; i++) {

          float d = distance(
            vWorldPosition,
            airflowPoints[i]
          );

          float strength =
            1.0 - smoothstep(
              0.0,
              heatRadius,
              d
            );

          influence = max(influence, strength);
        }

        influence *= heatStrength;

        if (influence < 0.04) discard;

        vec3 coldBlue = vec3(0.0, 0.12, 1.0);
        vec3 cyan = vec3(0.0, 1.0, 1.0);
        vec3 green = vec3(0.0, 1.0, 0.2);
        vec3 yellow = vec3(1.0, 0.85, 0.0);
        vec3 orange = vec3(1.0, 0.25, 0.0);
        vec3 red = vec3(1.0, 0.0, 0.0);

        // Strongest cooling is blue.
        // The outer thermal region transitions to warmer colors.

        float coldness = influence * coolingLevel;

        vec3 color = mix(
          orange,
          yellow,
          influence
        );

        color = mix(
          color,
          green,
          smoothstep(0.2, 0.45, influence)
        );

        color = mix(
          color,
          cyan,
          smoothstep(0.4, 0.7, influence)
        );

        color = mix(
          color,
          coldBlue,
          smoothstep(0.65, 1.0, coldness)
        );

        gl_FragColor = vec4(
          color,
          influence * 0.85
        );
      }
    `
  })
}
