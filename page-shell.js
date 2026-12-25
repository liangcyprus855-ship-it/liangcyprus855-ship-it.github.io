(() => {
  const file=location.protocol==='file:';
  const page=document.body.dataset.page;
  const nav=[['work','Work'],['students','Students'],['studio','Studio'],['feed','Feed'],['contact','Contact']];
  window.pageHref = key => {
    let [route,hash] = key.split('#');
    if(route==='contact')route='contacts';
    if(route==='home')route='';
    const index=(route?route+'/':'')+'index.html';
    const path=file ? new URL(index,document.baseURI).href :
      '/'+(route==='404'||route.startsWith('legal/') ? index : route);
    return path+(hash?'#'+hash:'');
  };
  const items=nav.map(([key,name])=>'<a href="'+pageHref(key)+'" data-page="'+key+'"'+(page===key?' aria-current="page"':'')+'><span>'+name+'</span></a>').join('');
  const mast=document.querySelector('header.mast');
  mast.innerHTML='<a class="brand" href="'+pageHref('home')+'">CGWANG<span>®</span></a><nav class="wide-nav" aria-label="主导航">'+items+'</nav><button id="toggle" aria-controls="menu" aria-expanded="false">Menu</button>';
  const menu=document.querySelector('#menu');
  menu.innerHTML=items;
  menu.setAttribute('aria-label','主菜单');
  const footer=document.querySelector('body > footer');
  footer.classList.add('site-footer');
  footer.innerHTML=`
    <div class="signature"><a href="${pageHref('home')}" aria-label="CGWANG 首页"><span>CGWANG®</span></a><span>© 2021–26</span></div>
    <div class="footer-links">
      <section class="newsletter">
        <p>CGWANG 王氏教育厦门校区作品集。浏览 Work 中的图像与短片精选，或进入 Students 观看学生作品。</p>
        <form role="search">
          <input type="search" aria-label="搜索作品" placeholder="搜索作品、系列或类别" autocomplete="off" maxlength="50">
          <button type="submit" aria-label="查找作品"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>
          <output role="status"></output>
        </form>
      </section>
      <section class="directory"><h2>Explore</h2>
        <a data-page="work">Work</a><a data-page="students">Students</a><a data-page="studio">Studio</a><a data-page="contact">Contact</a>
      </section>
      <section class="directory"><h2>Legal</h2>
        <a data-page="legal/privacy-policy">Privacy Policy</a><a data-page="legal/terms-of-service">Terms of Service</a><a data-page="404">404</a>
      </section>
    </div>
    <div class="credits"><div><a data-page="home">CGWANG®</a>　<a href="#top">Back to top ↑</a></div><div>© 2026 CGWANG. All rights reserved.</div></div>`;
  document.body.id='top';
  const isWork=page==='work'||page==='students';
  const existing=document.querySelector('.promotion');
  if(!existing)document.body.insertAdjacentHTML('beforeend',`<aside class="promotion" aria-label="作品索引">
    <a class="preview" href="${pageHref('work#index')}" aria-label="查看全部作品"></a>
    <a class="buy" href="${pageHref('work#index')}"><span>作品索引　${collections.work.length}</span><span>All Works　↗</span></a>
  </aside>`);
  const mini=document.querySelector('.promotion .preview');
  const covers=page==='students' ? [4,7,0].map(i=>collections.students[i]) : [31,37,42].map(id=>projects.find(p=>p.id===id));
  mini.replaceChildren(...covers.map(item=>{
    const img=new Image();
    img.src=item.thumb;
    img.alt='';img.draggable=false;
    return img;
  }));
  if(!isWork || /\/(?:work|students)\/[a-z0-9-]+(?:\/index\.html|\/)?$/.test(location.pathname) || location.search.includes('project=')){
    const clock=document.createElement('div');
    clock.className='site-time';
    clock.innerHTML='<span>XIAMEN, CN</span><time></time>';
    document.body.append(clock);
    const formatter=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hour12:true});
    const tick=()=>clock.lastChild.textContent=formatter.format(new Date());
    tick(); setInterval(tick,15000);
  }
  const signature=footer.querySelector('.signature a');
  const word=signature.firstElementChild;
  function fitSignature(){
    if(!signature.clientWidth||!word.offsetWidth||Math.abs(signature.clientWidth-word.getBoundingClientRect().width)<.2)return;
    const size=parseFloat(getComputedStyle(word).fontSize);
    signature.style.setProperty('--word-size',size*signature.clientWidth/word.getBoundingClientRect().width+'px');
  }
  new ResizeObserver(fitSignature).observe(signature);
  document.fonts.ready.then(fitSignature);
  // A base URL keeps local resources portable, so in-page links need the actual document URL.
  for(const a of document.querySelectorAll('a[data-page],a[href^="#"]')) {
    if(a.dataset.page)a.href=pageHref(a.dataset.page);
    else a.href=new URL(a.getAttribute('href'),location.href).href;
  }
  const questions=document.querySelectorAll('.hm-answers details');
  questions.forEach(el=>el.addEventListener('toggle',()=>{
    if(el.open)questions.forEach(other=>{if(other!==el)other.open=false});
  }));
  const search=footer.querySelector('form');
  search.addEventListener('submit',e=>{
    e.preventDefault();
    const query=search.querySelector('input').value.trim().toLowerCase();
    if(!query){location.href=pageHref('work#index');return}
    const hits=[...collections.work,...collections.students].filter(p=>[p.author,p.section==='students'?'学生作品':'',p.video?'视频':'',p.title,p.subject,p.series,p.field,p.description,p.alt].join(' ').toLowerCase().includes(query));
    const out=search.querySelector('output');
    out.replaceChildren();
    if(!hits.length)out.textContent='没有匹配的作品，试试「产品」或「时尚」。';
    else for(const hit of hits){
      const a=document.createElement('a');a.href=pageHref((hit.section||'work')+'/'+hit.slug);a.textContent=(hit.section==='students'?'学生作品 · ':'')+hit.title;out.append(a);
    }
  });
  search.addEventListener('input',()=>search.querySelector('output').replaceChildren());
  const toggle=document.querySelector('#toggle');
  const desktop=matchMedia('(min-width:1200px)');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let open=false;
  function setMenu(next){
    if(open===next)return;
    open=next;
    menu.getAnimations({subtree:true}).forEach(a=>a.cancel());
    menu.inert=false;
    toggle.textContent=next?'Close':'Menu';
    toggle.setAttribute('aria-expanded',String(next));
    const duration=reduce.matches||desktop.matches?0:700;
    const timing={duration,easing:'cubic-bezier(.8,0,.2,1)',fill:'both'};
    const anim=menu.animate({transform:next?['translateY(-100%)','none']:['none','translateY(100%)']},timing);
    menu.querySelectorAll('span').forEach((node,i)=>node.animate({transform:next?['translateY(80px)','none']:['none','translateY(-80px)']},{...timing,delay:next&&duration?i*45:0}));
    document.querySelectorAll('body > main,body > footer,.promotion').forEach(node=>node.inert=next);
    anim.onfinish=()=>{
      if(open!==next)return;
      menu.inert=!next;
      if(!next){menu.getAnimations({subtree:true}).forEach(a=>a.cancel());toggle.focus({preventScroll:true})}
    };
  }
  toggle.addEventListener('click',()=>setMenu(!open));
  menu.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false)});
  window.addEventListener('keydown',event=>{if(event.key==='Escape'&&open)setMenu(false)});
  window.addEventListener('pageshow',()=>setMenu(false));
  desktop.addEventListener('change',()=>setMenu(false));
  document.querySelectorAll('.wide-nav a,.credits a').forEach(link=>{
    const label=link.textContent.trim().toUpperCase();
    const strip=document.createElement('span');
    strip.className='roll';strip.setAttribute('aria-hidden','true');
    link.setAttribute('aria-label',label);
    [...label].forEach((character,index)=>{
      const letter=document.createElement('span');letter.dataset.char=letter.textContent=character;
      letter.style.setProperty('--d',index*18+'ms');strip.append(letter);
    });
    link.replaceChildren(strip);
  });
  if(!matchMedia('(any-pointer:fine)').matches)return;
  const dot=document.createElement('div');
  dot.className='cursor';dot.setAttribute('aria-hidden','true');
  dot.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16h22m-9-9 9 9-9 9"/><path class="reverse" d="M13 8l-8 8 8 8"/></svg>';
  document.body.append(dot);
  let x,y,tx,ty,raf;
  function render(){
    x+=(tx-x)*.25;y+=(ty-y)*.25;
    dot.style.transform='translate3d('+x+'px,'+y+'px,0)';
    raf=Math.abs(tx-x)+Math.abs(ty-y)>.2?requestAnimationFrame(render):0;
  }
  const targetKind=el=>{
    const large=el.closest('.tile,[data-cursor="arrow"],.detail-next a,[data-cursor="drag"]');
    dot.classList.toggle('large',!!large);
    dot.classList.toggle('double',!!el.closest('[data-cursor="drag"]'));
    dot.classList.toggle('off',!large&&!!el.closest('a,button,.mast,#menu,form,.promotion,dialog,select,input,textarea,summary,video'));
  };
  document.addEventListener('pointerover',e=>targetKind(e.target));
  window.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    tx=e.clientX;ty=e.clientY;
    if(!dot.classList.contains('show')||reduce.matches){x=tx;y=ty}
    dot.classList.add('show');
    if(!raf)raf=requestAnimationFrame(render);
  });
  document.documentElement.addEventListener('pointerleave',()=>dot.classList.remove('show'));
  window.addEventListener('pagehide',()=>dot.classList.remove('show'));
})();
