import * as T from '../vendor/three/three.module.min.js';

const tau = 2*Math.PI;
const vec = (x,y,z) => new T.Vector3(x,y,z);
const group = () => new T.Group();
function add(parent,geometry,material,x=0,y=0,z=0) {
  const mesh = new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
function pipe(points,radius,steps=48) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points),steps,radius,9,false);
}
function metal(color,shine=70) {
  return new T.MeshPhongMaterial({color,specular:0xffedd6,shininess:shine});
}
const brass=metal(0xe58c3a), jade=metal(0x24a38a), ivory=metal(0xffefc5,35);
const coral=metal(0xe85f29), ink=metal(0x123831,42), mint=metal(0x83dbb8);
const wire = new T.MeshBasicMaterial({color:0xffdca3,transparent:true,opacity:.48});
const bead = new T.SphereGeometry(1,24,16);
const brick = new T.BoxGeometry();
function ball(parent,mat,r,...at) {
  const b = add(parent,bead,mat,...at);
  b.scale.setScalar(r);
  return b;
}
function block(parent,mat,size,...at) {
  const mesh = add(parent,brick,mat,...at);
  mesh.scale.set(...size);
  return mesh;
}
function hoop(parent,r,t,mat,rx=0,ry=0) {
  const ring = add(parent,new T.TorusGeometry(r,t,10,100),mat);
  ring.rotation.set(rx,ry,0);
  return ring;
}
function poly(parent,type,mat,s) {
  const geometry = new type(s);
  const mesh = add(parent,geometry,mat);
  const edges = new T.LineSegments(new T.EdgesGeometry(geometry),new T.LineBasicMaterial({color:0xffe0a4}));
  edges.scale.setScalar(1.012);
  mesh.add(edges);
  return mesh;
}
function gear(parent,r,mat,n) {
  const shape = new T.Shape();
  for(let i=0;i<n*4;i++) {
    const a = tau*i/(n*4);
    const radius = i%4<2 ? r : r*.86;
    const v = [Math.cos(a)*radius,Math.sin(a)*radius];
    if (i) shape.lineTo(...v); else shape.moveTo(...v);
  }
  shape.closePath();
  const hole=new T.Path();
  hole.absarc(0,0,r*.53,0,tau,true);
  shape.holes.push(hole);
  return add(parent,new T.ExtrudeGeometry(shape,{depth:r*.22,bevelThickness:.018,bevelSize:.015,bevelSegments:2}),mat);
}
function keycap(parent) {
  const cap = group();
  parent.add(cap);
  const s = new T.Shape();
  s.moveTo(-.57,-.72);
  s.lineTo(.57,-.72); s.quadraticCurveTo(.72,-.72,.72,-.57);
  s.lineTo(.72,.57); s.quadraticCurveTo(.72,.72,.57,.72);
  s.lineTo(-.57,.72); s.quadraticCurveTo(-.72,.72,-.72,.57);
  s.lineTo(-.72,-.57); s.quadraticCurveTo(-.72,-.72,-.57,-.72);
  const geometry = new T.ExtrudeGeometry(s,{depth:.3,bevelSize:.07,bevelThickness:.08,bevelSegments:4});
  add(cap,geometry,coral,0,0,-.2);
  add(cap,geometry,ink,0,0,-.32);
  const lines = [[[-.31,.21],[-.54,0],[-.31,-.21]],[[.10,.34],[-.10,-.34]],[[.31,.21],[.54,0],[.31,-.21]]];
  lines.forEach(points=>{
    const path = new T.CurvePath();
    for(let i=1;i<points.length;i++) path.add(new T.LineCurve3(vec(...points[i-1],.20),vec(...points[i],.20)));
    add(cap,new T.TubeGeometry(path,12,.044,8),ivory);
  });
  return cap;
}

// A tapered sweep follows each satellite on its actual inclined orbit.
// Build it once, then rotate it as a unit with the bead.
function comet(orbit,radius,material) {
  const carrier=group();
  orbit.add(carrier);
  ball(carrier,material,.026,radius,0,0);
  const tail=new T.TorusGeometry(radius,.013,8,48,1.12);
  const pos=tail.attributes.position;
  const colors=[];
  for(let j=0;j<pos.count;j++) {
    const u=tail.attributes.uv.getX(j);
    const a=u*1.12, cx=radius*Math.cos(a), cy=radius*Math.sin(a);
    pos.setXYZ(j,cx+(pos.getX(j)-cx)*u,cy+(pos.getY(j)-cy)*u,pos.getZ(j)*u);
    const c=material.color;
    colors.push(c.r+.22,c.g+.18,c.b+.13,.9*u*u);
  }
  tail.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  add(carrier,tail,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending
  })).rotation.z=-1.12;
  return carrier;
}

