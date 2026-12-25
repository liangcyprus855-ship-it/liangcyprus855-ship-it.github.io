function mountCatalog(projects,href) {
  const dialog = document.querySelector('.catalog-dialog');
  const grid = document.querySelector('#catalog-grid');
  const filters = document.querySelector('#filters');
  const count = document.querySelector('#catalog-count');
  const close = dialog.querySelector('.catalog-close');
  const student=document.body.dataset.page==='students';
  const categories = student ? projects : projects.filter(p=>!p.video);
  const fields=['全部',...(student?[]:['视频','图片']),...new Set(categories.map(p=>p.field))];
  // Keep a stable reading order while moving repeated series out of adjacent cells.
  function arrange(list,cols) {
    const remaining=[...list],result=[];
    while(remaining.length){
      const i=result.length, x=i%cols;
      const neighbors=[x>0&&result[i-1],result[i-cols],x>0&&result[i-cols-1],x<cols-1&&result[i-cols+1]].filter(Boolean);
      function cost(p,pos) {
        return pos*.2+neighbors.reduce((total,q)=>total+
          (q.series===p.series?15:0)+(student && p.author && q.author===p.author?2:0),0);
      }
      const best=remaining.reduce((idx,p,j)=>cost(p,j)<cost(remaining[idx],idx)?j:idx,0);
      result.push(remaining.splice(best,1)[0]);
    }
    // The last row has fewer choices. Swap with an earlier card only if
    // doing so removes a repeated series without creating another pair.
    const neighbors=result.map((_,i)=>result.map((_,j)=>j).filter(j=>i!==j &&
      Math.abs(i%cols-j%cols)<=1 && Math.abs(Math.floor(i/cols)-Math.floor(j/cols))<=1));
    const matches=(i,item,except)=>neighbors[i].some(j=>j!==except && result[j].series===item.series);
    for(let i=result.length-1;i>0;i--){
      if(!matches(i,result[i]))continue;
      for(let j=i-1;j>=0;j--){
        if(result[i].series===result[j].series || matches(i,result[j],j) || matches(j,result[i],i))continue;
        [result[i],result[j]]=[result[j],result[i]];
        break;
      }
    }
    return result;
  }
  const queries = [580,810,1100].map(n=>matchMedia('(max-width:'+n+'px)'));
  let active = fields[0];
  function filter(field) {
    active=field;
    const cols = student ? (queries[1].matches?2:3) : 5-queries.filter(q=>q.matches).length;
    const filtered=arrange(projects.filter(p=>field==='全部'||(field==='视频'&&p.video)||
      (field==='图片'&&!p.video)||p.field===field),cols);
    for (const btn of filters.children) btn.setAttribute('aria-pressed',String(btn.textContent===field));
    count.textContent = String(filtered.length).padStart(2,'0')+' / '+projects.length;
    grid.replaceChildren();
    for(const item of filtered) {
      const a=document.createElement('a');
      a.href=href(item.slug);
      const img=new Image();
      img.src=item.thumb;
      img.alt=item.alt;
      const holder=document.createElement('div');
      holder.append(img);
      markFilm(holder,item);
      const title=document.createElement('strong');
      title.textContent=item.title;
      const small=document.createElement('small');
      small.textContent=student&&item.author?item.author+'　/　'+item.field:item.field;
      a.append(holder,title,small);
      grid.append(a);
    }
    dialog.scrollTop=0;
  }
  for (const q of queries) q.addEventListener('change',()=>{
    if (grid.childElementCount) filter(active);
  });
  for (const field of fields) {
    const btn=document.createElement('button');
    btn.textContent=field;
    btn.addEventListener('click',()=>filter(field));
    filters.append(btn);
  }
  window.openCatalog = () => {
    if (!grid.childElementCount) filter(fields[0]);
    if (!dialog.open) dialog.showModal();
  };
  grid.addEventListener('click',e=>{
    if (e.target.closest('a')) {
      history.replaceState({...history.state,catalog:{field:active,top:dialog.scrollTop}},'');
    }
  });
  dialog.addEventListener('close',()=>{
    if (history.state?.catalog) history.replaceState({...history.state,catalog:null},'');
  });
  const saved = history.state?.catalog;
  if (saved && fields.includes(saved.field)) {
    filter(saved.field);
    window.openCatalog();
    dialog.scrollTop=saved.top;
    document.fonts.ready.then(()=>{
      if (dialog.open && active===saved.field) dialog.scrollTop=saved.top;
    });
  }
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target===dialog && (e.clientX<dialog.offsetLeft || e.clientX>dialog.offsetLeft+dialog.offsetWidth || e.clientY<dialog.offsetTop || e.clientY>dialog.offsetTop+dialog.offsetHeight)) dialog.close();
  });
  for(const btn of document.querySelectorAll('[data-catalog]')) btn.addEventListener('click',window.openCatalog);
}
