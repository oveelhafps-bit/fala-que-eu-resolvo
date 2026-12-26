// O microfone em 3D. Quando ouve, a espuma por dentro da grade acende.
import * as T from '../vendor/three.js';
const { PI, sin, cos, min, max, random, hypot } = Math, LARANJA = '#ff6a13', PRETO = '#1b1814';

const tela = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 8; return t; };

// Arame trançado: cada fio passa por cima e por baixo do outro
function trama(tipo) {
  const t = tela(256, 256, x => {
    const cor = tipo === 'cor', furo = tipo === 'furo', P = 128, E = 50;
    x.fillStyle = cor ? '#0b0a08' : '#000'; x.fillRect(0, 0, 256, 256);
    const fio = (h, cx, cy, L, tom, redondo) => {
      const g = h ? x.createLinearGradient(0, cy - E / 2, 0, cy + E / 2) : x.createLinearGradient(cx - E / 2, 0, cx + E / 2, 0); g.addColorStop(0, tom[0]); g.addColorStop(.4, tom[1]); g.addColorStop(1, tom[2]); x.fillStyle = g;
      x.beginPath(); h ? x.roundRect(cx - L / 2, cy - E / 2, L, E, redondo) : x.roundRect(cx - E / 2, cy - L / 2, E, L, redondo); x.fill();
    };
    const baixo = furo ? ['#fff', '#fff', '#fff'] : cor ? ['#4c4943', '#8f8b83', '#3d3a35'] : ['#111', '#5a5a5a', '#111'], cima = furo ? baixo : cor ? ['#9c988f', '#ffffff', '#7d796f'] : ['#555', '#fff', '#555'];
    for (let i = 0; i < 3; i++) { fio(true, 128, i * P, 300, baixo, 0); fio(false, i * P, 128, 300, baixo, 0); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) fio((i + j) % 2 === 0, i * P, j * P, 104, cima, 24);
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; if (tipo === 'cor') t.colorSpace = T.SRGBColorSpace; return t;
}

function estudio(r) {
  const s = new T.Scene(), p = new T.PMREMGenerator(r), luz = (cor, f, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: new T.Color('#a3968c').multiplyScalar(.55), side: T.BackSide })));
  luz('#fff', 9, 11, 6, -3, 14, 8); luz('#fff4e6', 8, 3, 17, -13, 2, 8); luz('#fff', 3.4, 2.4, 15, 14, 1, 5); luz('#ff7a2a', 3, 12, 4, 0, -13, 4); luz('#1a1512', 1, 5, 20, -5, 0, 15); luz('#fff', 1.6, 1.4, 8, 4, 2, 17);
  const t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

