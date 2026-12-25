(() => {
  const $=s=>document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const wide=matchMedia('(min-width:1200px)');
  const stills=['evening-mail','night-drive','animated-study','wild-stride',
    'sunset-1001','after-dark','bridal-mirror','moonlit-cat']
    .map(slug=>collections.students.find(film=>film.slug===slug));
  const title=$('.st-lead h1');
  const logo=title.lastElementChild;
  function fit(){
    logo.style.transform='';
    logo.style.transformOrigin='left center';
    if(logo.offsetWidth>title.clientWidth)logo.style.transform='scaleX('+(title.clientWidth/Math.max(1,logo.offsetWidth))+')';
  }
  document.fonts.ready.then(fit);
  window.addEventListener('resize',fit);
  // Place each photograph where the pointer was. A fading frame stays still as the next arrives.
  const trail=$('.st-trail');
  const frames=[0,1,7,3,6,5,2,4].map(i=>{
    const photo=new Image();
    photo.src=stills[i].thumb;photo.alt='';photo.style.opacity='0';
    trail.append(photo);
    return photo;
  });
  let lastPoint,frame=0;
  function paint(x,y,force=false){
    if(reduce.matches)return;
    const area=trail.getBoundingClientRect();
    if(y<area.top||y>area.bottom){lastPoint=null;return}
    const mobile=innerWidth<810;
    if(!force&&lastPoint&&Math.hypot(x-lastPoint.x,y-lastPoint.y)<(mobile?72:151))return;
    lastPoint={x,y};
    const node=frames[frame++%frames.length];
    node.getAnimations().forEach(a=>a.cancel());
    node.style.left=(x-area.left-node.offsetWidth/2)+'px';
    node.style.top=(y-area.top-node.offsetHeight/2)+'px';
    trail.append(node);
    node.animate([{opacity:0},{offset:.11,opacity:1},{offset:.48,opacity:1},{opacity:0}],{duration:1050,easing:'linear'});
  }
  const intro=$('.st-intro');
  let touchOrigin;
  intro.addEventListener('pointermove',e=>{
    if(e.target.closest('a'))return;
    if(e.pointerType==='touch' && (!touchOrigin || Math.abs(e.clientX-touchOrigin.x)<=Math.abs(e.clientY-touchOrigin.y))) return;
    paint(e.clientX,e.clientY);
  });
  intro.addEventListener('pointerdown',e=>{
    touchOrigin=e.pointerType==='touch'?{x:e.clientX,y:e.clientY}:null;
    if(!e.target.closest('a'))paint(e.clientX,e.clientY,true);
  });
  intro.addEventListener('pointerleave',()=>lastPoint=null);
  const grid=$('.st-grid');
  const dialog=$('.portrait-viewer');
  const portrait=dialog.querySelector('img');
  let current=0,start;
  function select(n){
    current=(n+stills.length)%stills.length;
    const item=stills[current];
    portrait.src=item.src;
    portrait.alt=item.alt;
    dialog.querySelector('strong').textContent=item.title;
    dialog.querySelector('.pv-watch').href=pageHref('students/'+item.slug);
    dialog.querySelector('output').textContent=String(current+1).padStart(2,'0')+' / '+String(stills.length).padStart(2,'0');
  }
  const columns=[];
  const pairs=[[0,1],[5,2],[1,0],[4,1],[2,0],[6,2]];
  for(let i=0;i<3;i++){
    const col=document.createElement('div');col.className='st-column';
    for(const [index,hover] of pairs.slice(i*2,i*2+2)){
      const button=document.createElement('button');
      const item=stills[index];
      button.type='button';button.className='st-photo';
      button.innerHTML='<img alt="" src="'+item.thumb+'"><img alt="" src="'+item.shots[hover].src+'"><span><strong>'+item.title+'</strong><small>'+[item.author,item.field].filter(Boolean).join(' · ')+'</small></span>';
      button.addEventListener('click',()=>{
        select(index);
        dialog.showModal();
      });
      col.append(button);
    }
    columns.push(col);grid.append(col);
  }
  $('.pv-prev').onclick=()=>select(current-1);
  $('.pv-next').onclick=()=>select(current+1);
  $('.pv-close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(current+(e.key==='ArrowRight'?1:-1))}
  });
  portrait.onpointerdown=e=>{start=e.clientX;portrait.setPointerCapture(e.pointerId)};
  portrait.draggable=false;
  portrait.onpointerup=e=>{
    if(Math.abs(e.clientX-start)>42)select(current+(e.clientX<start?1:-1));
    else select(current+1);
  };
const statement=$('.st-statement h2');
  const prose=statement.textContent;
  statement.setAttribute('aria-label',prose);
  const pieces=Array.from(prose,c=>{
    const piece=document.createElement('span');
    piece.setAttribute('aria-hidden','true');piece.textContent=c;
    return piece;
  });
  statement.replaceChildren(...pieces);
  const clamp=n=>Math.max(0,Math.min(n,1));
  let queued=false;
  function parallax(){
    queued=false;
    const y=grid.getBoundingClientRect().top;
    const height=innerHeight;
    const moving=wide.matches&&!reduce.matches;
    const progress=clamp((height-y)/(height+grid.offsetHeight));
    columns.forEach((col,i)=>{
      col.style.transform=moving?'translateY('+([-150,-300,0][i]*(1-progress*2))+'px)':'';
    });
    const start=statement.getBoundingClientRect().top;
    const count=reduce.matches?pieces.length+5:(height-start)/(height*.68)*(pieces.length+5);
    const fade=moving?1-.945*clamp((height-y)/(height*.8)):1;
    statement.style.opacity=fade;
    pieces.forEach((piece,i)=>piece.style.opacity=(.095+.905*clamp((count-i)/5)).toFixed(2));
  }
  function update(){if(!queued){queued=true;requestAnimationFrame(parallax)}}
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  reduce.addEventListener('change',update);
  document.fonts.ready.then(update);
  parallax();

  // Use the browser's actual line breaks for the upward text reveals.
  const appear=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      appear.unobserve(target);
      if(!wide.matches||reduce.matches)continue;
      const node=target.firstChild;
      const range=new Range();
      const rows=[];
      for(let i=0;i<node.length;i++){
        range.setStart(node,i);range.setEnd(node,i+1);
        const r=range.getBoundingClientRect();
        if(!rows.length||r.top>rows.at(-1).top+15)rows.push({top:r.top,chars:''});
        rows.at(-1).chars+=node.data[i];
      }
      const original=target.textContent;
      target.setAttribute('aria-label',original);
      target.replaceChildren(...rows.map(({chars},i)=>{
        const mask=document.createElement('span'),line=document.createElement('span');
        mask.className='st-line-wrap';line.className='st-line';line.style.setProperty('--line',i);
        line.textContent=chars;mask.append(line);return mask;
      }));
      setTimeout(()=>{target.textContent=original;target.removeAttribute('aria-label')},850+rows.length*75);
    }
  },{rootMargin:'0px 0px -10%'});
  document.querySelectorAll('.st-list h3').forEach(el=>appear.observe(el));

  const film=$('.st-film'), track=film.firstElementChild;
  for(let pass=0;pass<2;pass++)for(const id of [50,37,48,46,47,54]){
    const p=projects.find(item=>item.id===id);
    const a=document.createElement('a'),img=new Image();
    a.href=pageHref('work/'+p.slug);a.draggable=false;
    if(pass){a.tabIndex=-1;a.setAttribute('aria-hidden','true')}
    img.width=p.width;img.height=p.height;img.loading='lazy';
    img.alt=p.alt;img.src=p.src;a.append(img);track.append(a);
  }
  let drag=null,moved=false,raf=0,playing=false,prev=0,pos=0,pausedUntil=0;
  function pan(delta){
    const loop=track.children[6].offsetLeft-track.children[0].offsetLeft;
    if(loop<=0)return;
    pos=((pos+delta)%loop+loop)%loop;
    film.scrollLeft=pos;
  }
  function run(now){
    if(!playing||reduce.matches){raf=0;return}
    if(!drag&&now>pausedUntil&&!film.matches(':focus-within'))pan(Math.min(50,now-prev)*.049);
    prev=now;raf=requestAnimationFrame(run);
  }
  function play(){if(!raf&&playing&&!reduce.matches)raf=requestAnimationFrame(run)}
  new IntersectionObserver(([entry])=>{playing=entry.isIntersecting;play()}).observe(film);
  reduce.addEventListener('change',play);
  film.onpointerdown=e=>{if(e.button===0){drag={x:e.clientX};moved=false}};
  film.onpointermove=e=>{
    if(!drag)return;
    const dist=drag.x-e.clientX;
    if(!moved&&Math.abs(dist)<5)return;
    moved=true;film.setPointerCapture(e.pointerId);drag.x=e.clientX;pan(dist);
  };
  function stop(){if(!drag)return;drag=null;pausedUntil=performance.now()+1200}
  window.addEventListener('pointerup',stop);
  window.addEventListener('pointercancel',stop);
  film.addEventListener('click',e=>{if(moved&&e.detail)e.preventDefault();moved=false},true);
  film.addEventListener('keydown',e=>{
    if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();pan(film.clientWidth*.66*(e.key==='ArrowRight'?1:-1))}
  });
  film.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){e.preventDefault();pan(e.deltaX);pausedUntil=performance.now()+1000}
  },{passive:false});
  const banner='<span>'+'Featured Project. '.repeat(3)+'</span>';
  $('.st-marquee').innerHTML=('<div>'+banner+banner+'</div>').repeat(2);
})();
