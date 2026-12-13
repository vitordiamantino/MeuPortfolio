// Cena da mesa ("O que eu faço"): o avatar na poltrona, de costas em três quartos,
// e o monitor com código rolando. Contrato de cena: { group, width, height, centerY, update(dt, t, p) }.
import * as THREE from 'three';
import { createAvatar } from './avatar.js';

const smooth = p => p * p * (3 - 2 * p);

// 16 linhas de 32 px num canvas de 512: a textura emenda no fim e rola sem redesenhar
const CODE = [
  '// agente: lê, decide, avisa',
  'async function atender(msg) {',
  '  const dado = await ler(msg);',
  '  if (!dado.ok) return avisar(dado);',
  '  const plano = decidir(dado);',
  '  for (const passo of plano) {',
  '    await executar(passo);',
  '  }',
  '  return responder(msg, plano);',
  '}',
  '',
  '// api: uma rota, um teste',
  '@GetMapping("/risco/{id}")',
  'public Risco risco(@PathVariable id) {',
  '  return servico.calcular(id);',
  '}',
];

function screenTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1120';
  g.fillRect(0, 0, 512, 512);
  g.font = '19px "JetBrains Mono", ui-monospace, monospace';
  CODE.forEach((line, i) => {
    g.fillStyle = line.trimStart().startsWith('//') ? '#7c8799' : /^[@\w]/.test(line) ? '#38bdf8' : '#e5e7eb';
    g.fillText(line, 18, 23 + i * 32);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 0.6); // a tela mostra 60% da altura; o resto entra rolando
  return tex;
}

export async function create() {
  const avatar = await createAvatar();
  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const box = (w, h, d, m, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    return mesh;
  };
  const wood = mat(0x94a3b8), frame = mat(0x475569), dark = mat(0x0b1120), seat = mat(0x334155);

  const screen = screenTexture();
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.44), new THREE.MeshBasicMaterial({ map: screen }));
  display.position.set(0, 0.25, 0.62);
  display.rotation.y = Math.PI; // a tela olha para o avatar

  // o avatar olha para +z; a poltrona esconde as pernas, que o modelo não dobra
  const set = new THREE.Group();
  set.add(
    avatar.group,
    box(0.5, 0.95, 0.06, seat, 0, -0.155, -0.24), // encosto
    box(0.06, 0.5, 0.45, seat, -0.27, -0.38, -0.02), box(0.06, 0.5, 0.45, seat, 0.27, -0.38, -0.02), // braços
    box(1.3, 0.05, 0.55, wood, 0, -0.1, 0.5), // tampo
    box(0.05, 0.53, 0.55, frame, -0.62, -0.365, 0.5), box(0.05, 0.53, 0.55, frame, 0.62, -0.365, 0.5), // pés
    box(0.76, 0.48, 0.04, dark, 0, 0.25, 0.645), box(0.1, 0.09, 0.05, dark, 0, -0.03, 0.645), box(0.3, 0.02, 0.18, dark, 0, -0.065, 0.62), // monitor
    display,
  );

  const group = new THREE.Group();
  group.add(set);
  set.rotation.order = 'XYZ';
  set.rotation.x = 0.16; // câmera um pouco de cima

  const YAW = 2.5; // por cima do ombro: vê-se a tela e o perfil do avatar
  function update(dt, t, p) {
    const e = smooth(p);
    set.rotation.y = YAW + (1 - e) * 0.9; // entra girando com o scroll
    set.scale.setScalar(0.6 + 0.4 * e);
    screen.offset.y -= dt * 0.04;
    avatar.update(dt, t, { x: Math.sin(t * 0.4) * 0.15, y: 0.4 }); // olha para a tela, com um balanço leve
  }

  return { group, width: 1.7, height: 1.5, centerY: 0.06, update };
}
