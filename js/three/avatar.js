// Avatar: modelo "BONECO", de DAPENHA (Sketchfab, CC BY 4.0), simplificado e recolorido aqui.
// O modelo não tem esqueleto nem textura: as cores entram por vértice, conforme a região do corpo,
// e a cabeça gira por deformação no vertex shader, do pescoço para cima.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const damp = THREE.MathUtils.damp;
const NECK = 0.38; // altura do pescoço no modelo; a cabeça gira em torno deste ponto
const PALETTE = { skin: 0xe8b796, hair: 0x6b4a2f, shirt: 0x14161c, shorts: 0x14161c, band: 0x2a2e38, shoes: 0xf1f5f9 };

let gltfPromise; // o GLB é baixado uma vez e serve a todos os avatares
const loadModel = () => (gltfPromise ??= new GLTFLoader().loadAsync('/models/avatar.glb'));

// cor de cada vértice, pela malha de origem e pela posição (x, y, z já no espaço do modelo)
function colorOf(C, name, x, y, z) {
  switch (name) {
    case 'Object_9': return C.skin; // cabeça e braços (a manga da camiseta é pintada no fragment shader)
    case 'Object_7': return y > -0.18 && Math.abs(x) < 0.25 ? C.shirt : C.skin; // tronco (a regata do modelo); mãos e pernas
    case 'Object_2': return y < 0.2 ? C.band : y > 0.59 && z > 0.1 ? C.hair : C.skin; // cós; sobrancelhas; orelhas e nariz
    case 'Object_3': return C.shoes;
    default: return C.shorts; // Object_4, 6 e 8: short e barras
  }
}

// palette: cores que este avatar troca em relação ao padrão (ex.: { shirt: 0x38bdf8 })
export async function createAvatar(palette = {}) {
  const gltf = await loadModel();
  gltf.scene.updateMatrixWorld(true);
  const C = Object.fromEntries(Object.entries({ ...PALETTE, ...palette }).map(([k, v]) => [k, new THREE.Color(v)]));

  const parts = [];
  let eyesGeo = null;
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
    if (o.name === 'Object_5') { eyesGeo = geo; return; }
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) colorOf(C, o.name, pos.getX(i), pos.getY(i), pos.getZ(i)).toArray(col, i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'color'].includes(k)) geo.deleteAttribute(k);
    parts.push(geo);
  });

  // corpo inteiro numa malha só (uma chamada de desenho), com a cabeça girando no shader
  const look = { value: new THREE.Vector2() };
  const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
  bodyMat.onBeforeCompile = shader => {
    shader.uniforms.uLook = look;
    shader.uniforms.uShirt = { value: C.shirt };
    // camiseta: o modelo veste regata; a faixa dos ombros até o meio do braço é pintada por pixel,
    // para a barra da manga sair reta (por vértice ela sairia serrilhada, a malha dos braços é rala)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vModel;
        uniform vec3 uShirt;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vModel.y > 0.13 && vModel.y < (abs(vModel.x) > 0.08 ? 0.385 : 0.36)) diffuseColor.rgb = uShirt;`);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vModel;
        uniform vec2 uLook;
        mat3 lookRot(float w) {
          float a = uLook.x * w, b = uLook.y * w;
          float ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
          return mat3(ca, 0., -sa, 0., 1., 0., sa, 0., ca) * mat3(1., 0., 0., 0., cb, sb, 0., -sb, cb);
        }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        mat3 lr = lookRot(smoothstep(${(NECK - 0.02).toFixed(2)}, ${(NECK + 0.05).toFixed(2)}, position.y));
        objectNormal = lr * objectNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vModel = position;
        transformed = vec3(0., ${NECK.toFixed(2)}, 0.) + lr * (transformed - vec3(0., ${NECK.toFixed(2)}, 0.));`);
  };
  const body = new THREE.Mesh(mergeGeometries(parts), bodyMat);
  body.frustumCulled = false; // o shader move vértices para fora da caixa original

  // o que é só da cabeça (olhos e cabelo) gira num grupo com pivô no pescoço, igual ao shader
  const head = new THREE.Group();
  head.position.y = NECK;
  head.rotation.order = 'YXZ';

  eyesGeo.computeBoundingBox();
  const eyeY = (eyesGeo.boundingBox.min.y + eyesGeo.boundingBox.max.y) / 2;
  eyesGeo.translate(0, -eyeY, 0); // origem no centro dos olhos, para piscar no lugar
  const eyes = new THREE.Mesh(eyesGeo, new THREE.MeshStandardMaterial({ color: 0x1b1410, roughness: 0.3 }));
  eyes.position.y = eyeY - NECK;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: C.hair, roughness: 0.9 }),
  );
  hair.scale.set(0.17, 0.2, 0.21);
  hair.position.set(0, 0.6 - NECK, -0.02);
  hair.rotation.x = -0.32;
  head.add(eyes, hair);

  const group = new THREE.Group();
  group.add(body, head);

  let nextBlink = 2;
  function update(dt, t, target) {
    // target vai de -1 a 1 em cada eixo, medido a partir da cabeça do avatar na tela.
    // A cabeça faz quase todo o giro; o corpo só acompanha um pouco, com atraso.
    look.value.x = damp(look.value.x, target.x * 0.85, 8, dt);
    look.value.y = damp(look.value.y, target.y * 0.45, 8, dt);
    head.rotation.set(look.value.y, look.value.x, 0);
    group.rotation.y = damp(group.rotation.y, target.x * 0.1, 3, dt);
    group.scale.y = 1 + Math.sin(t * 1.6) * 0.006; // respiração
    if (t > nextBlink + 0.12) nextBlink = t + 2.5 + Math.random() * 3;
    eyes.scale.y = t > nextBlink ? 0.1 : 1;
  }

  // medidas no espaço do modelo, para o palco enquadrar corpo inteiro ou só a cabeça
  return { group, height: 1.38, centerY: 0.06, headY: 0.56, update };
}
