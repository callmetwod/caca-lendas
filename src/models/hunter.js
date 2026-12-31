// Modelo do caçador.
import * as THREE from 'three';
import { add, ball, box, cone, jitter, joint, limb, mat } from '../core/toolkit.js';
import { TAU, cos, sin } from '../anim/poses.js';

/* ---------- CAÇADOR ---------- */
function makeHunter() {
  const root = new THREE.Group(), j = {};
  const hide=0x40281a, hide2=0x6e4526, coat=0x262830, coat2=0x191a21, vest=0x52281a, cloth=0x242229, skin=0x9a6a52, dark=0x130e0c,
        brass=0xa8823e, red=0x74140f, wood=0x5a3418, iron=mat(0x565a60,{metalness:.6,roughness:.42}), steel=mat(0x9aa0a6,{metalness:.6,roughness:.34});
  const stud = (p,x,y,z,r=.016) => add(p, ball(r), brass, x,y,z);
  const buckle = (p,x,y,z,w=.07) => { add(p, box(w,w*.75,.02), brass, x,y,z); add(p, box(w*.55,w*.4,.022), dark, x,y,z); };
  /* tira de couro rasgada, afunilando na ponta */
  const rag = (w,h,d=.022) => { const g = box(w,h,d,.012), p = g.attributes.position; for (let i=0;i<p.count;i++) if (p.getY(i) < -h*.4) p.setX(i, p.getX(i)*.35); g.computeVertexNormals(); return g; };
  j.hips = joint(root,0,.94,0);
  add(j.hips, box(.33,.19,.21,.008), cloth);
  add(j.hips, box(.39,.08,.26), dark, 0,.06,0);
  buckle(j.hips,0,.06,.14,.09);
  for (const x of [-.14,-.09,.09,.14]) add(j.hips, box(.035,.08,.035), hide2, x,.02,.135);
  j.torso = joint(j.hips,0,.08,0);
  add(j.torso, jitter(new THREE.CylinderGeometry(.25,.17,.5,7,3),.01).scale(1,1,.68), coat, 0,.26,0);
  /* colete de couro com três fivelas */
  add(j.torso, box(.2,.4,.04,.006), vest, 0,.22,.158);
  for (const y of [.1,.2,.3]) { add(j.torso, box(.22,.032,.015), dark, 0,y,.182); buckle(j.torso,0,y,.19,.055); }
  /* duas bandoleiras cruzadas, com cartuchos */
  for (const d of [1,-1]) add(j.torso, box(.06,.64,.025), hide2, 0,.25,.19+d*.004, 0,0,.62*d);
  for (let i=0;i<5;i++) add(j.torso, box(.028,.08,.032), brass, -.17+i*.072, .43-i*.075, .215, 0,0,.62);
  /* pelerine curta e gola alta */
  for (const d of [-1,1]) { add(j.torso, box(.27,.06,.36,.018), coat2, d*.17,.46,-.01, 0,0,-d*.34); add(j.torso, rag(.14,.2), coat2, d*.27,.35,-.09, .12,0,-d*.3);
    add(j.torso, box(.03,.17,.19,.008), coat2, d*.125,.55,.005, 0,d*.35,-d*.3); stud(j.torso, d*.1,.46,.17,.022); }
  add(j.torso, box(.22,.17,.03,.008), coat2, 0,.55,-.13, -.3);
  for (const [x,h] of [[-.17,.24],[0,.33],[.17,.24]]) add(j.torso, rag(.19,h), coat2, x,.43-h/2,-.2-Math.abs(x)*-.12, .06,0,x*.5);
  /* patuá e cordão */
  add(j.torso, box(.012,.13,.012), dark, -.09,.36,.205, 0,0,.5); add(j.torso, box(.055,.06,.025), red, -.055,.29,.212);
  /* sobretudo longo, aberto na frente, barra em tiras */
  const skirt = (name, x, z, w, side) => {
    const g = j[name] = joint(j.hips,x,.03,z);
    add(g, box(side?.032:w, .42, side?w:.032, .014), coat, 0,-.21,0);
    const n = side?2:4, step = w/n;
    for (let i=0;i<n;i++) { const off = -w/2+step*(i+.5), h = .26+((i*7)%3)*.07; add(g, rag(step*1.04,h), i%2?coat2:coat, side?0:off, -.4-h/2+.02, side?off:0, 0, side?Math.PI/2:0, 0); }
    return g; };
  skirt('coatB',0,-.125,.42,false);
  add(j.coatB, box(.028,.5,.012), dark, 0,-.36,-.024); for (const x of [-.13,.13]) add(j.coatB, box(.022,.42,.012), coat2, x,-.21,-.022, 0,0,x*.6);
  skirt('coatL',.19,-.01,.22,true); skirt('coatR',-.19,-.01,.22,true);
  for (const d of [-1,1]) { const g = d>0?j.coatL:j.coatR; add(g, box(.03,.4,.09,.008), coat2, -d*.012,-.2,.12, 0,d*.5,0); stud(g, d*.022,-.1,.05); }
  /* peneira e garrafa nas costas e no cinto */
  const pen = joint(j.torso,-.05,.25,-.245); pen.rotation.set(-.08,0,.25);
  add(pen, new THREE.TorusGeometry(.2,.026,4,14), 0x8a6c32);
  for (let i=-3;i<=3;i++) { const w=Math.sqrt(.039-(i*.052)**2)*2; add(pen, box(.011,w,.011), 0x705428, i*.052,0,0); add(pen, box(w,.011,.011), 0x98783c, 0,i*.052,.008); }
  const bot = joint(j.hips,.23,-.02,.09);
  add(bot, new THREE.CylinderGeometry(.055,.06,.16,7), mat(0x2f7a50,{roughness:.2,emissive:0x0c2a1a}), 0,-.07,0);
  add(bot, new THREE.CylinderGeometry(.022,.03,.07,6), 0x2f6a48, 0,.045,0);
  add(bot, box(.036,.045,.036), 0x8a6a40, 0,.1,0); add(bot, box(.125,.022,.125), hide2, 0,-.07,0);
  /* cabeça: lenço no rosto, chapéu de couro de meia-lua */
  j.head = joint(j.torso,0,.54,0);
  add(j.head, limb(.055,.065,.09), skin, 0,.05,0);
  add(j.head, ball(.13,1,.006).scale(.92,1.05,.95), skin, 0,.14,0);
  add(j.head, box(.245,.125,.245,.008), red, 0,.07,.008);
  add(j.head, cone(.11,.15,4), red, 0,.0,.092, Math.PI,.79,0);
  add(j.head, box(.21,.055,.02), dark, 0,.16,.116);
  for (const d of [-.046,.046]) add(j.head, box(.036,.014,.012), mat(0xfff2d0,{emissive:0xb09a60}), d,.155,.13);
  add(j.head, box(.25,.17,.07,.01), dark, 0,.14,-.11);
  const hat = joint(j.head,0,.215,0); hat.rotation.x=-.1; j.hat = hat;
  add(hat, jitter(new THREE.SphereGeometry(.155,8,4,0,Math.PI*2,0,Math.PI/2),.006).scale(1,.95,1), hide, 0,0,0);
  add(hat, new THREE.CylinderGeometry(.162,.166,.04,8), dark, 0,.012,0);
  for (let i=0;i<8;i++) stud(hat, sin(i/8*TAU)*.167, .014, cos(i/8*TAU)*.167, .013);
  add(hat, jitter(new THREE.CylinderGeometry(.235,.245,.022,9),.006), hide, 0,-.008,0);
  /* abas dobradas: frente alta em meia-lua, atrás mais baixa */
  const moonBrim = (rad, high) => { const sh = new THREE.Shape(); sh.moveTo(-rad,0); sh.quadraticCurveTo(-rad*.95,high*1.25,-rad*.4,high); sh.quadraticCurveTo(0,high*1.3,rad*.4,high); sh.quadraticCurveTo(rad*.95,high*1.25,rad,0); sh.quadraticCurveTo(0,-.05,-rad,0);
    const g = new THREE.ExtrudeGeometry(sh,{depth:.024,bevelEnabled:false}); g.translate(0,0,-.012); return g; };
  for (const [d,rad,high] of [[1,.34,.25],[-1,.28,.15]]) { const f = joint(hat,0,-.01,d*.17); f.rotation.x = d*.12;
    add(f, moonBrim(rad,high), 0x8a5a2e); add(f, moonBrim(rad*.72,high*.66), 0x5a3418, 0,.012,d*.012);
    for (const [x,y] of [[0,high*.75],[-rad*.45,high*.55],[rad*.45,high*.55]]) stud(f, x,y,d*.02, x?.02:.032);
    if (d>0) for (let a=0;a<4;a++) add(f, box(.012,.085,.008), brass, 0,high*.75,.022, 0,0,a*Math.PI/4); }
  add(hat, box(.012,.24,.012), dark, .14,-.14,.02, 0,0,.12); add(hat, box(.012,.24,.012), dark, -.14,-.14,.02, 0,0,-.12);
  /* braços: L = +x, R = -x; manoplas de couro */
  for (const [s,x] of [['L',.27],['R',-.27]]) {
    j['sh'+s] = joint(j.torso,x,.43,0);
    add(j['sh'+s], ball(.095,0,.012), coat2);
    add(j['sh'+s], limb(.078,.06,.3), coat);
    j['el'+s] = joint(j['sh'+s],0,-.29,0);
    add(j['el'+s], limb(.062,.05,.25), coat);
    add(j['el'+s], limb(.075,.056,.19), hide, 0,-.08,0);
    for (const y of [-.12,-.2]) { add(j['el'+s], new THREE.CylinderGeometry(.074,.072,.026,7), dark, 0,y,0); stud(j['el'+s],0,y,.072,.013); }
    j['hand'+s] = joint(j['el'+s],0,-.27,0);
    add(j['hand'+s], box(.09,.105,.09,.006), dark, 0,-.04,0);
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
  /* pernas: perneiras com fivela e bota */
  for (const [s,x] of [['L',.11],['R',-.11]]) {
    j['hip'+s] = joint(j.hips,x,-.04,0);
    add(j['hip'+s], limb(.095,.07,.42), cloth);
    add(j['hip'+s], new THREE.CylinderGeometry(.092,.09,.028,7), hide, 0,-.17,0);
    j['knee'+s] = joint(j['hip'+s],0,-.42,0);
    add(j['knee'+s], limb(.078,.058,.4), hide);
    add(j['knee'+s], box(.125,.13,.06,.008), hide2, 0,0,.052); stud(j['knee'+s],0,0,.09,.02);
    for (const y of [-.16,-.3]) { const r = .078-y*-.05; add(j['knee'+s], new THREE.CylinderGeometry(r,r-.004,.028,7), dark, 0,y,0); add(j['knee'+s], box(.03,.03,.015), brass, 0,y,r); }
    j['foot'+s] = joint(j['knee'+s],0,-.4,0);
    add(j['foot'+s], box(.13,.095,.23,.008), dark, 0,-.033,.04);
    add(j['foot'+s], box(.14,.04,.07), hide2, 0,.02,.08);
  }
  return {root,j,contacts};
}

export { makeHunter };