export function criaMic(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, 1, 120); cam.position.z = 50; cena.environment = estudio(r);
  const sol = new T.DirectionalLight('#fff2e2', 2.2); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -.0005; sol.shadow.normalBias = .04; cena.add(sol, sol.target);
  const parede = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ color: '#6b2400', opacity: .42 })); parede.receiveShadow = true; cena.add(parede);

  const aco = new T.MeshStandardMaterial({ color: '#eceae4', metalness: 1, roughness: .2 }), cromo = new T.MeshStandardMaterial({ color: '#fff', metalness: 1, roughness: .08 });
  const corpoM = new T.MeshPhysicalMaterial({ color: PRETO, metalness: .1, roughness: .46, clearcoat: .5, clearcoatRoughness: .35 });
  const anelM = new T.MeshPhysicalMaterial({ color: '#f3ece4', roughness: .35, clearcoat: .6, emissive: '#ffd9bd', emissiveIntensity: 0 });
  const mic = new T.Group(); cena.add(mic);
  const torno = (pts, mat, seg = 72, vinco = .5) => {
    const g = new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), seg), n = pts.length, c = [0], u = g.attributes.uv; for (let i = 1; i < n; i++) c.push(c[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    for (let i = 0; i < u.count; i++) u.setY(i, c[i % n]); const m = new T.Mesh(T.toCreasedNormals(g, vinco), mat); m.castShadow = m.receiveShadow = true; mic.add(m); return m;
  };
  // cabeça: grade de arame com furos de verdade, em cima de uma espuma
  const R = 1.5, arco = (y0, a0, a1, n, r2 = R, ach = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [r2 * cos(a), y0 + r2 * ach * sin(a)]; });
  const cor = trama('cor'), furo = trama('furo'), alt = trama('altura'); for (const t of [cor, furo, alt]) t.repeat.set(19, 2.05);
  const gradeM = new T.MeshStandardMaterial({ map: cor, alphaMap: furo, alphaTest: .5, bumpMap: alt, bumpScale: 3, metalness: .92, roughness: .3, side: T.DoubleSide });
  const cima = torno([[1.44, .62], ...arco(.62, .06, PI / 2, 40)], gradeM, 96, 1), baixo = torno([...arco(.18, -PI / 2 * .86, -.04, 30, 1.46, 1.12)], gradeM, 96, 1); cima.castShadow = baixo.castShadow = true;
  torno([[1.45, .1], [1.58, .13], [1.6, .2], [1.6, .6], [1.58, .67], [1.45, .7]], aco, 96); torno([[1.6, .36], [1.63, .38], [1.63, .42], [1.6, .44]], cromo, 96);
  const espumaM = new T.MeshStandardMaterial({ color: '#241c15', roughness: 1, emissive: '#ffb27a', emissiveIntensity: 0 }), espuma = new T.Mesh(new T.SphereGeometry(1.41, 40, 28), espumaM); espuma.position.y = .38; espuma.scale.y = 1.16; mic.add(espuma);
  // pescoço, anel que acende, corpo e rabicho
  torno([[.62, -1.42], [.9, -1.36], [1.0, -1.24], [1.0, -1.12], [.7, -1.02]], aco); torno([[.86, -1.72], [1.04, -1.7], [1.06, -1.66], [1.06, -1.44], [1.03, -1.4], [.8, -1.38]], anelM);
  torno([[.5, -11.2], [.52, -11], [.6, -9], [.74, -5.4], [.9, -2.4], [.97, -1.86], [.95, -1.74], [.8, -1.7]], corpoM);
  // chave de liga e desliga
  const pil = (w, h) => { const s = new T.Shape(), q = w / 2; s.absarc(0, h / 2 - q, q, 0, PI, false); s.absarc(0, -h / 2 + q, q, PI, 2 * PI, false); return s; };
  const trilho = new T.Mesh(new T.ExtrudeGeometry(pil(.44, 1.35), { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 20 }), aco); trilho.position.set(0, -3.6, .79); trilho.rotation.x = .053; mic.add(trilho);
  const botao = new T.Mesh(new T.ExtrudeGeometry(pil(.34, .5), { depth: .14, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 4, curveSegments: 20 }), anelM); botao.position.set(0, -3.92, .83); botao.rotation.x = .053; mic.add(botao);
  // nome impresso no corpo
  const nome = tela(1024, 220, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '800 190px Archivo, sans-serif'; try { x.fontStretch = 'expanded'; } catch {} x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd9bd'; x.fillText('fala', w / 2, h / 2 + 6); }); nome.colorSpace = T.SRGBColorSpace; nome.center.set(.5, .5); nome.rotation = PI / 2;
  const faixa = new T.Mesh(new T.CylinderGeometry(.752, .634, 3.1, 40, 1, true, -.36, .72), new T.MeshStandardMaterial({ map: nome, transparent: true, roughness: .6, depthWrite: false })); faixa.position.y = -6.85; mic.add(faixa);

  /* estado, que o Motion anima: posição da cabeça na tela (px), raio dela (px), giros e brilho */
  const e = { x: 0, y: 0, raio: 80, rx: 0, ry: 0, rz: 0, luz: 0, liga: 0, bate: 0, flutua: 1, sombra: .42 };
  let W = 1, H = 1, teto = 2;
  const mede = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; r.setPixelRatio(min(devicePixelRatio || 1, teto)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  function desenha(t = 0) {
    const u = 2 * cam.position.z * Math.tan(cam.fov * PI / 360) / H, k = e.raio * u / 1.55, b = sin(t * .0012) * e.flutua;
    mic.position.set((e.x - W / 2) * u + sin(e.rz) * .4 * k, (H / 2 - e.y) * u - cos(e.rz) * .4 * k + b * .06 * k, 0); mic.scale.setScalar(k * (1 + e.bate * .045)); mic.rotation.set(e.rx + sin(t * .0009) * .02 * e.flutua, e.ry + sin(t * .0007) * .09 * e.flutua, e.rz + b * .012 + e.bate * .02);
    espumaM.emissiveIntensity = e.luz * (1.1 + e.bate * 1.6); anelM.emissiveIntensity = e.luz * (.7 + e.bate); botao.position.y = -3.92 + e.liga * .64;
    parede.position.z = -2.4 * k; parede.material.opacity = e.sombra; sol.target.position.copy(mic.position); sol.position.set(mic.position.x - 9, mic.position.y + 13, 22); const q = k * 7; Object.assign(sol.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 2, far: 60 }); sol.shadow.camera.updateProjectionMatrix();
    r.render(cena, cam);
  }
  mede(); return { e, desenha, mede, qualidade: v => { teto = v; mede(); }, r, mic, cam, cena };
}