// A hollow competition cup with a turned stem, rolled rim and swept handles.
function trophy(parent) {
  const cup=group();
  parent.add(cup);
  const profile=[
    [0,-.8],[.52,-.8],[.52,-.67],[.36,-.62],[.32,-.54],[.14,-.5],
    [.10,-.25],[.16,-.18],[.33,-.09],[.46,.06],[.52,.24],[.57,.65],
    [.60,.69],[.6,.74],[.52,.74],[.46,.25],[.39,.09],[.26,-.035],[.12,-.1],[0,-.11]
  ].map(([r,h])=>new T.Vector2(r,h));
  add(cup,new T.LatheGeometry(profile,48),brass);
  for(const side of [-1,1]) {
    const points=[[.53,.54],[.84,.59],[.90,.42],[.78,.17],[.42,.02]];
    add(cup,pipe(points.map(([u,v])=>vec(side*u,v,0)),.059,24),brass);
  }
  block(cup,ink,[1.16,.23,.88],0,-.9,0);
  block(cup,brass,[.62,.12,.025],0,-.9,.45);
  const star=new T.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+tau*i/10, r=i%2?.105:.225;
    if(i) star.lineTo(r*Math.cos(a),r*Math.sin(a));
    else star.moveTo(0,r);
  }
  star.closePath();
  add(cup,new T.ExtrudeGeometry(star,{depth:.03,bevelEnabled:false}),ink,0,.36,.546).rotation.x=.12;
  return cup;
}

