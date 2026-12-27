// CSS sheets and the WebGL scene share a single scroll position and clock.
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const pages = [...document.querySelectorAll('.chapter')];
const anchors = [...document.querySelectorAll('nav a')];
const papers = [...document.querySelectorAll('.paper-stack')];
const spaces = [$('.portrait'), ...document.querySelectorAll('.model-space')];
const progress = $('.progress');
const portrait = spaces[0];
const compact = matchMedia('(max-width:850px)');
const prefersStatic = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (n, low=0, high=1) => Math.max(low, Math.min(high, n));
let paused = prefersStatic.matches;
let current = -1, last = 0, clock = 0, frame = 0, stage;
let x = 0, y = 0, aimX = 0, aimY = 0, scroll = scrollY;
let width, height, maxScroll, starts, paperBounds, hero;
const spin = spaces.map(() => 0);
const angles = [...spin];

// Decorative editor layers share the scene clock. All elements are inert.
const plane = $('.source-plane');
const gutter = $('.gutter');
const minimap = $('.minimap');
const sortLines = document.querySelectorAll('.source-top code > span');
const command = $('.prompt span');
const output = $('.result span');
const originalCommand = command.textContent;
for(let i=0;i<64;i++) {
  const mark = document.createElement('i');
  mark.style.background = ['#9cf1cc','#ffd992','#9abaf0','#bfe4d8','#df9aca'][i%5];
  mark.style.marginLeft = (Math.floor(i/3)%4)*7+'%';
  mark.style.width = (14+(i*31)%64)+'%';
  minimap.append(mark);
}
function numberLines() {
  const count = Math.ceil(height/28);
  if (count === gutter.childElementCount) return;
  gutter.replaceChildren(...Array.from({length:count}, (_,i)=>{
    const row=document.createElement('span');
    row.textContent=String(i+1).padStart(2,'0');
    return row;
  }));
}
let lit, typed=-1;
function editorFrame(pos,lag) {
  const offset = paused ? 0 : Math.sin(clock*.36)*5;
  plane.style.transform = `translate3d(${-x*13}px,${offset-y*10-lag*65}px,0) rotateY(${x*2.4}deg)`;
  const row = gutter.children[Math.min(gutter.childElementCount-1,Math.floor((gutter.childElementCount-1)*pos/maxScroll))];
  if (row!==lit) {
    lit?.classList.remove('active-line');
    row?.classList.add('active-line');
    lit=row;
  }
  const n = paused ? originalCommand.length : Math.min(originalCommand.length,Math.floor(clock*12));
  if (typed!==n) {
    command.textContent=originalCommand.slice(0,n);
    typed=n;
  }
}

// Animate actual adjacent swaps in an insertion sort. Keep each bar's identity.
const chart = $('.algorithm svg');
const bars = [7,3,11,5,9,1,8,4,12,6,10,2].map((value,i)=>{
  const bar = document.createElementNS(chart.namespaceURI,'rect');
  bar.setAttribute('width',6);
  bar.setAttribute('height',value*2.25);
  bar.setAttribute('y',30-value*2.25);
  bar.setAttribute('rx',1);
  bar.style.transform = 'translateX('+i*10+'px)';
  chart.append(bar);
  return {value,bar};
});
let sorted=1, cursor=1, swaps=0, nextSwap=1.4;
function sortStep() {
  nextSwap = clock + .35;
  if (sorted === bars.length) {
    bars.sort((a,b)=> (a.value*7%13)-(b.value*7%13));
    sorted=cursor=1;
    swaps=0;
  } else if (cursor>0 && bars[cursor-1].value>bars[cursor].value) {
    [bars[cursor-1],bars[cursor]] = [bars[cursor],bars[cursor-1]];
    cursor--;
    swaps++;
  } else {
    cursor=++sorted;
    if (sorted===bars.length) nextSwap=clock+2;
  }
  output.textContent = sorted === bars.length ? 'sorted ✓' : swaps + (swaps===1 ? ' swap' : ' swaps');
  const active = sorted === bars.length ? 6 : cursor === sorted ? 2 : 4;
  sortLines.forEach((line,i)=>line.classList.toggle('executing',i===active));
  bars.forEach(({bar},i)=>{
    bar.style.transform='translateX('+i*10+'px)';
    bar.style.fill=i===cursor ? 'var(--amber)' : i<sorted ? '#86e2bd' : '#76b5aa';
  });
}

