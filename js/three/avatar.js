// Avatar provisório, feito de primitivas. O modelo definitivo (GLB) entra aqui,
// mantendo o mesmo contrato: { group, height, update(dt, t, look) }.
import * as THREE from 'three';

const damp = THREE.MathUtils.damp;

export function createAvatar() {
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
  const skin = mat(0xd9a07c), shirt = mat(0x38bdf8), dark = mat(0x1b1410);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.5, 8, 24), shirt);
  body.position.y = -0.55;

  const head = new THREE.Group();
  head.position.y = 0.38;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 24), skin);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.48), dark);
  hair.rotation.x = -0.25;
  const eyes = [-0.14, 0.14].map(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), dark);
    eye.position.set(x, 0.02, 0.37);
    return eye;
  });
  head.add(skull, hair, ...eyes);

  const group = new THREE.Group();
  group.add(body, head);

  let nextBlink = 2;
  function update(dt, t, look) {
    // cada parte segue o olhar com um atraso diferente: a cabeça chega antes do corpo
    head.rotation.y = damp(head.rotation.y, look.x * 0.7, 7, dt);
    head.rotation.x = damp(head.rotation.x, -look.y * 0.35, 7, dt);
    group.rotation.y = damp(group.rotation.y, look.x * 0.25, 3, dt);
    body.scale.y = 1 + Math.sin(t * 1.6) * 0.012; // respiração
    if (t > nextBlink + 0.12) nextBlink = t + 2.5 + Math.random() * 3;
    const closed = t > nextBlink;
    for (const eye of eyes) eye.scale.y = closed ? 0.1 : 1;
  }

  return { group, height: 2, update };
}
