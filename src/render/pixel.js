// Renderização pixelada em duas passadas, com contorno opcional.
import * as THREE from 'three';
import { estado } from '../core/state.js';
import { renderer } from '../core/renderer.js';
import { camera } from '../core/scene.js';

/* ---------- renderização pixelada com contorno ---------- */
let W = 1,
  H = 1,
  rtMain,
  rtMask;
const maskMat = new THREE.MeshBasicMaterial({ color: 0xff0000, fog: false }),
  maskMat2 = new THREE.MeshBasicMaterial({ color: 0x00ff00, fog: false });
const postScene = new THREE.Scene(),
  postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const post = new THREE.ShaderMaterial({
  uniforms: {
    tex: { value: null },
    depth: { value: null },
    mask: { value: null },
    px: { value: new THREE.Vector2() },
    near: { value: 2 },
    far: { value: 80 },
    time: { value: 0 },
    flash: { value: 0 },
    hitS: { value: 0 },
    ol: { value: 0 },
    cor: { value: 0 },
  },
  vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `
    uniform sampler2D tex,depth,mask; uniform vec2 px; uniform float near,far,time,flash,hitS,ol,cor; varying vec2 v;
    float dist(vec2 p){ float z=texture2D(depth,p).x*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
    float m(vec2 p){ return texture2D(mask,p).r; }
    float g(vec2 p){ return texture2D(mask,p).g; }
    void main(){
      vec3 c=texture2D(tex,v).rgb;
      float d=dist(v);
      float e=max(max(dist(v+vec2(px.x,0.))-d, dist(v-vec2(px.x,0.))-d), max(dist(v+vec2(0.,px.y))-d, dist(v-vec2(0.,px.y))-d));
      c*=1.-mix(.22,.6,ol)*step(.28,e)*step(d,50.);
      float around=max(max(m(v+vec2(px.x,0.)),m(v-vec2(px.x,0.))),max(m(v+vec2(0.,px.y)),m(v-vec2(0.,px.y))));
      
      float sa=max(max(g(v+vec2(px.x,0.)),g(v-vec2(px.x,0.))),max(g(v+vec2(0.,px.y)),g(v-vec2(0.,px.y))));
      
      if(ol>.5 && around>.5 && m(v)<.5) c=mix(c,vec3(.62,.6,.5),.8);
      if(ol>.5 && sa>.5 && g(v)<.5) c=mix(c,vec3(.3,.035,.025),.85);
      c=mix(c,vec3(1.),hitS*step(.5,g(v)));
      c=pow(max(c,0.),vec3(1./2.2));
      /* vibe de horror: tira a cor de tudo, menos do vermelho forte (sangue e carne) */
      float cinza=dot(c,vec3(.299,.587,.114));
      float verm=smoothstep(.55,.78,(c.r-max(c.g,c.b))/max(c.r,.001));
      vec3 frio=clamp((cinza*vec3(.97,1.,1.03)-.5)*1.08+.505,0.,1.);
      c=mix(mix(frio,c,cor),c*vec3(1.08,.8,.8),verm*(1.-cor));
      vec2 q=v-.5; c*=1.-dot(q,q)*mix(1.5,1.15,cor);
      vec2 cell=floor(v/px);
      float bayer=mod(cell.x*2.+cell.y*3.,4.)/4.-.375;
      c=floor(c*28.+bayer+.5)/28.;
      c+=(fract(sin(dot(cell+floor(time*12.),vec2(12.99,78.23)))*43758.5)-.5)*.035;
      c=mix(c,vec3(.5,.03,.02),flash*(.25+dot(q,q)*2.));
      gl_FragColor=vec4(c,1.);
    }`,
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

function resize() {
  const w = innerWidth,
    h = innerHeight,
    k = Math.max(1, h / (estado.pixelH * (estado.gameCam ? 1.05 : 1)));
  W = Math.round(w / k);
  H = Math.round(h / k);
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  rtMain?.dispose();
  rtMask?.dispose();
  const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  rtMain = new THREE.WebGLRenderTarget(W, H, { ...o, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W, H) });
  rtMask = new THREE.WebGLRenderTarget(W, H, o);
  post.uniforms.px.value.set(1 / W, 1 / H);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

export { maskMat, maskMat2, post, postCam, postScene, resize, rtMain, rtMask };
