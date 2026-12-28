import * as THREE from "three";

/**
 * A soft halo without post-processing: a slightly larger copy of a shape that
 * is brightest where it faces the camera and fades to nothing at its outline.
 */
export const haloMaterial = (hex: string, strength: number, falloff = 2.5): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    uniforms: {
      tint: { value: new THREE.Color(hex) },
      strength: { value: strength },
      falloff: { value: falloff },
    },
    vertexShader: `
      varying vec3 vNormal2; varying vec3 vView;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vNormal2 = normalize(normalMatrix * normal);
        vView = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 tint; uniform float strength; uniform float falloff;
      varying vec3 vNormal2; varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal2), normalize(vView)));
        gl_FragColor = vec4(tint, pow(facing, falloff) * strength);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
