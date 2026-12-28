/* ===== IFM Land: karakter kartun prosedural (artikulasi, animasi jalan lewat shader, 1 draw call per jenis) =====
   Tinggi karakter dinormalisasi = 1 (kaki di y=0, menghadap +z). Bagian tubuh diberi id untuk animasi:
   0 badan, 1 kepala, 2 lengan kiri, 3 lengan kanan, 4 kaki kiri, 5 kaki kanan. */
(function(){
const T=window.THREE;if(!T)return;
const lin=h=>{const c=new T.Color(h);return[Math.pow(c.r,2.2),Math.pow(c.g,2.2),Math.pow(c.b,2.2)]};
const PI=Math.PI;

/* ---------- peran ---------- */
const SK={a:'#f2c9a5',b:'#e0ac82',c:'#c68a60',d:'#a46a45'};
const R={
 cleaning:{n:'Cleaning',skin:SK.b,hair:['short','#1b1512'],hat:['cap','#2c5d9a'],top:['#2f5f9e','short'],vest:['#26324a'],bottom:'#26324a',shoes:'#1c1c1f',prop:'mop'},
 security:{n:'Security',skin:SK.a,hair:['short','#16120f'],hat:['police','#141a2c'],top:['#273a63','long'],vest:['#1a1f2b'],bottom:'#1b2438',shoes:'#0f0f12',prop:'radio',badge:1},
 teknisi:{n:'Teknisi (MEP)',skin:SK.b,hair:['short','#1b1512'],hat:['hard','#f4f4f2'],top:['#2a3f6b','long'],bottom:'#2a3f6b',shoes:'#2a2a2c',prop:'wrench',badge:1,belt:'#6b4a2f'},
 gardener:{n:'Gardener',skin:SK.c,hair:['short','#1e1612'],hat:['cap','#3f8a3f'],top:['#4c9a45','short'],bottom:'#3a4a2c',shoes:'#3b2f23',prop:'plant'},
 pest:{n:'Pest Control',skin:SK.a,hair:['short','#2a2a2a'],hat:['cap','#9aa3ad'],top:['#8f9aa6','long'],bottom:'#59626d',shoes:'#222',prop:'spray',mask:1},
 waste:{n:'Waste Management',skin:SK.b,hair:['short','#1b1512'],hat:['cap','#3f9a47'],top:['#3f8c43','short'],vest:['#c8e24a'],bottom:'#2b3a2c',shoes:'#1c1c1f',prop:'bin',gloves:'#f2d21f'},
 resepsionis:{n:'Resepsionis',skin:SK.a,hijab:'#1f2f55',top:['#f3f5f8','long'],vest:['#1f2f55'],bottom:'#1f2f55',shoes:'#15151a',badge:1,skirt:0},
 officesup:{n:'Office Support',skin:SK.a,hair:['short','#1b1512'],top:['#dfe8f3','short'],tie:'#26324a',bottom:'#3a4258',shoes:'#1a1a1d',prop:'tablet',badge:1},
 supervisor:{n:'Supervisor',skin:SK.b,hair:['short','#1b1512'],top:['#cfdcec','short'],tie:'#1f3a6a',bottom:'#2c3652',shoes:'#17171a',prop:'tablet',badge:1},
 areamgr:{n:'Area Manager',skin:SK.a,hair:['short','#15110e'],top:['#f6f7fa','long'],jacket:'#1e2a4a',tie:'#1f3a6a',bottom:'#1e2a4a',shoes:'#111114'},
 hr:{n:'HR',skin:SK.a,hijab:'#8fa7c9',top:['#2a3556','long'],jacket:'#2a3556',bottom:'#2a3556',shoes:'#15151a',badge:1},
 finance:{n:'Finance',skin:SK.b,hijab:'#9fb6d6',top:['#f1f4f8','long'],bottom:'#2f3b5c',shoes:'#15151a',prop:'calc',badge:1}
};

/* ---------- pembangun geometri ---------- */
function build(role){
  const P=[],N=[],C=[],A=[];
  const add=(g,col,part,pos,rot,scl,piv)=>{
    g=g.index?g.toNonIndexed():g;
    const m=new T.Matrix4(),q=new T.Quaternion().setFromEuler(new T.Euler(rot?rot[0]:0,rot?rot[1]:0,rot?rot[2]:0)),s=new T.Vector3(...(scl||[1,1,1])),p=new T.Vector3(...(pos||[0,0,0]));
    m.compose(p,q,s);const nm=new T.Matrix3().getNormalMatrix(m);
    const pa=g.attributes.position.array,na=g.attributes.normal.array,c=lin(col),v=new T.Vector3(),n=new T.Vector3();
    const pv=piv||[0,0,0];
    for(let i=0;i<pa.length;i+=3){v.set(pa[i],pa[i+1],pa[i+2]).applyMatrix4(m);n.set(na[i],na[i+1],na[i+2]).applyMatrix3(nm).normalize();
      P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(c[0],c[1],c[2]);A.push(pv[0],pv[1],pv[2],part)}
  };
  const sph=(r,ws=12,hs=8,...rest)=>new T.SphereGeometry(r,ws,hs,...rest);
  const cyl=(rt,rb,h,s=10)=>new T.CylinderGeometry(rt,rb,h,s);
  const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
  const sk=role.skin,top=role.top[0],longS=role.top[1]==='long';
  const SH=[.17,.62,0],HIP=[.065,.34,0];

  /* kaki + sepatu */
  for(const sd of[-1,1]){const part=sd<0?4:5,px=sd*.065;
    add(cyl(.058,.052,.30,9),role.bottom,part,[px,.19,0],null,null,[px,.34,0]);
    add(sph(.07,10,7),role.shoes,part,[px,.045,.025],null,[.95,.62,1.55],[px,.34,0])}
  /* pinggul + badan */
  add(sph(.125,12,8),role.bottom,0,[0,.35,0],null,[1.05,.7,.82]);
  if(role.skirt){}
  add(cyl(.135,.118,.33,12),top,0,[0,.50,0],null,[1.12,1,.78]);
  add(sph(.135,12,8,0,PI*2,0,PI/2),top,0,[0,.665,0],null,[1.12,.55,.78]);
  if(role.jacket){add(cyl(.142,.126,.31,12),role.jacket,0,[0,.49,0],null,[1.14,1,.8]);add(box(.04,.31,.012),'#f6f7fa',0,[0,.5,.108]);add(sph(.14,12,8,0,PI*2,0,PI/2),role.jacket,0,[0,.65,0],null,[1.14,.5,.8])}
  if(role.vest){const vc=role.vest[0];add(cyl(.141,.124,.27,12),vc,0,[0,.485,0],null,[1.14,1,.8]);
    if(vc==='#c8e24a'||role.prop==='bin'){add(cyl(.143,.143,.022,12),'#f4f4f4',0,[0,.43,0],null,[1.14,1,.8]);add(cyl(.143,.143,.022,12),'#f4f4f4',0,[0,.54,0],null,[1.14,1,.8])}}
  if(role.belt!==undefined||role.hat&&role.hat[0]==='police')add(cyl(.12,.12,.028,12),role.belt||'#101216',0,[0,.375,0],null,[1.12,1,.8]);
  if(role.tie){add(box(.032,.15,.012),role.tie,0,[0,.54,.108]);add(box(.05,.02,.014),role.tie,0,[0,.61,.108])}
  if(role.badge)add(box(.05,.065,.01),'#ffffff',0,[.075,.55,.112]);
  /* leher */
  add(cyl(.045,.05,.06,8),sk,0,[0,.7,0]);
  /* lengan */
  for(const sd of[-1,1]){const part=sd<0?2:3,sx=sd*.178;
    add(sph(.052,8,6),top,part,[sx,.625,0],null,[1,1,1],[sx,.62,0]);
    const slLen=longS?.27:.10;
    add(cyl(.047,.043,slLen,8),top,part,[sx,.62-slLen/2,0],null,null,[sx,.62,0]);
    if(!longS)add(cyl(.04,.036,.17,8),sk,part,[sx,.62-.10-.085,0],null,null,[sx,.62,0]);
    add(sph(.05,8,6),role.gloves||sk,part,[sx,.355,.005],null,[1,1,1],[sx,.62,0])}
  /* kepala */
  const hy=.835;add(sph(.155,16,12),sk,1,[0,hy,0],null,[1,1.03,1],[0,.7,0]);
  for(const sd of[-1,1]){add(sph(.028,6,5),sk,1,[sd*.153,hy-.005,0],null,[.6,1,.9],[0,.7,0])}
  /* wajah */
  const eyeCol='#2a1c14';
  for(const sd of[-1,1]){
    add(sph(.034,8,6),'#ffffff',1,[sd*.058,hy+.012,.128],null,[1,1.15,.5],[0,.7,0]);
    add(sph(.024,8,6),eyeCol,1,[sd*.058,hy+.008,.139],null,[1,1.2,.5],[0,.7,0]);
    add(sph(.008,5,4),'#ffffff',1,[sd*.052,hy+.02,.147],null,null,[0,.7,0]);
    add(box(.045,.01,.01),role.hair?role.hair[1]:'#1b1512',1,[sd*.058,hy+.055,.137],[0,0,sd*.12],null,[0,.7,0])}
  add(sph(.014,6,5),SK.d===sk?'#8a5535':'#d39b78',1,[0,hy-.02,.152],null,[1,.9,.9],[0,.7,0]);
  const mouth=new T.TorusGeometry(.027,.006,5,10,PI);mouth.rotateZ(PI);add(mouth,'#a13b3b',1,[0,hy-.043,.143],[-.12,0,0],null,[0,.7,0]);
  add(sph(.02,6,5),'#f08a7a',1,[-.09,hy-.025,.115],null,[1,.7,.4],[0,.7,0]);add(sph(.02,6,5),'#f08a7a',1,[.09,hy-.025,.115],null,[1,.7,.4],[0,.7,0]);
  /* rambut / hijab / topi */
  const piv=[0,.7,0];
  if(role.hair&&role.hair[0]==='short'){const hc=role.hair[1];
    add(sph(.162,14,8,0,PI*2,0,1.05),hc,1,[0,hy+.004,-.006],null,[1,1.03,1.02],piv);
    add(sph(.16,14,8,PI*.5+1.15,PI*2-2.3,.9,1.0),hc,1,[0,hy+.004,-.012],null,[1,1.03,1.02],piv)}
  if(role.hijab){const hj=role.hijab;
    add(sph(.172,16,10,PI*.9,PI*1.2,0,PI*.92),hj,1,[0,hy-.005,-.008],null,[1,1.04,1.04],piv);
    add(sph(.172,16,8,0,PI*2,0,.95),hj,1,[0,hy-.005,-.008],null,[1,1.04,1.04],piv);
    add(sph(.172,14,6,PI*.54,PI*.92,.5,.48),hj,1,[0,hy+.012,-.004],null,[1,1.04,1.02],piv);
    const dr=cyl(.15,.22,.16,14);add(dr,hj,0,[0,.625,-.02],null,[1,1,.86]);
    add(sph(.155,12,8,0,PI*2,0,PI/2),hj,0,[0,.7,-.015],null,[1.0,.6,.9])}
  if(role.hat){const [ht,hc]=role.hat;
    if(ht==='cap'){add(sph(.17,14,8,0,PI*2,0,1.35),hc,1,[0,hy+.012,0],null,[1,1,1.03],piv);add(box(.17,.012,.12),hc,1,[0,hy+.06,.185],[.12,0,0],null,piv)}
    if(ht==='hard'){add(sph(.176,14,8,0,PI*2,0,1.45),hc,1,[0,hy+.02,0],null,[1,1,1.04],piv);add(box(.03,.02,.3),hc,1,[0,hy+.185,0],null,null,piv);add(cyl(.2,.2,.012,16),hc,1,[0,hy+.045,.005],null,[1,1,1.1],piv)}
    if(ht==='police'){add(cyl(.165,.175,.085,14),hc,1,[0,hy+.125,0],null,[1,1,1.05],piv);add(cyl(.18,.18,.016,14),'#0b0d14',1,[0,hy+.085,.02],null,[1,1,1.1],piv);add(box(.045,.045,.01),'#e6c04a',1,[0,hy+.125,.18],null,null,piv)}}
  if(role.mask){add(sph(.075,10,7),'#6d7782',1,[0,hy-.045,.12],null,[1.15,.85,.9],piv);for(const sd of[-1,1])add(cyl(.03,.03,.05,8),'#444b54',1,[sd*.075,hy-.055,.17],[PI/2,0,0],null,piv);
    add(box(.2,.05,.05),'#2a2f36',1,[0,hy+.018,.14],null,null,piv);for(const sd of[-1,1])add(cyl(.032,.032,.03,10),'#9fd7e8',1,[sd*.058,hy+.015,.165],[PI/2,0,0],null,piv)}

  /* properti (di tangan kanan = bagian 3, kiri = 2) */
  const hr=[.178,.62,0];
  if(role.prop==='mop'){add(cyl(.011,.011,.78,6),'#f1c40f',3,[.2,.68,.07],null,null,hr);add(box(.13,.03,.05),'#e6b310',3,[.2,.31,.07],null,null,hr);add(box(.12,.05,.07),'#3a8fd8',3,[.2,.275,.075],null,null,hr)}
  if(role.prop==='radio'){add(box(.05,.09,.03),'#15171b',3,[.2,.37,.04],null,null,hr);add(cyl(.006,.006,.05,5),'#15171b',3,[.215,.43,.04],null,null,hr)}
  if(role.prop==='wrench'){add(box(.018,.2,.012),'#b9c0c8',3,[.2,.34,.045],[.3,0,0],null,hr);add(box(.05,.05,.014),'#b9c0c8',3,[.2,.45,.07],[.3,0,0],null,hr)}
  if(role.prop==='plant'){add(cyl(.045,.035,.06,8),'#c76a3a',3,[.2,.36,.06],null,null,hr);add(sph(.075,8,6),'#3fae4a',3,[.2,.46,.06],null,[1,.9,1],hr);add(sph(.05,8,6),'#58c85a',3,[.235,.5,.07],null,null,hr)}
  if(role.prop==='tablet'){add(box(.12,.16,.014),'#20242c',2,[-.2,.4,.07],[-.5,0,0],null,[-.178,.62,0]);add(box(.1,.14,.004),'#bfe0ff',2,[-.2,.4,.078],[-.5,0,0],null,[-.178,.62,0])}
  if(role.prop==='calc'){add(box(.07,.1,.012),'#2b2f38',2,[-.2,.4,.06],[-.4,0,0],null,[-.178,.62,0])}
  if(role.prop==='bin'){add(box(.17,.2,.14),'#2fa04a',3,[.25,.34,.06],null,null,hr);add(box(.18,.03,.15),'#238238',3,[.25,.45,.06],null,null,hr);add(box(.06,.06,.01),'#ffffff',3,[.25,.34,.135],null,null,hr)}
  if(role.prop==='spray'){add(cyl(.05,.05,.2,10),'#c8ced6',0,[0,.52,-.15],null,null);add(cyl(.01,.01,.22,5),'#222',3,[.2,.34,.12],[1.2,0,0],null,hr)}

  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aP',new T.Float32BufferAttribute(A,4));
  return g}

/* ---------- material dengan animasi jalan ---------- */
const U={uT:{value:0}};
function material(){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.5});
  m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;attribute float aPh;attribute float aSp;uniform float uT;float cA;mat3 cR;float cB;\nmat3 swingX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0., 0.,c,s, 0.,-s,c);}')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float w=uT*7.5+aPh;float pt=aP.w;cA=0.;cB=abs(sin(w))*.022*aSp+sin(uT*1.6+aPh)*.004;\n if(pt>3.5&&pt<4.5)cA=sin(w)*.62*aSp;else if(pt>4.5)cA=-sin(w)*.62*aSp;else if(pt>1.5&&pt<2.5)cA=-sin(w)*.5*aSp+sin(uT*1.3+aPh)*.035*(1.-aSp);else if(pt>2.5&&pt<3.5)cA=sin(w)*.5*aSp-sin(uT*1.3+aPh+1.)*.035*(1.-aSp);\n cR=swingX(cA);objectNormal=cR*objectNormal;}')
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=cR*(transformed-aP.xyz)+aP.xyz;transformed.y+=cB;');
  };
  m.customProgramCacheKey=()=>'ocstoon';return m}

/* ---------- InstancedMesh siap pakai ---------- */
function makeMesh(roleKey,cap){const g=build(R[roleKey]);const ph=new Float32Array(cap),sp=new Float32Array(cap);
  g.setAttribute('aPh',new T.InstancedBufferAttribute(ph,1));g.setAttribute('aSp',new T.InstancedBufferAttribute(sp,1));
  const im=new T.InstancedMesh(g,material(),cap);im.count=0;im.frustumCulled=false;im.userData.role=roleKey;return im}
window.OCS_TOON={ROLES:R,build,material,makeMesh,uniforms:U,setTime:t=>{U.uT.value=t}};
})();
