/* Wine&Dine hero background — low-poly 3D pedestrians in hoodies, walking loop */
let THREE;
try { THREE = await import('three'); } catch(e){ console.warn('Hero 3D unavailable:', e); }
if (THREE) { try { init(); } catch(err){ console.warn('Hero 3D init failed:', err); } }

function init(){
  const canvas = document.getElementById('hero3dCanvas');
  const hero = document.querySelector('.hero');
  if(!canvas || !hero) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0c0d0a, 12, 24);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0.3, 1.3, 8.1);
  camera.lookAt(0.1, 1.95, -0.4);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1c1c1c, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(4,7,6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xd6ff3f, 0.9); rim.position.set(-6,3,-3); scene.add(rim);
  const warm = new THREE.DirectionalLight(0xff9a5c, 0.45); warm.position.set(-3,2,5); scene.add(warm);

  /* soft blob shadow texture */
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sx = sc.getContext('2d');
  const grad = sx.createRadialGradient(64,64,4,64,64,62);
  grad.addColorStop(0,'rgba(0,0,0,.6)'); grad.addColorStop(1,'rgba(0,0,0,0)');
  sx.fillStyle = grad; sx.fillRect(0,0,128,128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadowGeo = new THREE.PlaneGeometry(0.62, 1.05);

  function mat(color, opacity, rough=0.85){
    return new THREE.MeshStandardMaterial({ color, roughness:rough, metalness:0, transparent:true, opacity, flatShading:true });
  }

  const SKINS = [0xc68642, 0x8d5524, 0xe0ac69, 0xf1c27d, 0xa0663a];
  const HAIRS = [0x17130f, 0x241a12, 0x0d0d0d, 0x2e2015];

  function makePerson(cfg){
    const { hoodie, pants, skin, hair, female, opacity } = cfg;
    const outer = new THREE.Group();          /* position / direction / scale */
    const body = new THREE.Group();           /* bobbing part */
    outer.add(body);

    const mHood = mat(hoodie, opacity), mPants = mat(pants, opacity),
          mSkin = mat(skin, opacity, 0.65), mHair = mat(hair, opacity, 0.95),
          mDark = mat(new THREE.Color(hoodie).offsetHSL(0,0,-0.07), opacity);
    const parts = { legL:null, legR:null, armL:null, armR:null };

    /* legs (pivot at hip) */
    [-1,1].forEach(side=>{
      const leg = new THREE.Group(); leg.position.set(side*0.11, 0.98, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.72, 6, 12), mPants);
      limb.position.y = -0.46; leg.add(limb);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.22), mat(0xa9a9a9, opacity, 0.6));
      shoe.position.set(0, -0.94, 0.05); leg.add(shoe);
      body.add(leg); parts[side<0?'legL':'legR'] = leg;
    });

    /* torso: hoodie */
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.30, 0.55, 8, 18), mHood);
    torso.scale.set(1.28, 1, 0.72); torso.position.y = 1.42; body.add(torso);
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.325, 0.20, 18), mDark);
    hem.scale.set(1.28, 1, 0.72); hem.position.y = 1.06; body.add(hem);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.06), mDark);
    pocket.position.set(0, 1.12, 0.20); body.add(pocket);
    const hoodLump = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14), mHood);
    hoodLump.scale.set(1.25, 0.8, 0.55); hoodLump.position.set(0, 1.82, -0.22); body.add(hoodLump);

    /* arms (pivot at shoulder) */
    [-1,1].forEach(side=>{
      const arm = new THREE.Group(); arm.position.set(side*0.39, 1.74, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.58, 6, 12), mHood);
      limb.position.y = -0.37; arm.add(limb);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mSkin);
      hand.position.y = -0.74; arm.add(hand);
      body.add(arm); parts[side<0?'armL':'armR'] = arm;
    });

    /* neck + head + hair */
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.14, 12), mSkin);
    neck.position.y = 1.94; body.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 18), mSkin);
    head.scale.set(0.92, 1.08, 0.98); head.position.y = 2.13; body.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.212, 24, 16, 0, Math.PI*2, 0, Math.PI*0.55), mHair);
    hairCap.scale.set(0.96, 1.05, 1.02); hairCap.position.y = 2.14; hairCap.rotation.x = -0.48; body.add(hairCap);
    if(female){
      const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.5, 6, 12), mHair);
      back.position.set(0, 1.80, -0.17); back.scale.set(1.25, 1, 0.6); body.add(back);
    }

    /* ground shadow blob */
    const blob = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map:shadowTex, transparent:true, depthWrite:false, opacity:0.85 }));
    blob.rotation.x = -Math.PI/2; blob.position.y = 0.015; outer.add(blob);

    return { outer, body, parts };
  }

  const LANES = [
    { hoodie:0x232326, pants:0x17171c, dir: 1, z:-2.6, s:0.62, speed:1.15, off:2.0,  female:false },
    { hoodie:0x7a1f24, pants:0x23252d, dir:-1, z:-3.4, s:0.55, speed:1.00, off:9.0,  female:true  },
    { hoodie:0x3f4a2d, pants:0x2b2b30, dir: 1, z:-2.9, s:0.72, speed:1.30, off:12.5, female:false },
    { hoodie:0x1d2f57, pants:0x2c3a55, dir:-1, z:-3.0, s:0.66, speed:1.10, off:5.0,  female:true  },
    { hoodie:0xd8cdb4, pants:0x3a3a40, dir: 1, z:-4.2, s:0.50, speed:0.90, off:15.0, female:false },
    { hoodie:0x5b5b66, pants:0x17171c, dir:-1, z:-2.7, s:0.76, speed:1.35, off:7.5,  female:false },
    { hoodie:0xa86a92, pants:0x23252d, dir: 1, z:-3.0, s:0.58, speed:1.05, off:17.5, female:true  },
    /* friends walking together — same pace/offset, staggered */
    { hoodie:0x191919, pants:0x23252d, dir: 1, z:-2.85, s:0.78, speed:1.15, off:4.2, female:false, dx: 0 },
    { hoodie:0x7a1f24, pants:0x17171c, dir: 1, z:-3.35, s:0.72, speed:1.15, off:4.2, female:true,  dx:-0.62 },
    { hoodie:0x3f4a2d, pants:0x2c3a55, dir: 1, z:-2.55, s:0.83, speed:1.15, off:4.2, female:false, dx: 0.55 }
  ];
  const people = LANES.map((L,i)=>{
    const skin = SKINS[i % SKINS.length], hair = HAIRS[i % HAIRS.length];
    const opacity = L.z < -3.2 ? 0.52 : (L.z < -2.7 ? 0.68 : 0.85);
    const p = makePerson({ hoodie:L.hoodie, pants:L.pants, skin, hair, female:L.female, opacity });
    p.outer.scale.setScalar(L.s * 1.38);
    p.outer.position.set(0, 0, L.z);
    p.outer.rotation.y = L.dir > 0 ? Math.PI/2 : -Math.PI/2;
    scene.add(p.outer);
    return { ...p, ...L, phase: i * 1.7, freq: 5.2 * L.speed + 1.2 };
  });


  /* ---------- AD SET: Islamabad night street (wet road, lit buildings) ---------- */
  const wetGround = new THREE.Mesh(new THREE.PlaneGeometry(44, 20),
    new THREE.MeshStandardMaterial({ color:0x101216, roughness:0.38, metalness:0.25 }));
  wetGround.rotation.x = -Math.PI/2; wetGround.position.set(0, -0.012, -2); scene.add(wetGround);
  /* wet reflection streaks */
  const streakMat = new THREE.MeshBasicMaterial({ color:0xffc98a, transparent:true, opacity:0.10, blending:THREE.AdditiveBlending, depthWrite:false });
  const streakMat2 = new THREE.MeshBasicMaterial({ color:0x9fd8ff, transparent:true, opacity:0.07, blending:THREE.AdditiveBlending, depthWrite:false });
  [[-4.2,1.6,0.5,3.2,streakMat],[4.6,1.3,0.45,2.8,streakMat],[-1.5,1.1,0.4,2.4,streakMat2],[2.2,1.0,0.35,2.2,streakMat2]].forEach(([x,w,dp,l,m])=>{
    const st = new THREE.Mesh(new THREE.PlaneGeometry(dp, l), m);
    st.rotation.x = -Math.PI/2; st.position.set(x, 0.006, -2.2); st.renderOrder = 2; scene.add(st);
  });
  /* building facades with lit windows */
  const bc = document.createElement('canvas'); bc.width = bc.height = 256;
  const bx = bc.getContext('2d'); bx.fillStyle = '#14161c'; bx.fillRect(0,0,256,256);
  for(let wy=12; wy<240; wy+=22) for(let wx=10; wx<240; wx+=26){
    const lit = Math.random();
    bx.fillStyle = lit < 0.42 ? 'rgba(255,214,150,.95)' : (lit < 0.55 ? 'rgba(170,220,255,.9)' : 'rgba(38,42,52,1)');
    bx.fillRect(wx, wy, 15, 12);
  }
  const bTex = new THREE.CanvasTexture(bc); bTex.colorSpace = THREE.SRGBColorSpace;
  const bMat = new THREE.MeshStandardMaterial({ map:bTex, emissive:0xffffff, emissiveMap:bTex, emissiveIntensity:0.12, roughness:0.9 });
  const bMat2 = new THREE.MeshStandardMaterial({ color:0x0d0f14, roughness:0.95 });
  [[-8.6,4.6,2.2],[-5.9,6.2,2.4],[-3.2,5.2,2.0],[-0.6,7.0,2.6],[2.2,5.4,2.2],[5.0,6.6,2.5],[7.8,5.0,2.1],[10.2,6.0,2.4]].forEach(([x,h,w],i)=>{
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.2), i%3===2 ? bMat2 : bMat);
    b.position.set(x, h/2, -8.6 - (i%2)*0.7); scene.add(b);
  });
  /* streetlights with warm glow */
  const lampMat = new THREE.MeshStandardMaterial({ color:0x201a10, emissive:0xffc06a, emissiveIntensity:2.2 });
  const poleMat = new THREE.MeshStandardMaterial({ color:0x1a1c20, roughness:0.6, metalness:0.6 });
  [[-4.6,-3.4],[4.9,-3.8]].forEach(([x,z])=>{
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.07,3.6,10), poleMat);
    pole.position.set(x,1.8,z); scene.add(pole);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(1.1,0.07,0.07), poleMat);
    armL.position.set(x + (x<0?0.5:-0.5), 3.55, z); scene.add(armL);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13,14,10), lampMat);
    lamp.position.set(x + (x<0?0.95:-0.95), 3.5, z); scene.add(lamp);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.32,14,10),
      new THREE.MeshBasicMaterial({ color:0xffbe6e, transparent:true, opacity:0.09, blending:THREE.AdditiveBlending, depthWrite:false }));
    glow.position.copy(lamp.position); glow.renderOrder = 4; scene.add(glow);
  });

  /* ---------- HERO ARRIVAL: car + boy in white printed hoodie ---------- */
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const seg = (t,a,b)=>{ const x=clamp01((t-a)/(b-a)); return x*x*(3-2*x); };
  const lerp = (a,b,k)=>a+(b-a)*k;
  const easeOut = x => 1-Math.pow(1-x,3);

  const paintMat = new THREE.MeshStandardMaterial({ color:0x7a1220, roughness:0.3, metalness:0.55 });
  const PAINT_RED = new THREE.Color(0x7a1220), PAINT_WHITE = new THREE.Color(0xd7dae0), PAINT_BLACK = new THREE.Color(0x17181d);
  const tmpPaint = new THREE.Color();
  const darkTrim = new THREE.MeshStandardMaterial({ color:0x0b0c0f, roughness:0.6, metalness:0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color:0x9fc4d8, roughness:0.12, metalness:0.15, transparent:true, opacity:0.34, depthWrite:false, side:THREE.DoubleSide });
  glassMat.userData.noShadow = true;
  const chromeMat = new THREE.MeshStandardMaterial({ color:0xc9ced8, roughness:0.25, metalness:0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color:0x0a0a0a, roughness:0.95 });
  const hubMat = new THREE.MeshStandardMaterial({ color:0xb9bec7, roughness:0.35, metalness:0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color:0xfff3cf, emissive:0xffedb0, emissiveIntensity:2.4 });
  const tailMat = new THREE.MeshStandardMaterial({ color:0x550011, emissive:0xff2233, emissiveIntensity:1.6 });
  const limeMat = new THREE.MeshStandardMaterial({ color:0x2a3300, emissive:0xd6ff3f, emissiveIntensity:1.1 });
  const seatMat = new THREE.MeshStandardMaterial({ color:0x232329, roughness:0.9 });
  const innerMat = new THREE.MeshStandardMaterial({ color:0x101014, roughness:0.95 });

  const carGroup = new THREE.Group();
  function cbox(w,h,d, x,y,z, material, rz=0){
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    m.position.set(x,y,z); if(rz) m.rotation.z = rz; carGroup.add(m); return m;
  }
  /* body shell — near side (+Z) has a real door opening */
  cbox(3.4,0.18,1.5, 0,0.42,0, darkTrim);
  cbox(3.4,0.62,0.08, 0,0.76,-0.71, paintMat);
  cbox(1.15,0.62,0.08, 1.125,0.76,0.71, paintMat);
  cbox(1.05,0.62,0.08, -1.175,0.76,0.71, paintMat);
  cbox(1.2,0.16,0.08, -0.05,0.52,0.71, paintMat);
  cbox(1.3,0.14,1.5, 1.02,1.03,0, paintMat);
  cbox(1.05,0.14,1.5, -1.18,1.03,0, paintMat);
  cbox(0.1,0.55,1.5, 1.68,0.72,0, darkTrim);
  cbox(0.08,0.24,0.95, 1.74,0.62,0, innerMat);
  cbox(0.06,0.12,0.36, 1.74,0.84,0.48, headMat);
  cbox(0.06,0.12,0.36, 1.74,0.84,-0.48, headMat);
  cbox(0.05,0.045,1.44, 1.735,0.97,0, limeMat);
  cbox(0.08,0.5,1.5, -1.68,0.72,0, darkTrim);
  cbox(0.06,0.12,0.4, -1.74,0.84,0.48, tailMat);
  cbox(0.06,0.12,0.4, -1.74,0.84,-0.48, tailMat);
  /* sedan slopes: hood + trunk */
  cbox(1.05,0.13,1.46, 1.32,1.00,0, paintMat, -0.16);
  cbox(0.85,0.12,1.46, -1.42,1.02,0, paintMat, 0.14);
  /* front grille + side mirror */
  cbox(0.07,0.20,0.85, 1.74,0.66,0, chromeMat);
  cbox(0.10,0.16,0.06, 0.62,1.18,0.80, darkTrim);
  cbox(0.06,0.11,0.03, 0.62,1.18,0.84, glassMat);
  cbox(3.2,0.05,0.05, 0,0.40,0.73, limeMat);
  cbox(3.2,0.05,0.05, 0,0.40,-0.73, limeMat);
  /* cabin */
  cbox(2.0,0.07,1.35, -0.25,1.48,0, paintMat);
  cbox(1.02,0.035,1.28, 1.18,1.24,0, glassMat, -0.49);
  cbox(0.82,0.035,1.28, -1.38,1.24,0, glassMat, 0.5);
  cbox(1.9,0.38,0.03, -0.25,1.24,-0.68, glassMat);
  cbox(0.75,0.36,0.03, -1.05,1.24,0.68, glassMat);
  cbox(0.09,0.52,0.09, 0.68,1.24,0.68, darkTrim, 0.35);
  cbox(0.09,0.52,0.09, 0.68,1.24,-0.68, darkTrim, 0.35);
  cbox(0.09,0.52,0.09, -1.52,1.24,0.68, darkTrim, -0.4);
  cbox(0.09,0.52,0.09, -1.52,1.24,-0.68, darkTrim, -0.4);
  /* interior */
  cbox(2.6,0.1,1.3, -0.2,0.55,0, innerMat);
  cbox(0.3,0.32,1.3, 0.95,0.92,0, innerMat);
  cbox(0.55,0.14,0.55, -0.1,0.68,0.32, seatMat);
  const seatBack = cbox(0.14,0.58,0.55, -0.4,0.98,0.32, seatMat); seatBack.rotation.z = 0.18;
  cbox(0.55,0.14,0.55, -0.1,0.68,-0.32, seatMat);
  const wheelTorus = new THREE.Mesh(new THREE.TorusGeometry(0.17,0.028,10,28), darkTrim);
  wheelTorus.position.set(0.55,1.08,0.32); wheelTorus.rotation.y = Math.PI/2; wheelTorus.rotation.x = 0.4; carGroup.add(wheelTorus);
  /* wheels */
  const wheels = [];
  [[1.15,0.72],[1.15,-0.72],[-1.15,0.72],[-1.15,-0.72]].forEach(([wx,wz])=>{
    const wg = new THREE.Group(); wg.position.set(wx,0.34,wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.2,28), tireMat); tire.rotation.x = Math.PI/2; wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.22,20), hubMat); hub.rotation.x = Math.PI/2; wg.add(hub);
    for(let s=0;s<3;s++){ const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045,0.30,0.235), darkTrim); spoke.rotation.z = s*Math.PI/3; wg.add(spoke); }
    carGroup.add(wg); wheels.push(wg);
  });
  [1.15,-1.15].forEach(wx=>{
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.43,0.05,10,28,Math.PI), darkTrim);
    arch.position.set(wx,0.36,0.76); carGroup.add(arch);
  });
  /* door (hinged at front edge) */
  const doorGroup = new THREE.Group(); doorGroup.position.set(0.55,0,0.72); carGroup.add(doorGroup);
  function dbox(w,h,d, x,y,z, m){ const mm = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), m); mm.position.set(x,y,z); doorGroup.add(mm); return mm; }
  dbox(1.15,0.62,0.07, -0.575,0.78,0.02, paintMat);
  dbox(1.05,0.52,0.03, -0.575,0.78,-0.05, innerMat);
  dbox(1.0,0.34,0.04, -0.55,1.26,0.02, glassMat);
  dbox(1.15,0.06,0.08, -0.575,1.45,0.02, paintMat);
  dbox(0.06,0.5,0.08, -1.12,1.2,0.02, paintMat);
  dbox(1.15,0.045,0.085, -0.575,0.56,0.02, limeMat);
  dbox(0.2,0.045,0.05, -1.02,1.0,0.07, chromeMat);
  /* Wine&Dine lettering on the door */
  const dc = document.createElement('canvas'); dc.width = 512; dc.height = 192;
  const dx2 = dc.getContext('2d'); dx2.textAlign = 'center';
  let ds = 86; dx2.font = `900 ${ds}px "Arial Black",Arial`;
  while(dx2.measureText('Wine&Dine').width > 470 && ds > 36){ ds -= 8; dx2.font = `900 ${ds}px "Arial Black",Arial`; }
  dx2.lineWidth = 12; dx2.strokeStyle = 'rgba(0,0,0,.55)'; dx2.strokeText('Wine&Dine', 256, 92);
  dx2.fillStyle = '#d6ff3f'; dx2.fillText('Wine&Dine', 256, 92);
  dx2.font = '700 40px Arial'; dx2.lineWidth = 8; dx2.strokeText('I S L A M A B A D', 256, 152);
  dx2.fillStyle = '#ffffff'; dx2.fillText('I S L A M A B A D', 256, 152);
  const doorTex = new THREE.CanvasTexture(dc); doorTex.colorSpace = THREE.SRGBColorSpace; doorTex.anisotropy = 4;
  const doorDecalMat = new THREE.MeshStandardMaterial({ map:doorTex, transparent:true, roughness:0.5, emissive:0xffffff, emissiveMap:doorTex, emissiveIntensity:0.25, alphaTest:0.02, polygonOffset:true, polygonOffsetFactor:-2 });
  doorDecalMat.userData.noShadow = true;
  const doorDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.98,0.37), doorDecalMat);
  doorDecal.position.set(-0.575, 0.80, 0.058); doorGroup.add(doorDecal);
  /* headlight beam */
  const beam = new THREE.SpotLight(0xffe9b0, 42, 15, 0.55, 0.7, 1.4);
  beam.position.set(1.75,0.84,0); beam.target.position.set(6,0,0);
  carGroup.add(beam); carGroup.add(beam.target);
  /* headlight glow cones + ground light pool */
  const coneMat = new THREE.MeshBasicMaterial({ color:0xffe9b0, transparent:true, opacity:0.06, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false });
  coneMat.userData.noShadow = true;
  [0.48,-0.48].forEach(z=>{
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.3, 24, 1, true), coneMat);
    cone.position.set(2.85, 0.72, z); cone.rotation.z = 1.40; cone.renderOrder = 6;
    carGroup.add(cone);
  });
  const glowCanvas = document.createElement('canvas'); glowCanvas.width = glowCanvas.height = 128;
  const gx2 = glowCanvas.getContext('2d');
  const gg = gx2.createRadialGradient(64,64,4,64,64,62);
  gg.addColorStop(0,'rgba(255,255,255,.9)'); gg.addColorStop(1,'rgba(255,255,255,0)');
  gx2.fillStyle = gg; gx2.fillRect(0,0,128,128);
  const poolMat = new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(glowCanvas), color:0xffdf9a, transparent:true, opacity:0.32, blending:THREE.AdditiveBlending, depthWrite:false });
  poolMat.userData.noShadow = true;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.6), poolMat);
  pool.rotation.x = -Math.PI/2; pool.position.set(3.1,0.03,0); pool.renderOrder = 5;
  carGroup.add(pool);
  /* soft blob shadow under car */
  const carBlobMat = new THREE.MeshBasicMaterial({ map:shadowTex, transparent:true, depthWrite:false, opacity:0.55 });
  carBlobMat.userData.noShadow = true;
  const carBlob = new THREE.Mesh(new THREE.PlaneGeometry(3.9,1.9), carBlobMat);
  carBlob.rotation.x = -Math.PI/2; carBlob.position.set(0,0.02,0); carGroup.add(carBlob);

  /* ----- boy in white printed hoodie ----- */
  const boyGroup = new THREE.Group();
  const skinB = new THREE.MeshStandardMaterial({ color:0xb97a4a, roughness:0.65 });
  const hoodieB = new THREE.MeshPhysicalMaterial({ color:0xf2f0ea, roughness:0.85, sheen:0.5, sheenRoughness:0.8, sheenColor:new THREE.Color(0xffffff) });
  const hoodieBD = new THREE.MeshStandardMaterial({ color:0xdcdad2, roughness:0.9 });
  const jeansB = new THREE.MeshStandardMaterial({ color:0x2a4a73, roughness:0.9 });
  const hairB = new THREE.MeshStandardMaterial({ color:0x14100d, roughness:0.95 });
  const shoeB = new THREE.MeshStandardMaterial({ color:0xe8e8e8, roughness:0.6 });
  const bParts = {};
  [-1,1].forEach(side=>{
    const leg = new THREE.Group(); leg.position.set(side*0.105,0.98,0);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.076,0.68,6,14), jeansB); limb.position.y = -0.44; leg.add(limb);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11,0.06,0.24), shoeB); shoe.position.set(0,-0.92,0.05); leg.add(shoe);
    boyGroup.add(leg); bParts[side<0?'legL':'legR'] = leg;
  });
  const bTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.295,0.52,8,20), hoodieB);
  bTorso.scale.set(1.08,1,0.68); bTorso.position.y = 1.40; boyGroup.add(bTorso);
  const bHem = new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.31,0.18,20), hoodieBD);
  bHem.scale.set(1.08,1,0.68); bHem.position.y = 1.04; boyGroup.add(bHem);
  const bPocket = new THREE.Mesh(new THREE.BoxGeometry(0.34,0.24,0.05), hoodieBD);
  bPocket.position.set(0,1.13,0.185); boyGroup.add(bPocket);
  const bHood = new THREE.Mesh(new THREE.SphereGeometry(0.19,18,14), hoodieB);
  bHood.scale.set(1.25,0.8,0.55); bHood.position.set(0,1.80,-0.21); boyGroup.add(bHood);
  [-1,1].forEach(side=>{
    const arm = new THREE.Group(); arm.position.set(side*0.375,1.70,0);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.073,0.54,6,14), hoodieB); limb.position.y = -0.34; arm.add(limb);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.075,0.12,14), hoodieBD); cuff.position.y = -0.60; arm.add(cuff);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068,14,12), skinB); hand.position.y = -0.70; arm.add(hand);
    boyGroup.add(arm); bParts[side<0?'armL':'armR'] = arm;
  });
  const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.075,0.14,12), skinB); bNeck.position.y = 1.92; boyGroup.add(bNeck);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.195,26,20), skinB);
  bHead.scale.set(0.92,1.08,0.98); bHead.position.y = 2.11; boyGroup.add(bHead);
  const bHair = new THREE.Mesh(new THREE.SphereGeometry(0.205,26,18,0,Math.PI*2,0,Math.PI*0.55), hairB);
  bHair.scale.set(0.97,1.05,1.02); bHair.position.y = 2.12; bHair.rotation.x = -0.48; boyGroup.add(bHair);
  /* fuller hair top + beard + face features (South Asian hero) */
  const bHairTop = new THREE.Mesh(new THREE.SphereGeometry(0.20,24,16), hairB);
  bHairTop.scale.set(0.95,0.55,1.0); bHairTop.position.set(0,2.205,-0.02); boyGroup.add(bHairTop);
  const beardB = new THREE.Mesh(new THREE.SphereGeometry(0.165,24,16), new THREE.MeshStandardMaterial({ color:0x2a1d12, roughness:0.95 }));
  beardB.scale.set(0.88,0.62,0.95); beardB.position.set(0,1.985,0.035); boyGroup.add(beardB);
  const eyeMat = new THREE.MeshStandardMaterial({ color:0x120d0a, roughness:0.35 });
  [-1,1].forEach(sd=>{
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019,10,8), eyeMat);
    eye.position.set(sd*0.072, 2.145, 0.182); boyGroup.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.075,0.016,0.02), hairB);
    brow.position.set(sd*0.072, 2.185, 0.188); brow.rotation.z = -sd*0.12; boyGroup.add(brow);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10), skinB);
    ear.scale.set(0.5,1,0.8); ear.position.set(sd*0.188, 2.11, 0); boyGroup.add(ear);
  });
  const noseB = new THREE.Mesh(new THREE.ConeGeometry(0.028,0.07,10), skinB);
  noseB.rotation.x = Math.PI/2 - 0.35; noseB.position.set(0,2.09,0.20); boyGroup.add(noseB);
  /* hood ring + drawstrings on white hoodie */
  const hoodRing = new THREE.Mesh(new THREE.TorusGeometry(0.155,0.05,12,24), hoodieB);
  hoodRing.position.set(0,1.84,0.02); hoodRing.rotation.x = 1.15; boyGroup.add(hoodRing);
  const stringMat = new THREE.MeshStandardMaterial({ color:0xf5f3ec, roughness:0.9 });
  [-1,1].forEach(sd=>{
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.013,0.24,8), stringMat);
    str.position.set(sd*0.065, 1.66, 0.205); str.rotation.z = sd*0.10; boyGroup.add(str);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02,10,8), stringMat);
    tip.position.set(sd*0.077, 1.545, 0.21); boyGroup.add(tip);
  });
  /* chest print — Wine&Dine on white hoodie */
  const pc = document.createElement('canvas'); pc.width = 512; pc.height = 300;
  const px = pc.getContext('2d'); px.textAlign = 'center';
  let ps = 104; px.font = `900 ${ps}px "Arial Black",Arial`;
  while(px.measureText('Wine&Dine').width > 480 && ps > 40){ ps -= 8; px.font = `900 ${ps}px "Arial Black",Arial`; }
  px.fillStyle = '#141310'; px.fillText('Wine&Dine', 256, 150);
  px.fillStyle = '#8a9a00'; px.fillRect(156,178,200,10);
  px.fillStyle = '#3c3c38'; px.font = '700 44px Arial'; px.fillText('I S L A M A B A D', 256, 238);
  const printTex = new THREE.CanvasTexture(pc); printTex.colorSpace = THREE.SRGBColorSpace; printTex.anisotropy = 4;
  const printMatB = new THREE.MeshStandardMaterial({ map:printTex, transparent:true, roughness:0.8, emissive:0xffffff, emissiveMap:printTex, emissiveIntensity:0.15, alphaTest:0.02, polygonOffset:true, polygonOffsetFactor:-2 });
  printMatB.userData.noShadow = true;
  const pGeo = new THREE.PlaneGeometry(0.52,0.30,20,4);
  { const pp = pGeo.attributes.position; for(let i=0;i<pp.count;i++){ const x = pp.getX(i); pp.setZ(i, -0.045*Math.pow(x/0.26,2)); } pGeo.computeVertexNormals(); }
  const printMesh = new THREE.Mesh(pGeo, printMatB);
  printMesh.position.set(0,1.48,0.205); boyGroup.add(printMesh);
  carGroup.add(boyGroup);
  boyGroup.scale.setScalar(0.86);

  /* ----- passenger boy (rear seat, navy hoodie) ----- */
  cbox(0.55,0.14,0.55, -1.08,0.52,0.32, seatMat);
  const rearBack = cbox(0.14,0.55,0.55, -1.38,0.86,0.32, seatMat); rearBack.rotation.z = 0.18;
  const passengerGroup = new THREE.Group();
  const pSkin = new THREE.MeshStandardMaterial({ color:0x8d5524, roughness:0.65 });
  const pHoodie = new THREE.MeshStandardMaterial({ color:0x24365e, roughness:0.85 });
  const pHoodieD = new THREE.MeshStandardMaterial({ color:0x1a2947, roughness:0.9 });
  const pParts = {};
  [-1,1].forEach(side=>{
    const leg = new THREE.Group(); leg.position.set(side*0.105,0.98,0); leg.rotation.x = -1.12;
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.076,0.68,6,14), jeansB); limb.position.y = -0.44; leg.add(limb);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11,0.06,0.24), shoeB); shoe.position.set(0,-0.92,0.05); leg.add(shoe);
    passengerGroup.add(leg);
  });
  const pTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.295,0.52,8,20), pHoodie);
  pTorso.scale.set(1.28,1,0.72); pTorso.position.y = 1.40; passengerGroup.add(pTorso);
  const pHem = new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.31,0.18,20), pHoodieD);
  pHem.scale.set(1.28,1,0.72); pHem.position.y = 1.04; passengerGroup.add(pHem);
  const pStripe = new THREE.Mesh(new THREE.BoxGeometry(0.27,0.07,0.02), limeMat);
  pStripe.position.set(0,1.50,0.225); passengerGroup.add(pStripe);
  const pHood = new THREE.Mesh(new THREE.SphereGeometry(0.19,18,14), pHoodie);
  pHood.scale.set(1.25,0.8,0.55); pHood.position.set(0,1.80,-0.21); passengerGroup.add(pHood);
  [-1,1].forEach(side=>{
    const arm = new THREE.Group(); arm.position.set(side*0.375,1.70,0);
    const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.073,0.54,6,14), pHoodie); limb.position.y = -0.34; arm.add(limb);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068,14,12), pSkin); hand.position.y = -0.70; arm.add(hand);
    passengerGroup.add(arm); pParts[side<0?'armL':'armR'] = arm;
  });
  pParts.armR.rotation.x = -0.45;
  const pNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.075,0.14,12), pSkin); pNeck.position.y = 1.92; passengerGroup.add(pNeck);
  const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.195,26,20), pSkin);
  pHead.scale.set(0.92,1.08,0.98); pHead.position.y = 2.11; passengerGroup.add(pHead);
  const pHair = new THREE.Mesh(new THREE.SphereGeometry(0.205,26,18,0,Math.PI*2,0,Math.PI*0.55), hairB);
  pHair.scale.set(0.97,1.05,1.02); pHair.position.y = 2.12; pHair.rotation.x = -0.48; passengerGroup.add(pHair);
  const pBeard = new THREE.Mesh(new THREE.SphereGeometry(0.165,24,16), hairB);
  pBeard.scale.set(0.88,0.62,0.95); pBeard.position.set(0,1.985,0.035); passengerGroup.add(pBeard);
  [-1,1].forEach(sd=>{
    const pEye = new THREE.Mesh(new THREE.SphereGeometry(0.019,10,8), new THREE.MeshStandardMaterial({ color:0x120d0a, roughness:0.35 }));
    pEye.position.set(sd*0.072, 2.145, 0.182); passengerGroup.add(pEye);
  });
  passengerGroup.scale.setScalar(0.66);
  passengerGroup.position.set(-1.05,-0.18,0.32);
  passengerGroup.rotation.y = Math.PI/2;
  carGroup.add(passengerGroup);

  /* ----- shopping bag in driver's right hand ----- */
  const shoppingBag = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color:0xe9e3d3, roughness:0.9 });
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.38,0.42,0.18), bagMat); bagBody.position.y = -0.24; shoppingBag.add(bagBody);
  const bagStripe = new THREE.Mesh(new THREE.BoxGeometry(0.39,0.07,0.19), limeMat); bagStripe.position.y = -0.10; shoppingBag.add(bagStripe);
  [-0.06,0.06].forEach(z=>{
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11,0.016,8,20,Math.PI), darkTrim);
    handle.position.set(0,-0.03,z); shoppingBag.add(handle);
  });
  shoppingBag.position.set(0,-0.72,0.03);
  shoppingBag.visible = false;
  bParts.armR.add(shoppingBag);

  /* shadows + fade setup */
  const carMatsSet = new Set();
  carGroup.traverse(o=>{ if(o.isMesh){ carMatsSet.add(o.material); o.castShadow = !o.material.userData.noShadow; o.receiveShadow = false; } });
  const carMats = [...carMatsSet];
  carMats.forEach(m=>{ m.userData.baseOp = m.opacity; m.transparent = true; });
  key.shadow.mapSize.set(1024,1024); key.shadow.bias = -0.0004;
  carGroup.scale.setScalar(1.12);
  carGroup.position.set(-8.5,0,-0.55);
  scene.add(carGroup);
  const groundCatch = new THREE.Mesh(new THREE.PlaneGeometry(36,16), new THREE.ShadowMaterial({ opacity:0.26 }));
  groundCatch.rotation.x = -Math.PI/2; groundCatch.position.set(0,0.004,-1); groundCatch.receiveShadow = true; scene.add(groundCatch);

