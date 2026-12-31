// Modelo do caçador.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat } from '../core/toolkit.js';
import { TAU, cos, sin } from '../anim/poses.js';

/* ---------- CAÇADOR ---------- */
/* pano e couro são vistos dos dois lados */
const cloth2 = (c, r=.85) => mat(c, {side:THREE.DoubleSide, roughness:r});

/* corpo contínuo: anéis [y, raioX, raioZ, desvioZ] ligados de cima para baixo */
function loft(rings, seg=8, j=.006) {
  const pos=[], idx=[];
  for (const [y,rx,rz,z=0] of rings) for (let i=0;i<seg;i++) { const a=i/seg*TAU; pos.push(sin(a)*rx, y, z+cos(a)*rz); }
  for (let k=0;k<rings.length-1;k++) for (let i=0;i<seg;i++) { const p=k*seg+i, q=k*seg+(i+1)%seg; idx.push(p,p+seg,q, q,p+seg,q+seg); }
  const n=rings.length, top=rings[0], bot=rings[n-1], t=pos.length/3; pos.push(0,top[0],top[3]||0, 0,bot[0],bot[3]||0);
  for (let i=0;i<seg;i++) { const q=(i+1)%seg; idx.push(t,i,q, t+1,(n-1)*seg+q,(n-1)*seg+i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  return jitter(g.toNonIndexed(), j);
}

/* aba de tecido em arco, que abre para baixo e termina em pontas rasgadas */
function drape({from, arc, r0, r1, len, seg=8, rows=4, squash=.72, tear=.09, fold=.022}) {
  const pos=[], idx=[];
  for (let k=0;k<=rows;k++) { const t=k/rows;
    for (let i=0;i<=seg;i++) { const a=from+arc*i/seg, r=r0+(r1-r0)*Math.pow(t,1.3) + (i%2?fold:-fold)*t;
      const cut = k===rows ? (i%2 ? -tear : tear*.5) + ((i*5)%3)*tear*.35 : 0;
      pos.push(sin(a)*r, -len*t-cut, cos(a)*r*squash); } }
  for (let k=0;k<rows;k++) for (let i=0;i<seg;i++) { const p=k*(seg+1)+i, q=p+seg+1; idx.push(p,q,p+1, p+1,q,q+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  return jitter(g.toNonIndexed(), .006);
}

/* aba do chapéu de couro: dobra para cima na frente e atrás, em meia-lua */
function brim(seg=24) {
  const pos=[], idx=[], rows=4;
  for (let k=0;k<=rows;k++) { const t=k/rows;
    for (let i=0;i<=seg;i++) { const a=i/seg*TAU, c=cos(a), sn=sin(a), lift=c>0?.25:.17, f=Math.pow(Math.abs(c),.8), u=Math.max(0,(t-.3)/.7);
      const R=.135+t*(.21+.03*sn*sn);
      pos.push(sn*R*(1+.04*u), lift*f*u*u*(2-u) - .035*sn*sn*t, c*R*(1-.34*u*u*f)); } }
  for (let k=0;k<rows;k++) for (let i=0;i<seg;i++) { const p=k*(seg+1)+i, q=p+seg+1; idx.push(p,q,p+1, p+1,q,q+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx);
  return g.toNonIndexed();
}

/* correia que dá a volta no tronco */
const strap = (p, color, y, rx, rz, tilt, w=.026) => { const o = add(p, new THREE.TorusGeometry(1,w/rx,4,18), color, 0,y,0); o.scale.set(rx,rz,rx*.9); o.rotation.set(Math.PI/2, tilt, 0, 'YXZ'); return o; };

function makeHunter() {
  const root = new THREE.Group(), j = {};
  const hide=0x3e271a, hide2=0x70462a, coat=0x262830, coat2=0x17181f, vest=0x4e2619, cloth=0x221f25, skin=0x8e604a, dark=0x120d0b,
        brass=0xa8823e, red=0x7c1610, wood=0x5a3418, iron=mat(0x565a60,{metalness:.6,roughness:.42}), steel=mat(0x9aa0a6,{metalness:.6,roughness:.34});
  const stud = (p,x,y,z,r=.014) => add(p, ball(r), brass, x,y,z);
  const buckle = (p,x,y,z,w=.06) => { add(p, new THREE.TorusGeometry(w*.5,w*.14,4,6), brass, x,y,z); };
  j.hips = joint(root,0,.94,0);
  add(j.hips, loft([[.09,.135,.1],[0,.165,.125],[-.1,.14,.105]]), cloth);
  add(j.hips, loft([[.095,.15,.112],[.035,.16,.122]],10,.002), dark);
  buckle(j.hips,0,.065,.125,.085);
  /* tronco: cintura fina, peito largo */
  j.torso = joint(j.hips,0,.08,0);
  add(j.torso, loft([[.53,.07,.06,-.01],[.47,.2,.11,-.015],[.36,.235,.155],[.22,.18,.13],[.09,.13,.098],[-.02,.145,.11]],10,.008), coat);
  /* gibão de couro ajustado ao corpo */
  add(j.torso, loft([[.44,.12,.07,.075],[.34,.15,.085,.085],[.2,.12,.075,.07],[.04,.095,.06,.062]],7,.004), vest);
  for (const y of [.1,.19]) { strap(j.torso, dark, y, .158+y*.13, .126+y*.1, 0, .011); buckle(j.torso,.012,y,.146+y*.11,.045); }
  strap(j.torso, 0x8a5a34, .28, .235,.192, .66, .028); strap(j.torso, hide2, .26, .23,.188, -.64, .024);
  for (let i=0;i<6;i++) { const x=-.13+i*.047; add(j.torso, new THREE.CylinderGeometry(.012,.014,.075,5), brass, x, .385-i*.04, .212-Math.abs(x+.01)*.16, -.12,0,.62); }
  /* pelerine sobre os ombros e gola alta */
  const cape = joint(j.torso,0,.52,-.012);
  add(cape, drape({from:.55, arc:TAU-1.1, r0:.1, r1:.37, len:.2, seg:18, rows:3, squash:.66, tear:.055, fold:.014}), cloth2(coat2));
  add(cape, drape({from:2, arc:TAU-4, r0:.12, r1:.31, len:.34, seg:10, rows:3, squash:.72, tear:.08}), cloth2(coat));
  const collar = add(cape, drape({from:.75, arc:TAU-1.5, r0:.165, r1:.095, len:.15, seg:12, rows:2, squash:.82, tear:.012, fold:.006}), cloth2(coat2), 0,.135,0);
  collar.scale.set(1,1,1);
  stud(cape,.075,-.03,.12,.024); stud(cape,-.075,-.03,.12,.024);
  /* patuá */
  add(j.torso, box(.011,.14,.011), dark, -.075,.34,.19, -.1,0,.45); add(j.torso, ball(.036).scale(1,1.15,.6), red, -.04,.27,.192);
  /* sobretudo: abre em sino, barra rasgada, aberto na frente */
  const skirt = (name, x, z, shape) => { const g = j[name] = joint(j.hips,x,.05,z); add(g, drape(shape), cloth2(coat), -x,0,-z); return g; };
  skirt('coatB',0,-.11,{from:Math.PI-.95, arc:1.9, r0:.152, r1:.33, len:.66, seg:10, rows:5, squash:.8, tear:.085});
  skirt('coatL',.16,0,{from:.5, arc:1.8, r0:.162, r1:.3, len:.56, seg:8, rows:5, squash:.8, tear:.075});
  skirt('coatR',-.16,0,{from:-2.3, arc:1.8, r0:.162, r1:.3, len:.56, seg:8, rows:5, squash:.8, tear:.075});
  /* peneira e garrafa */
  const pen = joint(j.torso,-.04,.22,-.225); pen.rotation.set(.1,0,.25);
  add(pen, new THREE.TorusGeometry(.16,.02,5,18), 0x8a6c32);
  for (let i=-3;i<=3;i++) { const w=Math.sqrt(.0256-(i*.042)**2)*2||.02; add(pen, box(.009,w,.009), 0x705428, i*.042,0,0); add(pen, box(w,.009,.009), 0x98783c, 0,i*.042,.007); }
  const bot = joint(j.hips,.215,-.01,.085); bot.rotation.z=.12;
  add(bot, loft([[.015,.02,.02],[-.01,.022,.022],[-.04,.056,.056],[-.14,.06,.06],[-.16,.04,.04]],8,.002), mat(0x2f7a50,{roughness:.2,emissive:0x0c2a1a}));
  add(bot, new THREE.CylinderGeometry(.02,.016,.04,6), 0x8a6a40, 0,.032,0); add(bot, new THREE.TorusGeometry(.06,.009,4,10), hide2, 0,-.08,0, Math.PI/2);
  /* cabeça: lenço no rosto e chapéu de couro */
  j.head = joint(j.torso,0,.54,0);
  add(j.head, limb(.048,.062,.09,.004), skin, 0,.06,0);
  add(j.head, loft([[.255,.06,.065],[.19,.105,.112],[.11,.1,.105,.005],[.04,.055,.06,.02]],9,.004), skin);
  add(j.head, loft([[.145,.108,.117,.004],[.09,.113,.12,.01],[.03,.085,.098,.028],[-.03,.028,.035,.085]],9,.006), red);
  for (const [x,rz] of [[-.035,.25],[.04,-.15]]) add(j.head, cone(.028,.3,3,.006), cloth2(red), x,.03,-.19, -1.9,0,rz);
  add(j.head, box(.17,.04,.02), dark, 0,.175,.103);
  for (const d of [-.042,.042]) add(j.head, box(.03,.011,.012), mat(0xfff2d0,{emissive:0xb09a60}), d,.171,.116, 0,0,d*2);
  add(j.head, loft([[.22,.11,.06],[.12,.1,.05],[.0,.05,.025]],7,.012), dark, 0,0,-.07);
  const hat = joint(j.head,0,.222,0); hat.rotation.x=-.1; j.hat = hat; hat.scale.setScalar(.9);
  add(hat, loft([[.15,.04,.04],[.125,.1,.105],[.07,.135,.142],[0,.14,.148]],10,.004), cloth2(hide,.7));
  add(hat, brim(), cloth2(hide2,.65));
  strap(hat, dark, .028, .146,.154, 0, .014);
  for (let i=0;i<9;i++) stud(hat, sin(i/9*TAU)*.152, .028, cos(i/9*TAU)*.16, .01);
  for (const [x,y,z,r] of [[0,.165,.235,.03],[-.13,.12,.235,.016],[.13,.12,.235,.016],[0,.11,-.23,.02]]) stud(hat,x,y,z,r);
  for (let a=0;a<4;a++) add(hat, cone(.011,.05,4), brass, -sin(a*Math.PI/2)*.042, .165+cos(a*Math.PI/2)*.042, .24, 0,0,a*Math.PI/2);
  for (const d of [-1,1]) add(hat, box(.009,.23,.009), dark, d*.12,-.13,.015, 0,0,d*.16);
  /* braços: L = +x, R = -x; manoplas de couro */
  for (const [s,x] of [['L',.27],['R',-.27]]) {
    const out = x>0?1:-1;
    j['sh'+s] = joint(j.torso,x,.43,0);
    add(j['sh'+s], loft([[.07,.03,.035],[.03,.08,.085],[-.08,.068,.07],[-.2,.046,.048],[-.3,.046,.048]],8,.006), coat);
    add(j['sh'+s], drape({from:out*Math.PI/2-1.3, arc:2.6, r0:.06, r1:.12, len:.13, seg:8, rows:2, squash:1, tear:.025, fold:.008}), cloth2(hide), -out*.005,.07,0);
    j['el'+s] = joint(j['sh'+s],0,-.29,0);
    add(j['el'+s], loft([[.02,.048,.05],[-.07,.056,.058],[-.13,.04,.042]],8,.004), coat);
    add(j['el'+s], loft([[-.085,.078,.08],[-.12,.052,.054],[-.19,.046,.048],[-.26,.036,.038]],8,.003), hide);
    for (const y of [-.14,-.205]) add(j['el'+s], new THREE.TorusGeometry(.049,.008,4,9), hide2, 0,y,0, Math.PI/2);
    j['hand'+s] = joint(j['el'+s],0,-.27,0);
    add(j['hand'+s], loft([[.01,.036,.03],[-.04,.05,.04],[-.085,.042,.036],[-.1,.02,.02]],7,.004), dark);
    add(j['hand'+s], limb(.018,.012,.06,.002,5), dark, -out*.035,-.025,.03, -.5,0,0);
  }
  /* facão de gancho: lâmina pesada, dorso serrado, cabo comprido enrolado */
  const w = joint(j.handR,0,-.05,.02);
  add(w, box(.038,.046,.24), hide, 0,0,-.02); for (let i=0;i<4;i++) add(w, box(.046,.054,.018), dark, 0,0,-.1+i*.055);
  add(w, box(.05,.06,.045), brass, 0,.008,-.16); add(w, box(.05,.05,.045), brass, 0,-.02,-.19);
  add(w, box(.055,.15,.035), iron, 0,.005,.105);
  const bl = new THREE.Shape(); bl.moveTo(0,-.035); bl.lineTo(.36,-.075); bl.quadraticCurveTo(.6,-.11,.72,-.015); bl.quadraticCurveTo(.76,.1,.64,.145); bl.quadraticCurveTo(.66,.07,.56,.055);
  for (let i=0;i<5;i++) { const x=.5-i*.085; bl.lineTo(x,.095-i*.008); bl.lineTo(x-.05,.042); }
  bl.lineTo(0,.028); bl.closePath();
  const blade = new THREE.ExtrudeGeometry(bl,{depth:.02,bevelEnabled:false}); blade.translate(0,0,-.01); blade.rotateY(-Math.PI/2);
  add(w, blade, steel, 0,0,.11);
  add(w, box(.024,.018,.3), mat(red,{roughness:.35}), 0,-.06,.55, .06);
  for (let i=0;i<4;i++) add(w, box(.03,.1,.022), hide2, 0,.008,.17+i*.05, .55);
  j.weapon = w;
  j.tipA = joint(w,0,0,.55); j.tipB = joint(w,0,.03,.8);
  /* bacamarte na outra mão */
  const gun = j.gun = joint(j.handL,0,-.05,.01); gun.rotation.x = 1.5;
  add(gun, box(.055,.075,.17,.006), wood, 0,-.01,-.09, .25); add(gun, box(.06,.12,.09,.006), wood, 0,-.055,-.2, .35);
  add(gun, box(.065,.08,.2,.004), wood, 0,0,.07); add(gun, box(.02,.05,.05), iron, 0,.07,.02, -.4);
  const tube = (r1,r2,len,m,z) => add(gun, new THREE.CylinderGeometry(r1,r2,len,8), m, 0,.02,z, Math.PI/2);
  tube(.04,.043,.3,iron,.28); tube(.078,.04,.11,iron,.48); tube(.052,.052,.025,brass,.18); tube(.05,.05,.025,brass,.34); tube(.084,.084,.018,brass,.535); tube(.056,.056,.012,mat(0x050403),.547);
  const contacts = [['kneeL',.075],['kneeR',.075],['footL',.08],['footR',.08]];
  /* lamparina */
  j.lamp = joint(j.hips,-.22,.02,.12);
  add(j.lamp, box(.02,.09,.02), dark, 0,-.05,0);
  add(j.lamp, box(.11,.03,.11), dark, 0,-.1,0); add(j.lamp, box(.11,.03,.11), dark, 0,-.23,0);
  add(j.lamp, box(.075,.1,.075), mat(0xffc060,{emissive:0xff9020,emissiveIntensity:2.2}), 0,-.165,0).castShadow=false;
  const ll = new THREE.PointLight(0xffa040, 2.4, 3.2, 2); ll.position.set(0,-.16,.08); j.lamp.add(ll); j.lampLight = ll;
  /* pernas: coxa e panturrilha com forma, perneira e bota */
  for (const [s,x] of [['L',.11],['R',-.11]]) {
    j['hip'+s] = joint(j.hips,x,-.04,0);
    add(j['hip'+s], loft([[.04,.075,.08],[-.1,.09,.095],[-.27,.064,.068],[-.42,.05,.055]],8,.008), cloth);
    add(j['hip'+s], new THREE.TorusGeometry(.082,.011,4,10), hide, 0,-.17,0, Math.PI/2+.12);
    j['knee'+s] = joint(j['hip'+s],0,-.42,0);
    add(j['knee'+s], loft([[.04,.052,.056],[-.11,.072,.078,-.008],[-.28,.046,.05],[-.4,.045,.05]],8,.005), hide);
    add(j['knee'+s], loft([[.085,.02,.012],[.03,.06,.03],[-.08,.038,.022],[-.12,.01,.01]],6,.004), hide2, 0,0,.062); stud(j['knee'+s],0,.02,.095,.017);
    for (const [y,r] of [[-.19,.066],[-.31,.052]]) { add(j['knee'+s], new THREE.TorusGeometry(r,.009,4,10), dark, 0,y,0, Math.PI/2); buckle(j['knee'+s],x>0?r*.5:-r*.5,y,r*.95,.036); }
    j['foot'+s] = joint(j['knee'+s],0,-.4,0);
    add(j['foot'+s], loft([[.07,.052,.058],[0,.058,.066,.008],[-.04,.062,.075,.01]],8,.004), dark);
    const sole = add(j['foot'+s], loft([[.085,.035,.03],[.03,.062,.05],[-.1,.066,.046],[-.175,.028,.018]],8,.004), dark, 0,-.042,.0, -Math.PI/2);
    sole.scale.set(1,1,.85);
  }
  return {root,j,contacts,bias:{torso:.07,head:-.05}};
}

export { makeHunter };