function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function resize() {
  width = root.clientWidth;
  height = innerHeight;
  numberLines();
  starts = pages.map(page => page.offsetTop);
  paperBounds = papers.map((paper,i) => [starts[i+1] + paper.offsetTop, paper.offsetHeight]);
  maxScroll = Math.max(1,root.scrollHeight - height);
  // Measure the layout position, independent of the portrait's parallax transform.
  hero = { x: (width-$('#intro').offsetWidth)/2 + portrait.offsetLeft + portrait.offsetWidth/2,
    y: $('.intro').offsetTop + portrait.offsetTop + portrait.offsetHeight/2,
    w: portrait.offsetWidth };
  stage?.resize(width,height);
  schedule();
}
function select(i) {
  if (current === i) return;
  current = i;
  anchors.forEach(a => {
    if (a.hash === '#' + pages[i].id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === pages.length - 1;
  $('#counter').textContent = '0' + (i+1) + ' / 0' + pages.length;
}
function jump(i) {
  if (!pages[i]) return;
  history.pushState(null,'','#' + pages[i].id);
  pages[i].scrollIntoView({behavior:paused?'instant':'smooth'});
  document.dispatchEvent(new CustomEvent("chapterjump",{detail:pages[i].id}));
}
$('#prev').onclick = () => jump(current-1);
$('#next').onclick = () => jump(current+1);
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select,[contenteditable]') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    jump(current+(e.key === 'ArrowRight'?1:-1));
  }
});
const legacy = {about:'intro',hero:'intro',achievements:'experience'};
if (legacy[location.hash.slice(1)]) document.getElementById(legacy[location.hash.slice(1)]).scrollIntoView();
prefersStatic.addEventListener('change', e => {
  paused = e.matches;
  schedule();
});
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  aimX = e.clientX / width * 2 - 1;
  aimY = e.clientY / height * 2 - 1;
}, {passive:true});
document.addEventListener('pointerleave', () => { aimX = aimY = 0; });
spaces.forEach((space,i) => {
  let drag;
  space.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0 || paused || e.target.closest('button')) return;
    drag = {x:e.clientX, value:spin[i]};
    space.setPointerCapture(e.pointerId);
  });
  space.addEventListener('pointermove',e=>{
    if (!drag) return;
    spin[i] = drag.value + (e.clientX - drag.x) * (i ? .018 : .006);
  });
  space.addEventListener('lostpointercapture',()=>{ drag=null; if (!i) spin[i]=0; });
});

function draw(now) {
  frame = 0;
  const dt = Math.min(.05,(now-last)/1000);
  last = now;
  if (!paused) clock += dt;
  const ease = 1 - Math.exp(-dt * 8);
  x = paused ? 0 : x + (aimX-x)*ease;
  y = paused ? 0 : y + (aimY-y)*ease;
  const pos = Math.max(0,scrollY);
  scroll += (pos-scroll)*(1-Math.exp(-dt*14));
  if (!paused && !compact.matches && pos<height && clock>=nextSwap) sortStep();
  const lag = paused ? 0 : clamp((pos-scroll)/height,-.45,.45);
  const slots = spaces.map((space,i)=>{
    angles[i] += (spin[i]-angles[i])*ease;
    if (!i) return {x:hero.x,y:hero.y-pos,w:hero.w,angle:angles[i]};
    const b = space.getBoundingClientRect();
    return {x:b.left+b.width/2,y:b.top+b.height/2,w:Math.min(b.width,b.height),angle:angles[i]};
  });
  editorFrame(pos,lag);
  const index = starts.findLastIndex(top => top <= pos+height*.43);
  select(pos >= maxScroll-2 ? pages.length-1 : Math.max(0,index));
  root.classList.toggle('scrolled',pos>26);
  progress.style.transform = 'scaleX('+clamp(pos/maxScroll)+')';
  const exit = paused ? 0 : clamp(pos/height);
  const lift = paused ? 0 : Math.sin(clock*1.35)*7;
  portrait.style.transform = paused ? '' :
    `translate3d(${x*12}px,${lift+y*8-exit*80}px,${-exit*260}px) rotateY(${x*11+angles[0]*57-exit*32}deg) rotateX(${-y*10+exit*16}deg) rotateZ(${exit*24}deg)`;
  papers.forEach((paper,i)=>{
    const [top,h] = paperBounds[i];
    if (!paused && (top-pos>height*1.35 || top+h-pos<-.35*height)) return;
    const remaining = (top-pos)/height;
    const enter = clamp((remaining-.42)/.64);
    const leave = clamp((.58-remaining-h/height)/.64);
    const sign = i%2 ? -1 : 1;
    const t = paused ? 0 : enter-leave;
    const magnitude = compact.matches ? .38 : 1;
    // Perspective magnifies edge displacement quadratically on tall, expanded sheets.
    const scale = Math.min(1, 1000/h);
    const roll = sign*(.65 + t*15*magnitude + lag*8)*scale;
    const angle = sign*(t*39*magnitude - x*1.9)*scale;
    const tilt = (t*-23*magnitude + lag*15 - y)*scale*scale;
    const depth = -Math.abs(t)*330*magnitude*scale;
    paper.style.transform = `translate3d(${sign*t*20*magnitude*scale}%,${-lag*55*scale}px,${depth}px) rotateY(${angle}deg) rotateX(${tilt}deg) rotateZ(${roll}deg)`;
    paper.style.setProperty('--fan', (sign*(3.7+Math.abs(t)*17+lag*10)*scale)+'deg');
  });
  stage?.render({clock,slots,pos,x,y,lag,paused,dt});
  if (!paused) schedule();
}
resize();
new ResizeObserver(resize).observe($('main'));
addEventListener('resize',resize);
addEventListener('scroll',schedule,{passive:true});
document.addEventListener('visibilitychange',schedule);
document.fonts.ready.then(resize);
if (window.SITE?.features.webgl !== false) {
  import('./objects.js').then(({createScene})=>{
    stage = createScene($('#universe'));
    resize();
  }).catch(err => {
    root.classList.add('no-gl');
    console.warn('Using the lightweight portfolio.',err.message);
  });
}
