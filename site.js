(() => {
  const url = new URL(location.href);
  const section = document.body.dataset.page;
  const projects = collections[section];
  const slug = url.searchParams.get('project') || url.pathname.match(/\/(?:work|students)\/([^/]+)(?:\/index\.html|\/)?$/)?.[1];
  const isDetail = projects.some(p=>p.slug===slug);
  const desktop = matchMedia('(min-width:1200px)');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  window.projectHref = id => pageHref(section+'/'+id);
  document.body.classList.toggle('project',isDetail);
  document.querySelector('#work').hidden = isDetail;
  document.querySelector('#detail').hidden = !isDetail;
  if (isDetail) {
    window.showDetail(slug, document.querySelector('#detail'), projects, section);
  } else {
    mountList(projects,window.projectHref);
    const stage = document.querySelector('.stage');
    function enableBoard() {
      if (!desktop.matches || stage.dataset.ready) return;
      stage.dataset.ready = 'true';
      mountGallery(stage,projects,window.projectHref,reduce);
    }
    desktop.addEventListener('change',enableBoard);
    enableBoard();
  }

  const indexLink = document.createElement('button');
  indexLink.type='button';
  indexLink.className='compact-index';
  indexLink.setAttribute('data-catalog','');
  indexLink.textContent=(section==='students'?'学生作品':'作品索引')+' '+projects.length;
  document.querySelector('.mast').insertBefore(indexLink,document.querySelector('#toggle'));
  mountCatalog(projects,window.projectHref);
  if (!isDetail && location.hash === '#index') window.openCatalog();

})();
