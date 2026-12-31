/* Wine&Dine 3D — procedural hoodie viewer (Three.js) */
const wrap = document.getElementById('stage3d');
const loader = document.getElementById('d3dLoader');
const fallback = document.getElementById('d3dFallback');

function fail(){ if(loader) loader.classList.add('hide'); if(fallback) fallback.style.display='flex'; }

let THREE;
try { THREE = await import('three'); }
catch(e){ fail(); throw e; }

try { init(); } catch(err){ console.error(err); fail(); }

function init(){
  /* ---------- renderer / scene / camera ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  wrap.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  let camDist = 9.1, baseDist = 9.1, zoomed = false;
  camera.position.set(0, 0.7, camDist);

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x232323, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(4, 6, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left=-4; key.shadow.camera.right=4; key.shadow.camera.top=4; key.shadow.camera.bottom=-4;
  key.shadow.bias = -0.0004; key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd6ff3f, 1.5); rim.position.set(-5, 3, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xff8a4d, 0.7); fill.position.set(-4, 1, 4); scene.add(fill);
  const back = new THREE.DirectionalLight(0xffffff, 1.1); back.position.set(0, 4, -6); scene.add(back);

  /* ---------- fabric bump texture ---------- */
  function fabricTex(){
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#808080'; x.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++){
      const g = 105 + Math.random()*70 | 0;
      x.fillStyle = `rgb(${g},${g},${g})`;
      x.fillRect(Math.random()*256, Math.random()*256, 2, 1);
    }
    x.strokeStyle = 'rgba(255,255,255,.14)';
    for(let i=0;i<256;i+=4){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,256); x.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7,7);
    return t;
  }
  const bump = fabricTex();

  const fabric = new THREE.MeshPhysicalMaterial({
    color:0x191919, roughness:0.92, metalness:0.0,
    sheen:0.55, sheenRoughness:0.8, sheenColor:new THREE.Color(0xffffff),
    bumpMap:bump, bumpScale:0.6
  });
  const rib = fabric.clone();
  rib.sheen = 0.2; rib.bumpScale = 1.1;
  const pocketMat = fabric.clone(); pocketMat.sheen = 0.3;
  const seamMat = new THREE.MeshStandardMaterial({ color:0x0a0a0a, roughness:0.9 });
  const darkMat = new THREE.MeshStandardMaterial({ color:0x0b0b0b, roughness:1 });
  const stringMat = new THREE.MeshStandardMaterial({ color:0xe9e9e9, roughness:0.7 });
  const metalMat = new THREE.MeshStandardMaterial({ color:0x9a9a9a, roughness:0.35, metalness:0.85 });

  const hoodie = new THREE.Group();
  function add(mesh, parent=hoodie){ mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; }

  /* ---------- torso (lathe) ---------- */
  const profile = [
    [0.02,-1.62],[0.80,-1.62],[0.97,-1.56],[1.03,-1.40],[1.05,-1.00],[1.02,-0.30],
    [0.98,0.45],[1.00,0.95],[0.96,1.20],[0.82,1.40],[0.60,1.55],[0.44,1.63],[0.40,1.68]
  ].map(p=>new THREE.Vector2(p[0],p[1]));
  const torso = add(new THREE.Mesh(new THREE.LatheGeometry(profile, 72), fabric));
  torso.scale.set(1.12, 1, 0.62);

  /* hem band */
  const hem = add(new THREE.Mesh(new THREE.CylinderGeometry(1.045, 1.045, 0.34, 72), rib));
  hem.scale.set(1.12, 1, 0.62); hem.position.y = -1.45;

  /* neck rib + dark opening */
  const neckRib = add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 16, 48), rib));
  neckRib.rotation.x = Math.PI/2; neckRib.scale.set(1.12, 0.62, 1); neckRib.position.y = 1.66;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.41, 40), darkMat);
  hole.rotation.x = -Math.PI/2; hole.scale.set(1.12, 0.62, 1); hole.position.y = 1.62; hoodie.add(hole);

  /* hood: roll around neck + folded hood on the back */
  const hoodRoll = add(new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.135, 20, 48), fabric));
  hoodRoll.rotation.x = Math.PI/2 - 0.35; hoodRoll.scale.set(1.12, 0.68, 1); hoodRoll.position.set(0, 1.47, -0.16);

  /* ---------- sleeves ---------- */
  const ANG = 0.32; /* from vertical */
  function sleeve(side){ /* side: -1 left, +1 right */
    const g = new THREE.Group();
    const shoulder = new THREE.Vector3(side*0.94, 1.22, 0);
    const dir = new THREE.Vector3(side*Math.sin(ANG), -Math.cos(ANG), 0);
    const len = 2.35;

    const tube = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.335, 1.85, 12, 40), fabric), g);
    tube.scale.set(1.06, 1, 0.74);
    const mid = shoulder.clone().addScaledVector(dir, 1.03);
    tube.position.copy(mid);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.clone().negate());

    const cuffPos = shoulder.clone().addScaledVector(dir, len - 0.14);
    const cuff = add(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.36, 40), rib), g);
    cuff.position.copy(cuffPos);
    cuff.quaternion.copy(tube.quaternion);

    const opening = new THREE.Mesh(new THREE.CircleGeometry(0.235, 32), darkMat);
    const endPos = shoulder.clone().addScaledVector(dir, len + 0.045);
    opening.position.copy(endPos);
    opening.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), dir);
    g.add(opening);

    hoodie.add(g);
  }
  sleeve(-1); sleeve(1);

  /* ---------- kangaroo pocket ---------- */
  const pShape = new THREE.Shape();
  pShape.moveTo(-0.72,-0.42); pShape.lineTo(0.72,-0.42); pShape.lineTo(0.55,0.44); pShape.lineTo(-0.55,0.44); pShape.closePath();
  const pGeo = new THREE.ExtrudeGeometry(pShape, { depth:0.10, bevelEnabled:true, bevelThickness:0.05, bevelSize:0.05, bevelSegments:3 });
  { const pp = pGeo.attributes.position;
    for(let i=0;i<pp.count;i++){ const x = pp.getX(i); pp.setZ(i, pp.getZ(i) - 0.16*Math.pow(x/0.72, 2)); }
    pGeo.computeVertexNormals(); }
  const pocket = add(new THREE.Mesh(pGeo, pocketMat));
  pocket.position.set(0, -0.92, 0.56);
  /* stitched pocket seam */
  const seamPts = [];
  const corners = [[-0.55,0.44],[0.55,0.44],[0.72,-0.42],[-0.72,-0.42]];
  for(let e=0;e<4;e++){ const [x1,y1]=corners[e], [x2,y2]=corners[(e+1)%4];
    for(let s=0;s<5;s++){ const t=s/5, x=x1+(x2-x1)*t, y=y1+(y2-y1)*t;
      seamPts.push(new THREE.Vector3(x, -0.92+y, 0.725 - 0.16*Math.pow(x/0.72,2))); } }
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPts, true), 140, 0.010, 8), seamMat);
  hoodie.add(seam);

  /* ---------- drawstrings ---------- */
  [-1,1].forEach(side=>{
    const pts = [
      new THREE.Vector3(side*0.15, 1.54, 0.40),
      new THREE.Vector3(side*0.20, 1.28, 0.56),
      new THREE.Vector3(side*0.17, 1.02, 0.63),
      new THREE.Vector3(side*0.21, 0.80, 0.64)
    ];
    const tube = add(new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 10), stringMat));
    const aglet = add(new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.17, 12), metalMat));
    aglet.position.set(side*0.21, 0.72, 0.64); aglet.rotation.z = side*0.12;
    const eyelet = add(new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.02, 10, 20), metalMat));
    eyelet.position.set(side*0.15, 1.54, 0.42);
  });

  /* ---------- pedestal + floor shadow ---------- */
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.3, 0.14, 72),
    new THREE.MeshStandardMaterial({ color:0x1a1a1e, roughness:0.55, metalness:0.25 }));
  pedestal.position.y = -1.82; pedestal.receiveShadow = true; scene.add(pedestal);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30,30), new THREE.ShadowMaterial({ opacity:0.32 }));
  floor.rotation.x = -Math.PI/2; floor.position.y = -2.03; floor.receiveShadow = true; scene.add(floor);
  hoodie.position.y = 0.18;
  scene.add(hoodie);

  /* ---------- artwork canvas texture ---------- */
  const art = document.createElement('canvas'); art.width = 1024; art.height = 640;
  const actx = art.getContext('2d');
  const artTex = new THREE.CanvasTexture(art);
  artTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  artTex.colorSpace = THREE.SRGBColorSpace;

  const state = { text:'YOUR TEXT', color:document.getElementById('textColor3d')?.value || '#d6ff3f', font:'bold', img:null, print:'DTF Print' };
  const FONTMAP = {
    bold:    s=>`900 ${s}px "Arial Black", Arial, sans-serif`,
    serif:   s=>`italic 700 ${s}px Georgia, serif`,
    mono:    s=>`700 ${s}px "Courier New", monospace`,
    minimal: s=>`400 ${s}px Arial, sans-serif`,
    college: s=>`400 ${s}px Impact, Arial, sans-serif`
  };
  function drawArt(){
    actx.clearRect(0,0,1024,640);
    actx.textAlign = 'center'; actx.textBaseline = 'middle';
    if(state.img){
      const iw = state.img.width, ih = state.img.height, sc = Math.min(780/iw, 460/ih);
      actx.drawImage(state.img, 512-iw*sc/2, 320-ih*sc/2, iw*sc, ih*sc);
    } else if(state.text){
      let size = 160;
      actx.font = FONTMAP[state.font](size);
      while(actx.measureText(state.text).width > 900 && size > 30){ size -= 8; actx.font = FONTMAP[state.font](size); }
      if(state.print === 'Embroidery'){
        actx.strokeStyle = 'rgba(255,255,255,.35)'; actx.lineWidth = 5;
        actx.strokeText(state.text, 512, 326);
        actx.strokeStyle = 'rgba(0,0,0,.45)'; actx.lineWidth = 3;
        actx.strokeText(state.text, 512, 318);
      }
      actx.fillStyle = state.color;
      actx.fillText(state.text, 512, 322);
    }
    artTex.needsUpdate = true;
    wrap.dataset.textColor = state.color;
  }

  function printPlane(w, h, bend){
    const geo = new THREE.PlaneGeometry(w, h, 32, 4);
    const pos = geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x = pos.getX(i);
      pos.setZ(i, -bend * Math.pow(x/(w/2), 2));
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map:artTex, transparent:true, roughness:0.8, metalness:0,
      emissive:0xffffff, emissiveMap:artTex, emissiveIntensity:0.18,
      polygonOffset:true, polygonOffsetFactor:-2, alphaTest:0.02
    });
    return new THREE.Mesh(geo, mat);
  }
  const frontPrint = printPlane(1.65, 1.02, 0.24);
  frontPrint.position.set(0, 0.48, 0.655);
  hoodie.add(frontPrint);
  const backPrint = printPlane(1.65, 1.02, 0.24);
  backPrint.position.set(0, 0.38, -0.655); backPrint.rotation.y = Math.PI;
  backPrint.visible = false;
  hoodie.add(backPrint);

  function setPlacement(p, spinTo){
    if(p === 'back'){
      backPrint.visible = true; frontPrint.visible = false;
      if(spinTo) targetY = nearestAngle(Math.PI);
    } else if(p === 'chest'){
      backPrint.visible = false; frontPrint.visible = true;
      frontPrint.scale.setScalar(0.48);
      frontPrint.position.set(0.54, 0.98, 0.57);
      frontPrint.rotation.y = 0.48;
      if(spinTo) targetY = nearestAngle(0);
    } else {
      backPrint.visible = false; frontPrint.visible = true;
      frontPrint.scale.setScalar(1);
      frontPrint.position.set(0, 0.48, 0.655);
      frontPrint.rotation.y = 0;
      if(spinTo) targetY = nearestAngle(0);
    }
    document.querySelectorAll('.pill3d').forEach(b=>b.classList.toggle('active', b.dataset.place===p));
  }

  /* ---------- rotation / interaction ---------- */
  let targetY = -0.38, targetX = 0.04, curY = -0.38, curX = 0.04;
  let autoSpin = true, dragging = false, px = 0, py = 0, visible = true;
  function nearestAngle(a){
    let base = Math.round((targetY - a) / (Math.PI*2)) * Math.PI*2 + a;
    return base;
  }
  window.goView = function(v){
    if(v==='front') targetY = nearestAngle(0);
    else if(v==='side') targetY = nearestAngle(Math.PI/2);
    else if(v==='back') targetY = nearestAngle(Math.PI);
    targetX = 0.04;
  };
  wrap.addEventListener('pointerdown', e=>{
    if(e.target.closest('.bar3d,.hud-btn,.sw3,.pill3d,.upl3d')) return;
    dragging = true; px = e.clientX; py = e.clientY;
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', e=>{
    if(!dragging) return;
    targetY += (e.clientX - px) * 0.011;
    targetX = THREE.MathUtils.clamp(targetX + (e.clientY - py) * 0.006, -0.38, 0.5);
    px = e.clientX; py = e.clientY;
  });
  ['pointerup','pointercancel'].forEach(ev=>wrap.addEventListener(ev, ()=>dragging=false));
  wrap.addEventListener('wheel', e=>{
    /* plain wheel = normal page scroll (never trap the user); Ctrl/Cmd+wheel = zoom the hoodie */
    if(!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoomed = true; camDist = THREE.MathUtils.clamp(camDist + e.deltaY*0.01, 5.2, 20);
  }, { passive:false });
  /* pinch zoom */
  let pinchD = 0;
  wrap.addEventListener('touchmove', e=>{
    if(e.touches.length === 2){
      const d = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
      if(pinchD){ zoomed = true; camDist = THREE.MathUtils.clamp(camDist - (d-pinchD)*0.02, 5.2, 20); }
      pinchD = d;
    }
  }, { passive:true });
  wrap.addEventListener('touchend', ()=>pinchD = 0);

  const rotBtn = document.getElementById('rotToggle');
  rotBtn.onclick = ()=>{ autoSpin = !autoSpin; rotBtn.classList.toggle('on', autoSpin); };
  const zIn = document.getElementById('zoomIn'), zOut = document.getElementById('zoomOut');
  if(zIn) zIn.onclick = ()=>{ zoomed = true; camDist = THREE.MathUtils.clamp(camDist - 0.9, 5.2, 20); };
  if(zOut) zOut.onclick = ()=>{ zoomed = true; camDist = THREE.MathUtils.clamp(camDist + 0.9, 5.2, 20); };
  document.getElementById('resetView').onclick = ()=>{
    targetY = nearestAngle(-0.38); targetX = 0.04; zoomed = false; camDist = baseDist;
  };

  /* ---------- colour ---------- */
  function setColor(hex){
    const c = new THREE.Color(hex);
    fabric.color.copy(c);
    rib.color.copy(c.clone().offsetHSL(0, 0, -0.06));
    pocketMat.color.copy(c.clone().offsetHSL(0, 0, -0.04));
    seamMat.color.copy(c.clone().offsetHSL(0, 0, -0.10));
    fabric.sheenColor.copy(c.clone().offsetHSL(0,0,0.35));
  }
  document.querySelectorAll('.sw3').forEach(s=>s.addEventListener('click', ()=>{
    document.querySelectorAll('.sw3').forEach(x=>x.classList.toggle('active', x===s));
    setColor(s.dataset.color);
    const main = document.querySelector(`.swatch[data-color="${s.dataset.color}"]`);
    if(main) main.click();
  }));
  document.querySelectorAll('.swatch').forEach(s=>s.addEventListener('click', ()=>{
    setColor(s.dataset.color);
    document.querySelectorAll('.sw3').forEach(x=>x.classList.toggle('active', x.dataset.color===s.dataset.color));
  }));

  /* ---------- text / font / colour sync ---------- */
  function syncText(v){
    state.text = (v||'').trim().toUpperCase();
    drawArt();
  }
  const mainText = document.getElementById('textInput');
  const text3d = document.getElementById('text3d');
  mainText.addEventListener('input', e=>{ if(text3d.value !== e.target.value) text3d.value = e.target.value; syncText(e.target.value); });
  text3d.addEventListener('input', e=>{
    mainText.value = e.target.value;
    mainText.dispatchEvent(new Event('input', { bubbles:true }));
  });
  window.addEventListener('wd:text-color', e=>{
    if(!e.detail?.color) return;
    state.color = e.detail.color;
    drawArt();
  });
  document.querySelectorAll('#fontPills .pill').forEach(b=>b.addEventListener('click', ()=>{
    const f = b.dataset.font || '';
    stateO.font = f.includes('Georgia') ? 'serif' : f.includes('Courier') ? 'mono' : f.includes('Impact') ? 'college' : (b.dataset.weight==='400' && f.includes('Arial') && !f.includes('Black')) ? 'minimal' : 'bold';
    drawArt();
  }));
  const stateO = state;
  document.querySelectorAll('#printPills .pill').forEach(b=>b.addEventListener('click', ()=>{ state.print = b.dataset.label; drawArt(); }));
  document.querySelectorAll('#placePills .pill').forEach(b=>b.addEventListener('click', ()=>{
    setPlacement(b.dataset.place, false);
  }));
  document.querySelectorAll('.pill3d').forEach(b=>b.addEventListener('click', ()=>{
    setPlacement(b.dataset.place, true);
    document.querySelectorAll('#placePills .pill').forEach(x=>x.classList.toggle('active', x.dataset.place===b.dataset.place));
  }));

  /* ---------- upload artwork ---------- */
  function loadArt(file){
    if(!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = ()=>{ state.img = img; drawArt(); };
    img.src = url;
    /* mirror into 2D studio */
    const r = new FileReader();
    r.onload = ev=>document.querySelectorAll('.pimg').forEach(i=>{ i.setAttribute('href', ev.target.result); i.style.display='block'; });
    r.readAsDataURL(file);
  }
  document.getElementById('file3d').addEventListener('change', e=>loadArt(e.target.files[0]));
  document.getElementById('fileInput').addEventListener('change', e=>{
    const f = e.target.files[0]; if(!f) return;
    const img = new Image();
    img.onload = ()=>{ state.img = img; drawArt(); };
    img.src = URL.createObjectURL(f);
  });

  /* ---------- resize ---------- */
  function resize(){
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    /* responsive fit: pull camera back on portrait/mobile so the hoodie never crops */
    baseDist = camera.aspect >= 1.15 ? 9.1 : Math.min(20, Math.max(9.1, 9.0 / camera.aspect));
    if(!zoomed) camDist = baseDist;
  }
  new ResizeObserver(resize).observe(wrap);
  resize();

  new IntersectionObserver(en=>{ visible = en[0].isIntersecting; }, { threshold:0.05 }).observe(wrap);

  /* ---------- initial state from page ---------- */
  setColor('#191919');
  syncText(mainText.value || 'YOUR TEXT');
  drawArt();

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  let firstFrame = true;
  (function animate(){
    requestAnimationFrame(animate);
    if(!visible) return;
    const t = clock.getElapsedTime();
    if(autoSpin && !dragging) targetY += 0.0038;
    curY += (targetY - curY) * 0.09;
    curX += (targetX - curX) * 0.09;
    hoodie.rotation.y = curY;
    hoodie.rotation.x = curX;
    hoodie.position.y = 0.18 + Math.sin(t*1.1) * 0.025;
    camera.position.set(0, 0.7, camDist);
    camera.lookAt(0, camera.aspect < 1 ? -0.60 : -0.08, 0);
    renderer.render(scene, camera);
    if(firstFrame){ firstFrame = false; loader.classList.add('hide'); }
  })();

  /* safety: if first frame never happens, show fallback */
  setTimeout(()=>{ if(firstFrame) fail(); }, 6000);
}
