
import * as THREE from 'three'

export function createRoomThermalMaterial() {

  return new THREE.ShaderMaterial({

    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,

    polygonOffset: true,
    polygonOffsetFactor: -2,

    uniforms: {
      roomTemperature: { value: 28 },
      enabled: { value: 1 }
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
      uniform float roomTemperature;
      uniform float enabled;

      varying vec3 vWorldPosition;

      void main() {

        if (enabled < 0.5) discard;

        // Temperature range: 16°C - 40°C
        float t = clamp(
          (roomTemperature - 16.0) / 24.0,
          0.0,
          1.0
        );

        vec3 coldBlue = vec3(0.0, 0.2, 1.0);
        vec3 cyan = vec3(0.0, 1.0, 1.0);
        vec3 green = vec3(0.0, 1.0, 0.2);
        vec3 yellow = vec3(1.0, 0.9, 0.0);
        vec3 orange = vec3(1.0, 0.3, 0.0);
        vec3 red = vec3(1.0, 0.0, 0.0);

        vec3 color;

        if (t < 0.25) {

          color = mix(
            coldBlue,
            cyan,
            t / 0.25
          );

        }
        else if (t < 0.5) {

          color = mix(
            cyan,
            green,
            (t - 0.25) / 0.25
          );

        }
        else if (t < 0.7) {

          color = mix(
            green,
            yellow,
            (t - 0.5) / 0.2
          );

        }
        else if (t < 0.85) {

          color = mix(
            yellow,
            orange,
            (t - 0.7) / 0.15
          );

        }
        else {

          color = mix(
            orange,
            red,
            (t - 0.85) / 0.15
          );

        }

        gl_FragColor = vec4(
          color,
          0.30
        );
      }
    `
  })
}
