function mountGallery(stage, projects, projectHref, reduce) {
  const board = stage.querySelector('#board');
  const student = document.body.dataset.page==='students';
  const stepX = 660, stepY = student ? 674 : 780, slant = student ? 226 : 292;
  // Each column advances by a stride coprime to its collection's length.
  const stride = student ? 5 : 6;
  const saved = history.state?.gallery;
  const x = Number.isFinite(saved?.x) ? saved.x : 0;
  const y = Number.isFinite(saved?.y) ? saved.y : 0;
  const state = {x,y,targetX:x,targetY:y,vx:0,vy:0};
  // Give each browser history entry its own position, including offline visits.
  document.addEventListener('click',e=>{
    if (!stage.offsetWidth || e.defaultPrevented || !e.target.closest('a')) return;
    history.replaceState({...history.state,gallery:{x:state.x,y:state.y}},'');
  });
  let drag, raf = 0, suppressClick = false;
  // These rings separate each series across the three closest tile directions.
  const images = new Map(projects.filter(p=>!p.video).map(p=>[p.id,p]));
  const imageOrder = [42,29,52,44,11,37,14,35,41,34,54,12,51,45,18,49,38,33,43,15,31,13,36,46,53,40,48,39,28,17,32,55,10,47,16,50,30];
  const items = student ? [0,3,2,5,10,7,6,9,8,13,4,1,12,11].map(i=>projects[i]) : imageOrder.map(id=>images.get(id));
  if(!student) {
    const spots=[5,9,13,18,22,26,31,35,39,43];
    projects.filter(p=>p.video).forEach((p,i)=>items.splice(spots[i],0,i===0?{...p,dy:38}:p));
  }
  const mod = (i,n) => ((i%n)+n)%n;
  function makeTile(item) {
    const a = document.createElement('a');
    a.className = 'tile';
    if (item.ink === 'black') {
      a.classList.add('ink-dark');
      a.style.color = 'black';
    }
    a.setAttribute('aria-label',item.title);
    a.href = projectHref(item.slug);
    a.draggable = false;
    a.style.width = item.w+'px';
    a.style.height = item.h+'px';
    const img = new Image();
    img.width = item.width;
    img.height = item.height;
    img.alt = item.alt;
    img.draggable = false;
    img.src = item.thumb;
    const name = document.createElement('div');
    name.className = 'caption';
    [...item.title].forEach((c,i)=>{
      const s = document.createElement('span');
      s.textContent = c;
      s.style.setProperty('--d',i*25+'ms');
      name.append(s);
    });
    a.append(img,name);
    markFilm(a,item);
    return a;
  }

  // Keep a small buffer either side of the viewport. Reuse cards as the user pans.
  const pool = items.map(()=>[]);
  function render() {
    const width = stage.clientWidth, height = stage.clientHeight;
    const originX = width/2 - 338 + state.x;
    const originY = height/2 + 230 + state.y;
    const used = new Uint8Array(items.length);
    const x0 = Math.ceil((-650-originX)/stepX), x1 = Math.floor((width+650-originX)/stepX);
    for (let c=x0;c<=x1;c++) {
      const baseY = originY + slant*c;
      const y0 = Math.ceil((-630-baseY)/stepY), y1 = Math.floor((height+630-baseY)/stepY);
      for (let row=y0;row<=y1;row++) {
        const slot = mod(row + stride*c,items.length);
        const item = items[slot], group = pool[slot], n = used[slot]++;
        if (!group[n]) {
          const node = makeTile(item);
          group.push({node,weight:2.5+Math.random()*2.5});
          board.append(node);
        }
        const {node,weight} = group[n];
        const x = originX + c*stepX + item.dx - item.w/2 + state.vx*weight;
        const y = baseY + row*stepY + item.dy - item.h/2 + state.vy*weight;
        if(node.hidden) node.hidden=false;
        node.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
        node.tabIndex = x+item.w>80 && y+item.h>80 && x<width-80 && y<height-80 ? 0 : -1;
      }
    }
    pool.forEach((copies,i)=>{
      for (let j=used[i];j<copies.length;j++) if(!copies[j].node.hidden) copies[j].node.hidden=true;
    });
  }
  function step() {
    const dx = (state.targetX-state.x)*.048, dy = (state.targetY-state.y)*.048;
    state.x += dx;
    state.y += dy;
    state.vx += (Math.max(-26,Math.min(dx,26))-state.vx)*.08;
    state.vy += (Math.max(-26,Math.min(dy,26))-state.vy)*.08;
    if (reduce.matches || Math.max(Math.abs(dx),Math.abs(dy),Math.abs(state.vx),Math.abs(state.vy)) < .001) {
      state.x = state.targetX;
      state.y = state.targetY;
      state.vx = state.vy = raf = 0;
    } else raf = requestAnimationFrame(step);
    render();
  }
  function move(x,y) {
    state.targetX = x;
    state.targetY = y;
    if (!raf) raf = requestAnimationFrame(step);
  }
  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const unit = [1,16,innerHeight][e.deltaMode] || 1;
    move(state.targetX-e.deltaX*unit*11/15,state.targetY-e.deltaY*unit*11/15);
  }, {passive:false});

  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    suppressClick = false;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,sx:state.targetX,sy:state.targetY};
  });
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId!==drag.id) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!suppressClick && Math.hypot(dx,dy)<4) return;
    if (!suppressClick) {
      suppressClick = true;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
    }
    move(drag.sx+dx*71/45,drag.sy+dy*71/45);
  });
  function release() {
    drag = null;
    stage.classList.remove('dragging');
  }
  for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,release);
  stage.addEventListener('click', e => {
    if (suppressClick && e.detail) e.preventDefault();
    suppressClick = false;
  },true);
  window.addEventListener('keydown',e=>{
    if (document.querySelector('dialog[open]') || !stage.offsetWidth || e.altKey || e.metaKey || e.ctrlKey) return;
    const arrow = {ArrowLeft:[230,0],ArrowRight:[-230,0],ArrowUp:[0,230],ArrowDown:[0,-230]};
    if (!Object.hasOwn(arrow,e.key)) return;
    e.preventDefault();
    const [x,y] = arrow[e.key];
    move(state.targetX+x,state.targetY+y);
  });
  window.addEventListener('resize',render);
  render();
}

function mountList(projects, projectHref) {
  const list = document.querySelector('#works');
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
  for (const project of projects) {
    const link = document.createElement('a');
    link.className = 'entry';
    link.href = projectHref(project.slug);
    const img = new Image();
    img.alt = project.alt;
    img.width=project.width;
    img.height=project.height;
    img.loading='lazy';
    img.decoding='async';
    img.src = project.thumb;
    const h = document.createElement('h2');
    h.textContent = project.title;
    const desc = document.createElement('p');
    desc.className = 'summary';
    desc.textContent = project.description;
    const info = document.createElement('span');
    info.className = 'byline';
    const credit=project.section==='students' && project.author;
    info.textContent = [credit,project.field,project.series].filter(Boolean).join('　/　');
    if(project.video){
      const poster=document.createElement('span');
      poster.append(img);
      markFilm(poster,project);
      link.append(poster);
    }else link.append(img);
    link.append(h,desc,info);
    list.append(link);
    observer.observe(img);
  }
}
