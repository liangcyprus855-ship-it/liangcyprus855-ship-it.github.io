(() => {
  const main = document.querySelector('main');
  const notes = window.feedNotes;
  const projects = new Map(window.projects.map(p=>[p.id,p]));
  const slug = location.pathname.match(/\/feed\/([^/]+)(?:\/index\.html|\/)?$/)?.[1] || new URL(location.href).searchParams.get('note');
  const index = notes.findIndex(n=>n.slug===slug);
  const wide = matchMedia('(min-width:1200px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const href = window.pageHref;
  const ratios = [.753247,.753247,.753247,.753247,1,1,.832792,.936688,.753247,1,.958678];
  function tag(type, klass, text) {
    const el=document.createElement(type);
    if(klass) el.className=klass;
    if(text) el.textContent=text;
    return el;
  }
  function image(project,priority=false) {
    const img=tag('img');
    img.alt=project.alt;
    img.width=project.width;
    img.height=project.height;
    img.loading=priority?'eager':'lazy';
    img.decoding='async';
    img.draggable=false;
    img.src=project.src;
    return img;
  }
  function card(note,priority=false) {
    const p=projects.get(note.id);
    const a=tag('a','feed-entry');
    a.href=href('feed/'+note.slug);
    a.setAttribute('aria-label',note.title);
    const media=tag('div','feed-visual');
    media.dataset.cursor='arrow';
    media.style.setProperty('--fr',ratios[notes.indexOf(note)]);
    const img=image(p,priority);
    if(p.width<p.height){
      img.sizes='(min-width:1200px) calc((100vw - 160px) / 3), (min-width:810px) 66vw, 100vw';
      img.srcset=p.thumb+' '+Math.round(p.width*884/p.height)+'w, '+p.src+' '+p.width+'w';
    }
    media.append(img);
    const copy=tag('div','feed-label');
    copy.append(tag('p','feed-topic',note.date),tag('h2','',note.title),tag('p','feed-summary',note.description));
    a.append(media,copy);
    return a;
  }
  function reveal() {
    const observer=new IntersectionObserver(entries=>{
      for (const {isIntersecting,target} of entries) if(isIntersecting) {
        target.classList.add('in-view');
        observer.unobserve(target);
      }
    },{rootMargin:'0px 0px -5%'});
    main.querySelectorAll('.feed-visual,.feed-pull').forEach(el=>observer.observe(el));
    return ()=>observer.disconnect();
  }
  function article() {
    document.body.classList.add('feed-detail');
    const note=notes[index], p=projects.get(note.id);
    document.title=note.title+' · CGWANG 王氏教育厦门校区';
    const wrap=tag('article','feed-article');
    const count=tag('div','feed-count');
    count.append(tag('div','',notes.length-index+' / '+notes.length));
    const intro=tag('div','feed-title');
    intro.append(tag('p','feed-topic',note.date),tag('h1','',note.title),tag('p','feed-summary',note.description));
    const cover=tag('div','feed-cover');
    const visual=tag('div','feed-visual');
    visual.append(image(p,true));
    cover.append(tag('div','feed-mask'),visual);
    const first=tag('section','feed-text');
    first.append(tag('p','',note.lead),tag('p','',p.focus),tag('span','feed-section-tag','/ A'));
    const quote=tag('blockquote','feed-pull',note.quote);
    const last=tag('section','feed-text');
    const relatedWork=tag('a','feed-related','查看作品《'+p.title+'》 ↗');
    relatedWork.href=href('work/'+p.slug);
    last.append(tag('p','',p.detail),tag('p','',note.close),relatedWork,tag('span','feed-section-tag','/ B'));
    const more=tag('section','feed-read-more');
    const next=tag('div','feed-next');
    for(let n=1;n<=2;n++){
      const link=card(notes[(index+n)%notes.length]);
      link.prepend(tag('div','feed-mask'));
      next.append(link);
    }
    const moreLink=tag('a','','Read More');
    moreLink.href=href('feed');
    const heading=tag('h2');
    heading.append(moreLink);
    more.append(heading,next);
    wrap.append(count,intro,cover,first,quote,last,more);
    main.append(wrap);
    reveal();
  }
  function list() {
    const wrap=tag('section','feed-list');
    const intro=tag('div','feed-list-intro');
    intro.append(tag('h1','','Studio Notes'),tag('p','feed-summary','CGWANG 王氏教育厦门校区创作手记。跟着 11 个案例，看看树影怎样引导视线、提包的动作该在哪里剪，以及一只背包怎样改变角色的故事。'));
    const body=tag('div','feed-entries');
    body.append(tag('div','feed-mask'),...notes.map((n,i)=>card(n,i===0)));
    wrap.append(intro,body);
    main.append(wrap);
    return reveal();
  }
  function ticker() {
    const board=tag('section','feed-ticker');
    board.setAttribute('aria-label','CGWANG 王氏教育厦门校区创作手记');
    main.append(board);
    const columns=[50,-75,25].map((speed,i)=>{
      const lane=tag('div','feed-lane');
      const track=tag('div','feed-track');
      const set=tag('div','feed-set');
      notes.filter((_,j)=>j%3===i).forEach((note,n)=>set.append(card(note,n===0)));
      const copy=set.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);
      track.append(set,copy);
      lane.append(track);
      board.append(lane);
      const state={lane,track,set,speed,offset:0,velocity:0,period:0,touch:null};
      const measure=()=>state.period=set.getBoundingClientRect().height;
      state.observer=new ResizeObserver(measure);
      state.observer.observe(set);
      measure();
      function move(delta) {
        if(!state.period)return;
        state.offset=((state.offset+delta)%state.period+state.period)%state.period;
        track.style.transform='translate3d(0,'+(-state.offset)+'px,0)';
      }
      lane.addEventListener('wheel',e=>{
        if(e.ctrlKey || !e.deltaY)return;
        e.preventDefault();
        const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?lane.clientHeight:1);
        state.speed=Math.sign(delta)*Math.abs(speed);
        if(reduced.matches) move(delta);
        else state.velocity=Math.sign(delta)*Math.min(5500,Math.abs(delta)*24);
      },{passive:false});
      lane.addEventListener('pointerleave',()=>state.velocity=0);
      lane.addEventListener('touchstart',e=>{state.touch=e.touches[0].clientY;state.velocity=0},{passive:true});
      lane.addEventListener('touchmove',e=>{
        if(state.touch===null||e.touches.length!==1)return;
        const y=e.touches[0].clientY;
        move(state.touch-y);
        state.touch=y;
      },{passive:true});
      for(const end of ['touchend','touchcancel'])lane.addEventListener(end,()=>state.touch=null);
      lane.addEventListener('focusin',e=>{
        if(!e.target.matches(':focus-visible'))return;
        state.focused=true;
        lane.scrollTop=0;
        const offset=e.target.getBoundingClientRect().top-lane.getBoundingClientRect().top;
        move(offset);
      });
      lane.addEventListener('focusout',()=>state.focused=false);
      state.move=move;
      return state;
    });
    let prev=performance.now()+2000,frame;
    function tick(now){
      const dt=Math.min((now-prev)/1000,.05);
      if(dt>0){
        prev=now;
        for(const col of columns) {
          if(col.focused||col.touch!==null)continue;
          col.move((col.speed+col.velocity)*dt);
          col.velocity*=Math.exp(-4.6*dt);
        }
      }else if(columns.some(c=>c.velocity))prev=now;
      frame=requestAnimationFrame(tick);
    }
    if(!reduced.matches)frame=requestAnimationFrame(tick);
    return ()=>{
      cancelAnimationFrame(frame);
      columns.forEach(c=>c.observer.disconnect());
    };
  }
  if(index>=0) article();
  else {
    let stop;
    function render(){
      stop?.();
      main.replaceChildren();
      stop=wide.matches?ticker():list();
    }
    wide.addEventListener('change',render);
    reduced.addEventListener('change',render);
    render();
  }
})();