// Loose parts around the cover photograph.
function cover() {
  const g=group();
  const cap=keycap(g);
  const cup=trophy(g);
  const gem=poly(g,T.IcosahedronGeometry,jade,.95);
  const coilPoints=Array.from({length:110},(_,i)=>{
    const a=i/109*tau*4.5;
    return vec(.42*Math.cos(a),.42*Math.sin(a),i/109*2-1);
  });
  const coil=add(g,pipe(coilPoints,.075,120),mint);
  const track=hoop(g,1,.0016,wire);
  const track2=hoop(g,1.15,.0012,wire);
  const satellites=[brass,ivory,jade,coral].map((m,i)=>
    i%2 ? comet(track2,1.15,m) : comet(track,1,m));
  const items=[cap,cup,gem,coil];
  const positions=[[.78,.5,.19],[-.78,-.46,.205],[.76,-.59,.14],[-.69,.63,.13]];
  g.update=(t,scroll,x,y,spread,paused)=>{
    items.forEach((mesh,i)=>{
      const [u,v,size] = positions[i];
      const wave=t*(.85+i*.12)+i*1.8;
      const arrival=paused ? 0 : (1-T.MathUtils.smootherstep(t,.1+i*.08,1.3+i*.08));
      const drift=1+arrival*.45+spread*.25;
      mesh.scale.setScalar(size*(1-arrival*.75));
      mesh.position.set(u*drift+Math.cos(wave)*.044+x*.06, v*drift+Math.sin(wave)*.055-y*.05,
        .06*Math.cos(wave)-arrival*.87);
      mesh.rotation.set(.33+Math.sin(wave)*.32+y*.5, (i===0?.28:wave*.58)+x*.54+scroll*1.4+arrival*3,
        (i===0?-.32+Math.sin(t)*.1:wave*.38)+arrival*(i%2?1:-1));
    });
    cup.rotation.set(.18+.12*Math.sin(t)+y*.23, .36*Math.sin(t*.86)+x*.46+scroll*1.4, -.2+.11*Math.cos(t));
    track.rotation.set(.95+.14*Math.sin(t*.6),.18,.25,'ZXY');
    track2.rotation.set(1.04,-.1,-.93+.09*Math.cos(t*.55),'ZXY');
    satellites.forEach((b,i)=>{
      b.rotation.z=t*(.54+i*.09)+1.6*i+scroll*1.7;
    });
  };
  return g;
}
function processor() {
  const g=group();
  const levels=[];
  for(let layer=0;layer<3;layer++) {
    const plate=group();g.add(plate);levels.push(plate);
    block(plate,[ink,jade,ink][layer],[1.15,.11,1.15]);
    for(let j=-3;j<=3;j++) for(const side of [-1,1]) {
      block(plate,brass,[.14,.045,.065],side*.62,0,j*.14);
      block(plate,brass,[.065,.045,.14],j*.14,0,side*.62);
    }
  }
  const chip=levels[2];
  block(chip,brass,[.8,.05,.8],0,.08,0);
  block(chip,ink,[.73,.05,.73],0,.115,0);
  for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) block(chip,mint,[.165,.045,.165],i*.217,.16,j*.217);
  g.update=(t,scroll,x,y,spread)=>{
    levels.forEach((p,i)=>{
      p.position.y=(i-1)*(.36+.12*Math.sin(t*1.5)+.57*spread);
      p.rotation.y=(i-1)*(.15*Math.sin(t)+spread*1.25);
    });
    g.rotation.set(.46+.12*Math.sin(t),t*.35+.68,0,'XYZ');
  };
  return g;
}
function connection() {
  const g=group();
  const rings=[brass,coral,mint].map((m,i)=>{
    const ring=hoop(g,.46,.103,m,0,0);
    const a=tau*i/3;
    ring.rotation.set(.7,0,a,'ZXY');
    ring.position.set(-Math.sin(a)*.365,Math.cos(a)*.365,0);
    return ring;
  });
  g.update=t=>{ g.rotation.set(.3*Math.sin(t),.4*Math.cos(t*.7),t*.26); rings.forEach((r,i)=>r.rotation.x=.64+.25*Math.sin(t+i)); };
  return g;
}
function graph() {
  const g=group();
  const cage=new T.IcosahedronGeometry(.84);
  const lines=new T.LineSegments(new T.EdgesGeometry(cage),new T.LineBasicMaterial({color:0xf4ca8a,transparent:true,opacity:.85}));
  g.add(lines);
  const verts=cage.getAttribute('position');
  const seen=new Set(), pulses=[];
  for(let i=0;i<verts.count;i++){
    const v=new T.Vector3().fromBufferAttribute(verts,i);
    const key=v.toArray().join();
    if(seen.has(key)) continue;
    seen.add(key);
    pulses.push({end:v,dot:ball(g,ivory,.028)});
    ball(g,[brass,ivory,jade][i%3],.09,...v.toArray());
    add(g,pipe([vec(0,0,0),v.clone().multiplyScalar(.5),v],.007,3),jade);
  }
  const core=poly(g,T.OctahedronGeometry,coral,.42);
  g.update=(t,scroll,x,y,spread)=>{
    g.rotation.set(t*.19,t*.41,.4);
    core.rotation.set(t,-t*.9,t*.4);
    core.scale.setScalar(1+.07*Math.sin(t*3)-spread*.54);
    pulses.forEach(({end,dot},i)=>{
      const phase=(t*.62+i*.382)%1;
      dot.position.copy(end).multiplyScalar(.33+.63*phase);
      dot.scale.setScalar(.036*Math.sin(Math.PI*phase));
    });
  };
  return g;
}
function mechanics() {
  const g=group();
  const a=gear(g,.58,brass,16), b=gear(g,.36,jade,10), c=gear(g,.29,coral,8);
  a.position.set(-.29,-.18,0); b.position.set(.36,.43,0); c.position.set(.53,-.23,0);
  g.update=t=>{a.rotation.z=t*.44; b.rotation.z=-t*.704+.22; c.rotation.z=-t*.88+.15; g.rotation.set(-.3+.2*Math.sin(t),Math.cos(t*.76)*.49,0);};
  return g;
}
function plane() {
  const g=group();
  const nose=vec(1,.22,0),tail=vec(-.68,-.16,0),keel=vec(-.68,-.54,0);
  for(const side of [-1,1]) {
    const wing=vec(-.94,-.02,side*.79);
    const fold=vec(-.58,-.21,side*.09);
    for(const [points,colour] of [[[nose,wing,fold],ivory],[[nose,fold,keel],brass],[[nose,keel,tail],coral]]) {
      const geo=new T.BufferGeometry().setFromPoints(points);
      geo.computeVertexNormals();
      const m=colour.clone();m.side=T.DoubleSide;
      add(g,geo,m);
    }
  }
  g.update=(t,scroll,x,y,spread)=>{
    g.position.set(-1.2*spread,-.46*spread,.65*spread);
    g.rotation.set(.54+.24*Math.cos(t)+spread,-.52+Math.sin(t)*.18,.24+.15*Math.sin(t)-spread*.6);
  };
  return g;
}

