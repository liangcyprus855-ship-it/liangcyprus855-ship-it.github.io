(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const project = id => projects.find(p => p.id === Number(id));
  const href = p => pageHref('work/' + p.slug);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:809.98px)');
  const desktop = matchMedia('(min-width:1200px)');
  const clamp = x => Math.max(0, Math.min(1,x));
  all('[data-art]').forEach(a => { a.href = href(project(a.dataset.art)) });
  const intro = one('.hm-intro p');
  const mast = one('.mast .brand');
  const align = () => intro.style.textIndent = (mast.scrollWidth - parseFloat(getComputedStyle(mast).paddingLeft)*2 + 8) + 'px';
  new ResizeObserver(align).observe(mast);
  document.fonts.ready.then(align);
  align();

  const services = [
    ['AI 短剧与漫剧。从一段对白开始，把人物的动作和停顿画进分镜，让前后两个镜头接得上。',['剧本拆解','角色设定','分镜设计','AI 影像','剪辑配音']],
    ['影视制作。同一场追逐，先听见脚步声，还是先看见转角的人？试着换一次剪辑顺序。',['镜头语言','视频剪辑','视效合成','声音设计','调色']],
    ['游戏设计。给角色做一件常用的道具。轮廓要一眼认得出，表面的磨损也要符合使用习惯。',['游戏模型','道具设计','材质贴图','场景搭建','游戏特效']],
    ['数字绘画。把角色放进熟悉的场景，用姿态、配色和光影交代人物的性格。',['造型基础','色彩练习','角色原画','场景概念','插画设计']]
  ];
  one('.hm-service-list').innerHTML = services.map(([copy,tags],i) =>
    '<article><span>'+String.fromCharCode(65+i)+' /</span><div><h3>'+copy+'</h3><div>'+tags.map(t=>'<b>'+t+'</b>').join('')+'</div></div></article>').join('');
  const catalog = one('.hm-series-list');
  const series = new Set();
  projects.forEach(p=>{
    if (series.has(p.series)) return;
    series.add(p.series);
    const a = document.createElement('a');
    a.href = href(p);
    a.innerHTML='<strong>'+p.series+'</strong><span>'+p.field+'</span><span>×'+p.total+'</span>';
    catalog.append(a);
  });
  const reel = one('.hm-reel button');
  const reelArt = [49,50,47,48];
  let frame=0, timer;
  function play(want) {
    clearInterval(timer);
    reel.setAttribute('aria-pressed',String(want));
    reel.setAttribute('aria-label',want?'暂停作品选辑':'播放作品选辑');
    if(want)timer=setInterval(()=>{
      const p = project(reelArt[++frame % reelArt.length]);
      const img = new Image();
      img.alt = p.alt;
      img.src = p.src;
      img.onload = () => {
        if(reel.getAttribute('aria-pressed')==='true')reel.querySelector('img').replaceWith(img);
      };
    },3200);
  }
  let manualPause=false;
  reel.addEventListener('click',()=>{
    manualPause=reel.getAttribute('aria-pressed')==='true';
    play(!manualPause);
  });
  new IntersectionObserver(([entry])=>play(entry.isIntersecting && !manualPause && desktop.matches && !reduce.matches)).observe(reel);
  const numberStage=one('.hm-fixed');
  const stats=all('.hm-stat');
  const figures=['09','18',String(collections.work.length)].map((number,i)=>{
    const el=document.createElement('div');
    el.className='hm-photo-number';
    el.style.setProperty('--photo','url("'+project([50,17,37][i]).src+'")');
    el.innerHTML='<i>'+number[0]+'</i><i>'+number[1]+'</i>';
    stats[i].prepend(el.cloneNode(true));
    numberStage.append(el);
    return el;
  });
  const ticks = one('.hm-timeline div');
  function drawTicks() {
    ticks.innerHTML = Array.from({length:mobile.matches?4:12},(_,i)=>'<span>'+String(i+1).padStart(2,'0')+'</span>').join('');
  }
  drawTicks();
  mobile.addEventListener('change',drawTicks);

  const slides = [42,31,39,54,17].map(project);
  const frameLink = one('.hm-slide-img');
  const dots = one('.hm-dots');
  const caption = one('.hm-slides [aria-live]');
  let current = 0;
  function show(index) {
    current=(index+slides.length)%slides.length;
    const p=slides[current];
    one('.hm-slides strong').textContent='/ '+(current+1);
    const img=frameLink.querySelector('img');
    img.src=p.src;
    img.alt=p.alt;
    frameLink.href=href(p);
    caption.querySelector('p').textContent='“'+p.description+'”';
    caption.querySelector('a').textContent=p.title;
    caption.querySelector('a').href=href(p);
    caption.querySelector('small').textContent=p.series+' / '+p.field;
    [...dots.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
    if(!reduce.matches) {
      frameLink.animate({clipPath:['inset(0 100% 0 0)','inset(0)']},{duration:650,easing:'cubic-bezier(.6,0,.4,1)'});
      caption.animate({opacity:[0,1],transform:['translateY(20px)','none']},{duration:550});
    }
  }
  slides.forEach((p,i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',p.title);
    b.onclick=()=>show(i);
    dots.append(b);
  });
  all('.hm-controls button').forEach((b,i)=>b.onclick=()=>show(current+(i?1:-1)));
  const slider=one('.hm-slides');
  let touch;
  slider.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
  slider.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.clientY))show(current+(dx<0?1:-1));
    touch=null;
  });
  show(0);

  const plans = [
    ['evening-mail',['人物出场','场景色调','情绪变化']],
    ['night-drive',['车灯与轮廓','运动方向','剪辑节拍']],
    ['bridal-mirror',['服饰细节','视线衔接','竖屏构图']]
  ];
  const toggles=all('.hm-switch button');
  function setPlan(i) {
    toggles.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    one('.hm-plan-list').innerHTML=plans.map(([slug,points])=>{
      const film=collections.students.find(p=>p.slug===slug);
      const tags=i?points:film.shots.map(s=>s.label);
      return `<article>
        <h3><a href="${pageHref('students/'+slug)}">${film.title}</a></h3>
        <p>${film.description}</p>
        <ul>${tags.map(t=>'<li>'+t+'</li>').join('')}</ul>
        <small>${film.field}　/　${film.author}</small>
        <a class="hm-film-link" href="${pageHref('students/'+slug)}">观看短片　${filmTime(film.duration)}</a>
      </article>`;
    }).join('');
  }
  toggles.forEach((b,i)=>b.onclick=()=>setPlan(i));
  setPlan(0);
  const story=one('.hm-story h2');
  const words=story.textContent;
  story.setAttribute('aria-label',words);
  story.replaceChildren(...words.match(/.{1,3}/gu).map((text,i)=>{
    const span=document.createElement('span');
    span.textContent=text;
    span.setAttribute('aria-hidden','true');
    span.style.setProperty('--x',Math.round(Math.sin(i*5)*65)+'vw');
    span.style.setProperty('--y',Math.round(Math.cos(i*7)*51)+'vh');
    return span;
  }));
  const tools=one('.hm-tools');
  const toolNames=one('.hm-tools-grid');
  const gridTitle=one('.hm-tools-title');
  const portraits=all('.hm-founder > a');
  const head=one('.hm-intro');
  const numberBox=one('.hm-numbers');
  const deck=one('.hm-deck');
  let queued=false;
  function update() {
    queued=false;
    const vh=innerHeight;
    const moving=desktop.matches&&!reduce.matches;
    head.style.opacity=String(1-clamp(scrollY/125));
    deck.classList.toggle('hm-dealt',moving && scrollY>60);
    const offset=story.getBoundingClientRect().top;
    story.style.setProperty('--scatter',moving?clamp((offset/vh-.48)*1.55):0);
    const stat=clamp((-numberBox.getBoundingClientRect().top+vh*.47)/(2*vh))*2;
    figures.forEach((el,i)=>el.classList.toggle('active',i===Math.round(stat)));
    const top = tools.getBoundingClientRect().top;
    gridTitle.style.opacity=moving?1-.97*clamp((vh*.25-top)/(vh*.68)):1;
    toolNames.style.opacity=moving?1-clamp((-top/vh-1.13)*1.9):1;
    const shift=clamp((one('.hm-founder').getBoundingClientRect().top/vh+.48)/1.5);
    portraits.forEach((el,i)=>el.style.transform=moving?'translateY('+((i?150:-150)*shift)+'px)':'');
  }
  function schedule(){if(!queued){requestAnimationFrame(update);queued=true}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  document.fonts.ready.then(update);
  update();
  const appear=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entry.target.classList.add('hm-visible');
    appear.unobserve(entry.target);
  }),{rootMargin:'0px 0px 4% 0px'});
  all('.hm-copy p,.hm-service-list article,.hm-side h2,.hm-timeline b,.hm-phases article,.hm-title-row h2,.hm-stat h3,.hm-series h2,.hm-slider h2,.hm-process h2,.hm-plan-list h3,.hm-series-list a,.hm-wide img').forEach((item,i)=>{
    item.style.setProperty('--wait',i%4*46+'ms');
    item.classList.add('hm-enter');
    appear.observe(item);
  });
})();