function updateCar(t){
    /* 15s loop = ad storyboard: arrive -> seated -> step out -> walk & wave -> fade */
    const ct = reduced ? 12.0 : (t % 15);
    const enter = easeOut(clamp01(ct/3.0));
    const cx = lerp(-8.5, 0.55, enter);
    let cy = 0;
    if(ct < 3.0) cy = Math.sin(ct*16) * 0.012 * (1-enter);
    else { const d = ct-3.0; cy = -0.032 * Math.exp(-d*2.6) * Math.cos(d*9); }
    carGroup.position.set(cx, cy, -0.55);
    wheels.forEach(w=>{ w.rotation.z = -cx/0.34; });
    /* car stays wine-red like the ad photos */
    paintMat.color.copy(PAINT_RED);
    const doorAmt = clamp01(seg(ct,3.6,4.8) - seg(ct,8.6,9.6));
    doorGroup.rotation.y = doorAmt * 1.18;
    /* boy choreography — matches prototype frames 01/02/03 */
    const s1 = seg(ct,4.8,6.4), s2 = seg(ct,6.4,8.4), s3 = seg(ct,9.2,11.6);
    boyGroup.scale.setScalar(lerp(0.84, 0.98, seg(ct,6.4,8.4)));
    boyGroup.visible = ct > 3.2 && ct < 14.5;
    const stepSwing = (s2>0 && s2<1) ? Math.sin(s2*Math.PI*3)*0.38 : 0;
    const walkSwing = (s3>0 && s3<1) ? Math.sin(ct*7.5)*0.5 : 0;
    const raise = clamp01(seg(ct,10.8,11.4) - seg(ct,13.0,13.6));
    const waveOsc = raise * Math.sin(Math.max(0,ct-11.2)*10) * 0.45;
    const bob = ((s2>0&&s2<1) ? Math.abs(Math.sin(s2*Math.PI*3))*0.03 : 0) + ((s3>0&&s3<1) ? Math.abs(Math.sin(ct*7.5))*0.045 : 0) + raise*Math.abs(Math.sin(Math.max(0,ct-11.2)*5))*0.025;
    boyGroup.position.set(
      lerp(-0.05,0.02,s1) + lerp(0,-0.35,s3),
      lerp(lerp(-0.32,-0.16,s1),0,s2) + bob,
      lerp(lerp(0.32,0.95,s1),1.38,s2) + lerp(0,1.55,s3)
    );
    boyGroup.rotation.y = (Math.PI/2)*(1-s1) - 0.35*s3*(1-raise);
    const legBase = lerp(lerp(-1.15,-0.55,s1),0,s2);
    const swing = stepSwing + walkSwing*(1-raise);
    bParts.legL.rotation.x = legBase + swing;
    bParts.legR.rotation.x = legBase - swing;
    bParts.armL.rotation.z = lerp(-0.85,0,s1) - 2.5*raise;
    bParts.armL.rotation.x = lerp(-0.55,0,s1) - swing*0.7 + waveOsc;
    bParts.armR.rotation.x = lerp(-0.45,0,s1) + swing*0.7;
    bParts.armR.rotation.z = lerp(0.3,0.06,s1);
    /* passenger: turns toward camera and waves out the rear window */
    const pWave = clamp01(seg(ct,3.0,3.6) - seg(ct,13.2,13.8));
    passengerGroup.rotation.y = lerp(Math.PI/2, Math.PI/2.6, seg(ct,2.8,3.8));
    pParts.armL.rotation.z = -2.0 * pWave;
    pParts.armL.rotation.x = Math.sin(Math.max(0,ct-3.4)*9) * 0.25 * pWave;
    /* shopping bag appears in driver's hand as he steps out */
    shoppingBag.visible = ct > 6.2 && ct < 14.5;
    /* fade in/out for a clean loop */
    const fade = seg(ct,0,0.7) * (1 - seg(ct,13.8,14.5));
    carGroup.visible = ct < 14.5;
    carMats.forEach(m=>{ m.opacity = m.userData.baseOp * fade; });
    beam.intensity = 42 * fade;
  }

  function resize(){
    const w = hero.clientWidth, h = hero.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(hero);
  resize();

  let visible = true;
  new IntersectionObserver(en=>{ visible = en[0].isIntersecting; }, { threshold:0.02 }).observe(hero);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  (function animate(){
    requestAnimationFrame(animate);
    if(!visible) return;
    const t = reduced ? 1.37 : clock.getElapsedTime();
    for(const p of people){
      const span = 17;
      const prog = (t * p.speed + p.off) % span;
      p.outer.position.x = (p.dir > 0 ? -8.5 + prog : 8.5 - prog) + (p.dx || 0);
      const ph = t * p.freq + p.phase;
      const swing = Math.sin(ph);
      p.parts.legL.rotation.x = swing * 0.58;
      p.parts.legR.rotation.x = -swing * 0.58;
      p.parts.armL.rotation.x = -swing * 0.42;
      p.parts.armR.rotation.x = swing * 0.42;
      p.body.position.y = Math.abs(Math.cos(ph)) * 0.055;
      p.body.rotation.z = Math.sin(ph) * 0.03;
    }
    updateCar(t);
    renderer.render(scene, camera);
  })();
}