export function createScene(canvas) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(38,1,1,8000);
  scene.add(new T.HemisphereLight(0xfff7df,0x536a64,1.48));
  for(const [color,power,location] of [
    [0xffeed3,2.55,[-3,6,5]], [0x9fffe2,2.3,[3,1,-3]], [0xffae6b,1.1,[4,-4,2]]
  ]){
    const light = new T.DirectionalLight(color,power);
    light.position.set(...location);scene.add(light);
  }
  const models=[cover(),processor(),connection(),graph(),mechanics(),plane()];
  const pivots=models.map(model=>{
    const pivot=group();
    pivot.add(model);
    scene.add(pivot);
    return pivot;
  });
  const dustGeo=new T.BufferGeometry();
  const parts=new Float32Array(220*3);
  for(let i=0;i<parts.length;i++) parts[i]=Math.random()-.5;
  dustGeo.setAttribute('position',new T.BufferAttribute(parts,3));
  const dust=new T.Points(dustGeo,new T.PointsMaterial({
    color:0xffe7b8,size:1.65,transparent:true,opacity:.6,sizeAttenuation:false,depthWrite:false
  }));
  scene.add(dust);
  // Keep 3D electronics at the edges, behind the readable content.
  const chips=Array.from({length:6},(_,i)=>{
    const chip=group();
    scene.add(chip);
    block(chip,ink,[1.1,1.1,.18]);
    block(chip,i%2?jade:brass,[.73,.73,.08],0,0,.11);
    block(chip,ink,[.55,.55,.07],0,0,.17);
    for(let j=-2;j<=2;j++) for(const side of [-1,1]) {
      block(chip,brass,[.2,.065,.08],side*.62,j*.18,0);
      block(chip,brass,[.065,.2,.08],j*.18,side*.62,0);
    }
    return chip;
  });
  let width,height,ratio,lastDensity,slow=0;
  function resize(w,h){
    const density=devicePixelRatio||1;
    if (width===w && height===h && density===lastDensity) return;
    width=w;height=h;lastDensity=density;
    // Keep fine edges on Retina screens without rendering an unbounded framebuffer.
    ratio=Math.max(1,Math.min(density,width<850?2.5:2.25,Math.sqrt(5000000/(width*height))));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.position.z=height/(2*Math.tan(camera.fov*Math.PI/360));
    camera.far=camera.position.z*6;
    camera.updateProjectionMatrix();
    dust.scale.set(width*2,height*2,camera.position.z*.93);
  }
  function render({clock:t,slots,pos,x,y,lag,paused,dt}) {
    if (!paused && dt>.029) slow++;
    else slow=Math.max(0,slow-1);
    if (slow>36 && ratio>1) {
      ratio=Math.max(1,ratio-.35);
      renderer.setPixelRatio(ratio);
      slow=0;
    }
    const distance=pos/height;
    dust.position.set(-x*26,Math.sin(t*.26)*38+y*24,-camera.position.z*.4);
    dust.rotation.z=t*.022+distance*.045;
    for(let i=0;i<pivots.length;i++){
      const p=pivots[i], slot=slots[i];
      const shift=(slot.y-height/2)/height;
      p.visible=Math.abs(shift)<1.17;
      if(!p.visible) continue;
      const size=slot.w*(i ? .46 : 1);
      // Assemble the model on approach and separate it again as the chapter leaves.
      const spread=paused ? 0 : T.MathUtils.smootherstep(Math.abs(shift),.17,.65);
      p.scale.setScalar(size*(1-.25*spread));
      p.position.set(slot.x-width*.5, height*.5-slot.y+(paused?0:Math.sin(t*1.38+i)*size*.047),0);
      const sweep=paused?0:shift;
      p.rotation.set(-y*.28+lag*.6,x*.47+sweep*(i?2.6:.35)+slot.angle,-sweep*.23);
      models[i].update(t,paused?0:distance,x,y,spread,paused);
    }
    chips.forEach((chip,i)=>{
      const phase=i*2.399;
      const v=(i/chips.length+distance*.18+t*.016)%1;
      const u=(i%2===0?-1:1)*(.51+.012*Math.cos(t*.43+phase+distance));
      chip.visible=width>850 && v>.08 && v<.92;
      if (!chip.visible) return;
      chip.position.set(u*width-x*10,(v-.5)*height*1.5,-camera.position.z*.10);
      chip.scale.setScalar(Math.min(width*.036,height*.065)*(1+i%3*.18));
      chip.rotation.set(.36*Math.sin(t*.52+phase)+lag,t*.46+phase,phase+t*.14+distance*.65);
    });
    renderer.render(scene,camera);
  }
  return {resize,render};
}
