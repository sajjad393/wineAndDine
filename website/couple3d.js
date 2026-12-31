/* Wine&Dine hero — South Asian couple catwalk, procedural Three.js animation */
const stage = document.getElementById('coupleStage');
const canvas = document.getElementById('couple3dCanvas');
const fallback = document.getElementById('coupleFallback');

function fail(){
  if(stage) stage.dataset.ready = 'fallback';
  if(canvas) canvas.style.display = 'none';
  if(fallback) fallback.hidden = false;
}

let THREE;
try { THREE = await import('three'); }
catch(e){ console.warn('Couple catwalk unavailable:', e); fail(); }

if(THREE && stage && canvas){
  try { init(); }
  catch(e){ console.error('Couple catwalk init failed:', e); fail(); }
}

function init(){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0d0e12, 8, 18);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 2.45, 7.8);
  camera.lookAt(0, 1.25, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c1c22, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(4, 7, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd6ff3f, 1.0); rim.position.set(-5, 4, -3); scene.add(rim);
  const warm = new THREE.DirectionalLight(0xff9a5c, 0.55); warm.position.set(-3, 2, 5); scene.add(warm);

  /* Runway and moving stripes create a continuous catwalk walk cycle. */
  const runway = new THREE.Mesh(
    new THREE.PlaneGeometry(4.7, 14),
    new THREE.MeshStandardMaterial({ color:0x17181d, roughness:0.48, metalness:0.16 })
  );
  runway.rotation.x = -Math.PI / 2;
  runway.position.set(0, -0.025, -3);
  scene.add(runway);

  const edgeMat = new THREE.MeshBasicMaterial({ color:0xd6ff3f, transparent:true, opacity:0.62 });
  [-2.28, 2.28].forEach(x=>{
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 14), edgeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(x, 0.008, -3);
    scene.add(edge);
  });

  const stripes = [];
  const stripeMat = new THREE.MeshBasicMaterial({ color:0x42444e, transparent:true, opacity:0.58 });
  for(let i=0; i<20; i++){
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 0.025), stripeMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, 0.012, -8 + i * 0.65);
    scene.add(stripe); stripes.push(stripe);
  }

  /* Runway lights and a dark backdrop keep the couple prominent. */
  const bulbMat = new THREE.MeshBasicMaterial({ color:0xffc06a });
  [-2.65, 2.65].forEach(x=>{
    for(let z=-6; z<3; z+=2){
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), bulbMat);
      bulb.position.set(x, 0.16, z); scene.add(bulb);
    }
  });
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    new THREE.MeshBasicMaterial({ color:0x101116 })
  );
  backdrop.position.set(0, 3, -8); scene.add(backdrop);

  /* Soft contact shadows. */
  const shadowCanvas = document.createElement('canvas'); shadowCanvas.width = shadowCanvas.height = 128;
  const sc = shadowCanvas.getContext('2d');
  const grad = sc.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0,0,0,.65)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  sc.fillStyle = grad; sc.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowGeo = new THREE.PlaneGeometry(0.85, 1.15);

  function mat(color, roughness=0.85){
    return new THREE.MeshStandardMaterial({ color, roughness, metalness:0, flatShading:true });
  }

  /* A small shared chest print keeps both characters on-brand. */
  const brandCanvas = document.createElement('canvas'); brandCanvas.width = 512; brandCanvas.height = 180;
  const bc = brandCanvas.getContext('2d');
  bc.clearRect(0, 0, 512, 180); bc.textAlign = 'center';
  bc.fillStyle = '#d6ff3f'; bc.font = '900 76px Arial'; bc.fillText('WINE&DINE', 256, 92);
  bc.fillStyle = '#f2efe6'; bc.font = '700 30px Arial';
  bc.fillText('CUSTOM PRINTED HOODIES', 256, 140);
  const brandTex = new THREE.CanvasTexture(brandCanvas); brandTex.colorSpace = THREE.SRGBColorSpace;

  function makePerson(cfg){
    const { hoodie, pants, skin, hair, female, beard } = cfg;
    const outer = new THREE.Group();
    const body = new THREE.Group(); outer.add(body);
    const mHood = mat(hoodie), mPants = mat(pants), mSkin = mat(skin, 0.65), mHair = mat(hair, 0.95);
    const mDark = mat(new THREE.Color(hoodie).offsetHSL(0, 0, -0.07));
    const parts = { legL:null, legR:null, armL:null, armR:null };

    [-1, 1].forEach(side=>{
      const leg = new THREE.Group(); leg.position.set(side * 0.11, 0.98, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.72, 6, 12), mPants);
      limb.position.y = -0.46; leg.add(limb);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.24), mat(0xd8d8d8, 0.6));
      shoe.position.set(0, -0.94, 0.055); leg.add(shoe);
      body.add(leg); parts[side < 0 ? 'legL' : 'legR'] = leg;
    });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 0.55, 8, 18), mHood);
    torso.scale.set(female ? 1.12 : 1.25, 1, 0.72); torso.position.y = 1.42; body.add(torso);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.325, 0.20, 18), mDark);
    hem.scale.set(female ? 1.12 : 1.25, 1, 0.72); hem.position.y = 1.06; body.add(hem);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.06), mDark);
    pocket.position.set(0, 1.12, 0.20); body.add(pocket);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14), mHood);
    hood.scale.set(1.25, 0.8, 0.55); hood.position.set(0, 1.82, -0.22); body.add(hood);

    [-1, 1].forEach(side=>{
      const arm = new THREE.Group(); arm.position.set(side * 0.39, 1.74, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.58, 6, 12), mHood);
      limb.position.y = -0.37; arm.add(limb);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mSkin);
      hand.position.y = -0.74; arm.add(hand);
      body.add(arm); parts[side < 0 ? 'armL' : 'armR'] = arm;
    });

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.14, 12), mSkin);
    neck.position.y = 1.94; body.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 18), mSkin);
    head.scale.set(0.92, 1.08, 0.98); head.position.y = 2.13; body.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.212, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mHair);
    hairCap.scale.set(0.96, 1.05, 1.02); hairCap.position.y = 2.14; hairCap.rotation.x = -0.48; body.add(hairCap);

    if(female){
      const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.50, 6, 12), mHair);
      backHair.position.set(0, 1.80, -0.17); backHair.scale.set(1.25, 1, 0.6); body.add(backHair);
      [-1, 1].forEach(side=>{
        const sideHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.48, 5, 10), mHair);
        sideHair.position.set(side * 0.17, 1.72, 0.10); body.add(sideHair);
      });
    }else if(beard){
      const beardMesh = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 14), mHair);
      beardMesh.scale.set(0.88, 0.62, 0.95); beardMesh.position.set(0, 1.985, 0.035); body.add(beardMesh);
    }

    if(female){
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.43, 0.52, 20, 1, true), mHood);
      skirt.position.y = 0.82; body.add(skirt);
    }

    const eyeMat = mat(0x120d0a, 0.35);
    [-1, 1].forEach(side=>{
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), eyeMat);
      eye.position.set(side * 0.072, 2.145, 0.182); body.add(eye);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.02), mHair);
      brow.position.set(side * 0.072, 2.185, 0.188); brow.rotation.z = -side * 0.12; body.add(brow);
    });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.07, 10), mSkin);
    nose.rotation.x = Math.PI / 2 - 0.35; nose.position.set(0, 2.09, 0.20); body.add(nose);

    const print = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.17),
      new THREE.MeshBasicMaterial({ map:brandTex, transparent:true, depthWrite:false })
    );
    print.position.set(0, 1.48, 0.225); body.add(print);

    const blob = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map:shadowTex, transparent:true, depthWrite:false, opacity:0.85 }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.015; outer.add(blob);
    return { outer, body, parts };
  }

  const man = makePerson({ hoodie:0x191919, pants:0x17171c, skin:0xa0663a, hair:0x14100d, female:false, beard:true });
  const woman = makePerson({ hoodie:0x7a1f24, pants:0x23252d, skin:0xc68642, hair:0x17130f, female:true, beard:false });
  const couple = [
    { ...man, x:-0.54, z:0.42, scale:1.12, phase:0 },
    { ...woman, x:0.54, z:0.30, scale:1.06, phase:0.22 }
  ];
  stage.dataset.characters = '2';
  stage.dataset.animation = 'catwalk';
  couple.forEach(person=>{
    person.outer.position.set(person.x, 0, person.z);
    person.outer.scale.setScalar(person.scale);
    person.outer.rotation.y = person.x < 0 ? -0.06 : 0.06;
    scene.add(person.outer);
  });

  function resize(){
    const w = stage.clientWidth, h = stage.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  let inView = true;
  new IntersectionObserver(entries=>{ inView = entries[0].isIntersecting; }, { threshold:0.02 }).observe(stage);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();

  function pose(t){
    couple.forEach((person, i)=>{
      const phase = t * 5.4 + person.phase;
      const swing = Math.sin(phase) * 0.65;
      person.parts.legL.rotation.x = swing;
      person.parts.legR.rotation.x = -swing;
      person.parts.armL.rotation.x = -swing * 0.80;
      person.parts.armR.rotation.x = swing * 0.80;
      person.body.position.y = Math.abs(Math.cos(phase)) * 0.065;
      person.body.rotation.z = Math.sin(phase) * 0.035;
      person.body.rotation.y = Math.sin(t * 1.1 + i) * 0.055;
    });
  }

  function render(){
    renderer.render(scene, camera);
    stage.dataset.ready = 'true';
  }

  if(reduced){
    pose(0); render();
    return;
  }

  pose(0); render();
  (function animate(){
    requestAnimationFrame(animate);
    if(!inView || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    pose(t);
    stripes.forEach(stripe=>{
      stripe.position.z += dt * 1.5;
      if(stripe.position.z > 4) stripe.position.z -= 13;
    });
    renderer.render(scene, camera);
  })();
}
