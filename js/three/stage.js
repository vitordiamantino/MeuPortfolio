// Palco 3D: um canvas fixo e um renderer para todas as cenas.
// Sem WebGL, com erro de carga ou com movimento reduzido, nada aqui roda e a foto do hero continua.
const root = document.documentElement;
const visual = document.getElementById('hero-visual');
const about = document.querySelector('.about');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = p => p * p * (3 - 2 * p);

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

async function start() {
  const THREE = await import('three');
  const { createAvatar } = await import('./avatar.js');

  // modo leve: toque, tela estreita ou poucos núcleos
  const narrow = matchMedia('(max-width: 860px)');
  const lite = matchMedia('(pointer: coarse)').matches || narrow.matches || (navigator.hardwareConcurrency || 4) <= 4;
  const frameMin = lite ? 1 / 30 : 0;

  const canvas = document.createElement('canvas');
  canvas.className = 'stage';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.5 : 2));

  const FOV = 30, DIST = 6;
  const viewH = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // altura visível no plano do avatar
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = DIST;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2, 3, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 3); // contraluz: separa a camiseta escura do fundo escuro
  rim.position.set(-3, 2, -4);
  scene.add(rim);

  const avatar = await createAvatar();
  const holder = new THREE.Group(); // o palco move o holder; o avatar anima a si mesmo por dentro
  holder.add(avatar.group);
  scene.add(holder);

  let vw = 0, vh = 0;
  function resize() {
    vw = innerWidth; vh = innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  // olhar: segue o ponteiro; sem ponteiro (toque), balança sozinho
  const look = { x: 0, y: 0 };
  const pointer = { x: 0, y: 0 };
  let pointerAt = -Infinity;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointerAt = performance.now();
  }, { passive: true });

  const timer = new THREE.Timer();
  timer.connect(document);
  let acc = 0, shown = false;

  // cenas ancoradas: cada uma ocupa a caixa de um elemento da página e rola junto com ele
  const anchored = [];
  const inView = el => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < vh; };
  const anyVisible = () => about.getBoundingClientRect().bottom > 0 || anchored.some(sc => inView(sc.anchor));

  function frame() {
    timer.update();
    acc += timer.getDelta();
    if (acc < frameMin) return;
    const dt = Math.min(acc, 0.1), t = timer.getElapsed();
    acc = 0;
    if (!anyVisible()) return stop(); // nenhuma cena na tela: o palco sai e o loop para

    const k = viewH / vh; // pixels para unidades de mundo
    const ar = about.getBoundingClientRect();
    const heroOn = ar.bottom > 0;
    let a = 0;
    holder.visible = heroOn;
    if (heroOn) {
      // pose do hero: o avatar de corpo inteiro ocupa a caixa da foto e rola junto com ela
      const hr = visual.getBoundingClientRect();
      const heroX = (hr.left + hr.width / 2 - vw / 2) * k;
      const heroY = -(hr.top + hr.height / 2 - vh / 2) * k;
      const heroS = (hr.height * k) / avatar.height;

      // pose do Sobre: close na cabeça, deslocado para o lado; no fim do Sobre sai pela direita
      a = smooth(clamp((vh - ar.top) / vh));
      const aboutX = narrow.matches ? 0 : vw * 0.3 * k;
      const aboutS = viewH * 1.5;

      const s = heroS + (aboutS - heroS) * a;
      const focusY = avatar.centerY + (avatar.headY - avatar.centerY) * a; // ponto do modelo que fica no alvo
      const exit = smooth(clamp((1 - ar.bottom / vh) * 2)); // some antes de a próxima seção chegar ao meio da tela
      holder.position.x = heroX + (aboutX - heroX) * a + exit * vw * 0.6 * k;
      holder.position.y = heroY * (1 - a) - focusY * s;
      holder.scale.setScalar(s);

      if (performance.now() - pointerAt > 3000) {
        look.x = Math.sin(t * 0.5) * 0.35;
        look.y = 0;
      } else {
        // onde a cabeça está na tela agora; meia altura de tela de distância já é o giro máximo
        const headX = vw / 2 + holder.position.x / k;
        const headY = vh / 2 - (holder.position.y + avatar.headY * s) / k;
        look.x = clamp((pointer.x - headX) / (vh * 0.5), -1, 1);
        look.y = clamp((pointer.y - headY) / (vh * 0.5), -1, 1);
      }
      avatar.update(dt, t, look);
    }

    for (const sc of anchored) {
      const r = sc.anchor.getBoundingClientRect();
      sc.group.visible = r.height > 0 && r.bottom > 0 && r.top < vh;
      if (!sc.group.visible) continue;
      const s = Math.min(r.height / sc.height, r.width / sc.width) * k; // cabe na caixa pela altura e pela largura
      sc.group.position.set((r.left + r.width / 2 - vw / 2) * k, -(r.top + r.height / 2 - vh / 2) * k - sc.centerY * s, 0);
      sc.group.scale.setScalar(s);
      sc.update(dt, t, clamp((vh - r.top) / (vh * 0.6))); // 0 ao apontar na base da tela, 1 já bem dentro
    }

    // no celular o avatar do hero ficaria atrás do texto do Sobre, então some ao entrar nele
    canvas.style.opacity = heroOn && narrow.matches ? (1 - a).toFixed(3) : 1;
    renderer.render(scene, camera);

    if (!shown) { shown = true; root.classList.add('has-3d'); }
  }

  let running = false;
  function play() {
    if (running || !anyVisible()) return;
    running = true;
    canvas.hidden = false;
    renderer.setAnimationLoop(frame);
  }
  function stop() {
    running = false;
    canvas.hidden = true;
    renderer.setAnimationLoop(null);
  }
  addEventListener('scroll', play, { passive: true });

  // contexto perdido: volta para a foto
  canvas.addEventListener('webglcontextlost', () => {
    removeEventListener('scroll', play);
    stop();
    root.classList.remove('has-3d', 'wait-3d');
  });

  document.body.append(canvas);
  play();

  // as outras cenas carregam depois, sem atrasar o hero; se uma falhar, a seção fica só com o texto
  const extra = [
    ['svc-stage', './desk.js', !narrow.matches], // no celular não há coluna livre para a mesa
    ['duel-stage', './duel.js', true],
  ];
  for (const [id, file, wanted] of extra) {
    const anchor = document.getElementById(id);
    if (!anchor || !wanted) continue;
    import(file).then(m => m.create()).then(sc => {
      sc.anchor = anchor;
      sc.group.visible = false;
      scene.add(sc.group);
      anchored.push(sc);
      play();
    }).catch(() => {});
  }
}

if (visual && about && !matchMedia('(prefers-reduced-motion: reduce)').matches && hasWebGL()) {
  // depois do primeiro paint: o 3D nunca atrasa o texto
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 200));
  idle(() => start().catch(() => root.classList.remove('has-3d', 'wait-3d')));
}
