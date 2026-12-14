// Cena "Código × Agentes de IA": o avatar e um robô num cabo de guerra de blocos.
// Contrato de cena: { group, width, height, centerY, update(dt, t, p) }.
import * as THREE from 'three';
import { createAvatar } from './avatar.js';

const smooth = p => p * p * (3 - 2 * p);
const damp = THREE.MathUtils.damp;

// Robô do lado dos agentes: desenho próprio, feito de primitivas, na mesma escala do avatar.
// Mesmo contrato do avatar: { group, update(dt, t, target) }.
function createRobot() {
  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.25, ...extra });
  const shell = mat(0xe5e7eb), joint = mat(0x475569), dark = mat(0x0b1120);
  const glow = mat(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.9 });
  const at = (mesh, x, y, z) => { mesh.position.set(x, y, z); return mesh; };
  const part = (geo, m, x, y, z) => at(new THREE.Mesh(geo, m), x, y, z);

  const head = new THREE.Group();
  head.position.y = 0.36;
  head.rotation.order = 'YXZ';
  const eyeGeo = new THREE.SphereGeometry(0.035, 16, 12);
  const eyes = [part(eyeGeo, glow, -0.08, 0.19, 0.172), part(eyeGeo, glow, 0.08, 0.19, 0.172)];
  const tip = part(new THREE.SphereGeometry(0.03, 16, 12), glow, 0, 0.47, 0);
  head.add(
    part(new THREE.BoxGeometry(0.44, 0.3, 0.32), shell, 0, 0.19, 0),
    part(new THREE.BoxGeometry(0.36, 0.15, 0.02), dark, 0, 0.19, 0.16), // visor
    part(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), joint, 0, 0.4, 0), // antena
    part(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), joint, 0, 0.015, 0), // pescoço
    tip, ...eyes,
  );

  const arm = new THREE.CapsuleGeometry(0.045, 0.3, 6, 12), leg = new THREE.CapsuleGeometry(0.055, 0.2, 6, 12);
  const armL = part(arm, joint, -0.29, 0.02, 0), armR = part(arm, joint, 0.29, 0.02, 0);
  armL.rotation.z = -0.18;
  armR.rotation.z = 0.18;
  const group = new THREE.Group();
  group.add(
    head,
    part(new THREE.CapsuleGeometry(0.2, 0.22, 8, 20), shell, 0, 0.02, 0), // tronco
    part(new THREE.BoxGeometry(0.16, 0.08, 0.02), glow, 0, 0.08, 0.195), // painel do peito
    armL, armR,
    part(leg, joint, -0.1, -0.43, 0), part(leg, joint, 0.1, -0.43, 0),
    part(new THREE.BoxGeometry(0.14, 0.06, 0.22), shell, -0.1, -0.6, 0.03), part(new THREE.BoxGeometry(0.14, 0.06, 0.22), shell, 0.1, -0.6, 0.03),
  );

  let nextBlink = 1.5;
  function update(dt, t, target) {
    head.rotation.y = damp(head.rotation.y, target.x * 0.85, 8, dt);
    head.rotation.x = damp(head.rotation.x, target.y * 0.45, 8, dt);
    tip.scale.setScalar(1 + Math.sin(t * 4) * 0.15); // a ponta da antena pulsa
    if (t > nextBlink + 0.12) nextBlink = t + 2 + Math.random() * 3;
    for (const eye of eyes) eye.scale.y = t > nextBlink ? 0.1 : 1;
  }
  return { group, update };
}

export async function create() {
  const code = await createAvatar(); // lado do código: o mesmo avatar do hero
  const agents = createRobot(); // lado dos agentes

  // cada avatar anima a si mesmo; o suporte dá a posição, o giro e a inclinação
  const side = (avatar, dir) => {
    const holder = new THREE.Group();
    holder.add(avatar.group);
    holder.rotation.order = 'ZYX';
    holder.rotation.y = -dir * 1.1; // de frente um para o outro, ainda meio virados para a câmera
    return holder;
  };
  const left = side(code, -1), right = side(agents, 1);

  const rope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }),
  );
  rope.rotation.z = Math.PI / 2;
  const blocks = new THREE.Group();
  const cube = new THREE.BoxGeometry(0.13, 0.13, 0.13);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(cube, new THREE.MeshStandardMaterial({ color: i % 2 ? 0x38bdf8 : 0x1e293b, roughness: 0.6 }));
    b.position.x = (i - 2) * 0.17;
    b.rotation.x = i * 0.5;
    blocks.add(b);
  }
  blocks.add(rope);
  blocks.position.set(0, -0.2, 0.14);

  const group = new THREE.Group();
  group.add(left, right, blocks);

  function update(dt, t, p) {
    const e = smooth(p);
    const pull = Math.sin(t * 1.1) * e; // quem está ganhando agora: -1 código, +1 agentes
    left.position.x = -0.78 - (1 - e) * 0.9; // entram pelos lados com o scroll
    right.position.x = 0.78 + (1 - e) * 0.9;
    left.rotation.z = 0.1 - pull * 0.06; // quem puxa inclina para trás
    right.rotation.z = -0.1 - pull * 0.06;
    blocks.position.x = pull * 0.1;
    blocks.scale.setScalar(e);
    for (const b of blocks.children) if (b !== rope) b.rotation.x += dt * 0.6;
    code.update(dt, t, { x: -0.6, y: 0.1 }); // cada um espia a câmera
    agents.update(dt, t, { x: 0.6, y: 0.1 });
  }

  return { group, width: 2.4, height: 1.5, centerY: 0.06, update };
}
