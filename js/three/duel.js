// Cena "Código × Agentes de IA": dois avatares num cabo de guerra de blocos.
// Contrato de cena: { group, width, height, centerY, update(dt, t, p) }.
import * as THREE from 'three';
import { createAvatar } from './avatar.js';

const smooth = p => p * p * (3 - 2 * p);

export async function create() {
  const [code, agents] = await Promise.all([
    createAvatar(), // lado do código: a paleta do hero
    createAvatar({ shirt: 0x38bdf8, shorts: 0x14161c, band: 0x334155 }), // lado dos agentes: cores trocadas
  ]);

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
