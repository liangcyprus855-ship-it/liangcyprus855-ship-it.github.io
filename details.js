(() => {
  const esc = text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const number = n=>String(n).padStart(2,'0');
  const photo = (p,full=false)=>`<img src="${esc(full?p.src:p.thumb)}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" ${full?'fetchpriority="high"':''}>`;

  function addViewer(root,item) {
    const viewer = document.createElement('dialog');
    viewer.className = 'viewer';
    viewer.setAttribute('aria-label',item.title+' · 查看大图');
    viewer.innerHTML = `<div class="viewer-controls">
      <strong>${esc(item.title)}</strong>
      <div class="viewer-options">
        ${item.variant?'<button type="button" class="viewer-switch"></button>':''}
        <button type="button" class="viewer-zoom">放大</button>
        <button type="button" class="viewer-close" aria-label="关闭大图"></button>
      </div>
    </div><div class="viewer-window">${photo(item,true)}</div>`;
    document.body.append(viewer);
    const img = viewer.querySelector('img');
    const box = viewer.querySelector('.viewer-window');
    const zoom = viewer.querySelector('.viewer-zoom');
    const swap = viewer.querySelector('.viewer-switch');
    img.draggable = false;
    let alt = false, drag = null, moved = false;
    function setZoom(active, point) {
      const bounds = img.getBoundingClientRect();
      const x = point ? (point.clientX-bounds.left)/bounds.width : .5;
      const y = point ? (point.clientY-bounds.top)/bounds.height : .5;
      box.classList.toggle('enlarged',active);
      zoom.textContent=active?'适应屏幕':'放大';
      if (active) {
        box.scrollTo(img.clientWidth*x-box.clientWidth/2,img.clientHeight*y-box.clientHeight/2);
      } else box.scrollTo(0,0);
    }
    function switchImage(other) {
      alt = other;
      img.src = other ? item.variant : item.src;
      img.alt = other ? (item.variantAlt || item.alt) : item.alt;
      if(swap) swap.textContent = other ? '返回主图' : item.variantLabel;
      setZoom(false);
    }
    viewer.querySelector('.viewer-close').onclick=()=>viewer.close();
    img.addEventListener('pointerdown',e=>{
      moved = false;
      if (!box.classList.contains('enlarged') || e.pointerType!=='mouse' || e.button!==0) return;
      drag={x:e.clientX, y:e.clientY, left:box.scrollLeft, top:box.scrollTop};
      img.setPointerCapture(e.pointerId);
    });
    img.addEventListener('pointermove',e=>{
      if (!drag) return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if (!moved && Math.hypot(dx,dy)<4) return;
      moved=true;
      box.scrollTo(drag.left-dx,drag.top-dy);
    });
    img.addEventListener('lostpointercapture',()=>{drag=null});
    box.onclick=e=>{
      if (moved) {moved=false;return}
      if (e.target===box) viewer.close();
      else setZoom(!box.classList.contains('enlarged'),e);
    };
    zoom.onclick=()=>setZoom(!box.classList.contains('enlarged'));
    if(swap) swap.onclick=()=>switchImage(!alt);
    for (const btn of root.querySelectorAll('[data-zoom]')) {
      btn.onclick = ()=>{
        switchImage(btn.dataset.zoom==='variant');
        viewer.showModal();
      };
    }
  }

  function studies(item,related) {
    // Landscapes pair two close studies with a view of the complete work.
    if(!related.length) return '<section class="case-landscape" aria-label="全景与局部">'+
      ['left','right','full'].map((pos,i)=>'<button class="'+pos+'" data-zoom="main" aria-label="'+['画面左侧','画面右侧','完整画面'][i]+'，查看原图">'+photo(item,true)+'</button>').join('')+'</section>';
    const figures=[item,...related.slice(0,3)].map((p,i)=>{
      const attrs=i===0?'data-zoom="main" aria-label="放大查看全图"':'data-cursor="arrow" href="'+esc(projectHref(p.slug))+'"';
      const tag=i===0?'button':'a';
      return '<'+tag+' '+attrs+'><img src="'+esc(p.src)+'" width="'+p.width+'" height="'+p.height+'" alt="'+esc(p.alt)+'" loading="lazy"><span>'+esc(p.title)+'</span></'+tag+'>';
    });
    if(figures.length===3)figures.splice(1,0,'<button class="close-study" data-zoom="main" aria-label="画面局部，查看原图">'+photo(item,true)+'<span>局部细节</span></button>');
    return '<section class="detail-photos" aria-label="'+esc(item.series)+' 作品组图"><div>'+figures.slice(0,2).join('')+'</div><div>'+figures.slice(2).join('')+'</div></section>';
  }
  function nextCase(item) {
    const line = '<div>'+'Next Project. '.repeat(6)+'</div>';
    return `<section class="detail-next">
      <div class="detail-ticker" aria-hidden="true">${line}${line}</div>
      <a href="${esc(projectHref(item.slug))}" aria-label="下一件作品，${esc(item.title)}" style="color:${item.ink}">
        ${photo(item)}<strong>${esc(item.title)}</strong>
      </a>
    </section>`;
  }
  function playerMarkup(item) {
    return `<div class="film-cover">
      <div class="screen">
        <video controls playsinline preload="none" poster="${esc(item.src)}" width="${item.width}" height="${item.height}" src="${esc(item.video)}" aria-label="${esc(item.title)}"></video>
        <button type="button" class="play-film" aria-label="播放${esc(item.title)}"><span>${filmTime(item.duration)}</span></button>
      </div>
      <p class="film-status" role="status" hidden>暂时无法播放。<a href="${esc(item.video)}">打开视频文件</a></p>
    </div>`;
  }
  function scenes(item) {
    return `<section class="film-shots ${item.width<item.height?'vertical':''}" aria-label="分镜播放">
      ${item.shots.map(s=>`<button type="button" data-cue="${s.at}" aria-label="从 ${filmTime(s.at)} 播放，${esc(s.label)}">
        <span class="shot-photo"><img loading="lazy" src="${esc(s.src)}" width="${item.width}" height="${item.height}" alt=""></span>
        <span class="shot-name">${esc(s.label)}<time>${filmTime(s.at)}</time></span>
      </button>`).join('')}
    </section>`;
  }
  function mountPlayer(root) {
    const video=root.querySelector('video');
    const start=root.querySelector('.play-film');
    const status=root.querySelector('.film-status');
    video.controls=false;
    function play(time) {
      start.hidden=true;
      video.controls=true;
      if(time!==undefined) video.currentTime=time;
      video.play().catch(e=>{
        if(e.name==='AbortError')return;
        if(video.error)status.hidden=false;
        else if(video.paused)start.hidden=false;
      });
    }
    start.addEventListener('click',()=>play());
    video.addEventListener('play',()=>{start.hidden=true;video.controls=true;status.hidden=true});
    video.addEventListener('error',()=>{status.hidden=false});
    video.addEventListener('ended',()=>{start.hidden=false;video.controls=false});
    for(const shot of root.querySelectorAll('[data-cue]'))shot.addEventListener('click',()=>{
      play(Number(shot.dataset.cue));
      video.focus({preventScroll:true});
      video.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    });
    window.addEventListener('pagehide',()=>video.pause());
    document.querySelector('.catalog-dialog').addEventListener('close',()=>video.focus({preventScroll:true}));
    for(const trigger of document.querySelectorAll('[data-catalog],#toggle'))trigger.addEventListener('click',()=>video.pause());
  }
  window.showDetail = (slug,root,projects,section) => {
    const student=section==='students';
    const label=student?'Students':'Work';
    const index = projects.findIndex(p=>p.slug===slug);
    if(index<0) return;
    const item = projects[index];
    const next = projects[(index+1)%projects.length];
    const rank = p=>(p.seq-item.seq+item.total)%item.total;
    const related = item.video ? [] : projects.filter(p=>!p.video && p.series===item.series && p!==item).sort((a,b)=>rank(a)-rank(b));
    const tags=[item.field,item.subject,item.series].filter((x,i,a)=>a.indexOf(x)===i);
    const copy=(text,n)=>'<section class="detail-grid detail-copy"><div><p>'+esc(text)+'</p></div><h3 aria-hidden="true">/ '+n+'</h3></section>';
    const credit=student?(item.author||'学生作品'):'王氏教育厦门校区';
    const metrics=item.video ? [
      [number(index+1)+' / '+projects.length,student?'学生作品':'创作案例'],
      [filmTime(item.duration),'影片时长'],
      [item.width>item.height?'横屏':'竖屏','画幅'],
      [item.field,'作品类型']
    ] : [
      [number(index+1)+' / '+projects.length,'作品序号'],
      [item.width+' × '+item.height,'原图尺寸 · px'],
      [number(item.seq)+' / '+number(item.total),item.series],
      [item.width>item.height?'横幅':'竖幅',item.field],
    ];
    document.title = item.title+' — '+credit+' / CGWANG®';
    root.classList.add('detail-page');
    root.classList.toggle('film-page',!!item.video);
    root.innerHTML = `
      <article class="detail-story">
        <div class="detail-stamp" aria-hidden="true"><h3>${number(index+1)}</h3></div>
        <section class="detail-grid detail-intro ${item.width>item.height?'landscape':''}">
          ${item.video?playerMarkup(item):`<button class="detail-cover" data-zoom="main" aria-label="放大查看${esc(item.title)}">${photo(item,true)}</button>`}
          <div class="detail-info">
            <div>${item.video?`<div class="film-byline">${student?'学生作品':'创作案例'}　/　${esc(student&&item.author||item.field)}　·　${filmTime(item.duration)}</div>`:''}<h1>${esc(item.title)}</h1><p>${esc(item.description)}</p></div>
            <section><p class="detail-services">${tags.map(esc).join('　/　')}</p>
              ${item.video?'':`<div class="detail-actions">
                <button data-zoom="main">查看大图 ↗</button>
                ${item.variant?'<button data-zoom="variant">'+esc(item.variantLabel)+' ↗</button>':''}
              </div>`}
            </section>
          </div>
        </section>
        ${copy(item.focus,1)}
        <section class="detail-grid detail-quote"><h2>${esc(item.accent)}</h2></section>
        ${copy(item.detail,2)}
        <div class="detail-gallery"><div class="detail-mask"></div>${item.video?scenes(item):studies(item,related)}</div>
        ${copy(item.note,3)}
        <section class="detail-grid detail-data">
          <h2>${esc(item.title)}　/　${esc(item.subject)}</h2>
          <div>${metrics.map(([key,val])=>'<div><h3>'+esc(key)+'</h3><p>'+esc(val)+'</p></div>').join('')}</div>
        </section>
        <section class="detail-grid detail-credits">
          <div><p>${esc(credit)}　/　CGWANG®<br>${esc(item.field)}　·　${esc(item.series)}</p>
          <a href="${pageHref(student?'students':'studio')}"><span>${student?'Students':'Xiamen Campus'}</span><span>→</span></a></div>
          ${related.length>3?'<nav class="series-others" aria-label="同系列其他作品">'+related.slice(3).map(p=>'<a href="'+esc(projectHref(p.slug))+'">'+esc(p.title)+' ↗</a>').join('')+'</nav>':''}
        </section>
      </article>
      ${nextCase(next)}
      <nav class="detail-nav" aria-label="作品导航">
        <a href="${pageHref(section)}">返回 ${label}</a>
        <button data-catalog>全部作品</button>
        <a href="${esc(projectHref(next.slug))}">下一件　${esc(next.title)}</a>
      </nav>`;
    if(item.video)mountPlayer(root);
    else addViewer(root,item);
    const observer=new IntersectionObserver(rows=>{
      for(const r of rows) if(r.isIntersecting) {
        r.target.classList.add('open');
        observer.unobserve(r.target);
      }
    });
    root.querySelectorAll('.detail-quote,.detail-copy,.detail-data,.detail-photos a,.detail-photos button,.case-landscape button').forEach(node=>observer.observe(node));
  };
})();
