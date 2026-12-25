(() => {
  const bySlug = new Map(window.films.map(f=>[f.slug,f]));
  // The list, next-project links and mobile layouts use this same reading order.
  const work = [...window.projects];
  const positions = [
    [1,'between-peaks'], [6,'the-ring'], [11,'feast-in-flight'],
    [16,'lychees-of-changan'], [20,'sunshine-dowry'], [25,'from-rain-to-vows'],
    [30,'pasture-menu'], [34,'twin-lions'], [39,'rush-delivery'], [44,'freefall']
  ];
  for(const [at,slug] of positions) work.splice(at,0,bySlug.get(slug));
  const students = [
    'evening-mail','night-drive','moonlit-cat','after-dark','animated-study',
    'wild-stride','frenzy','lambs-dream','dragon-terraces','bridal-mirror',
    'sunset-1001','shadow-stage','yellow-flag','cats-out-west'
  ].map(slug=>bySlug.get(slug));
  window.collections = {work,students};
  window.filmTime = seconds => {
    const t = Math.floor(seconds);
    return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
  };
  window.markFilm = (holder,item) => {
    if(!item.video)return;
    holder.classList.add('film-still');
    const time=document.createElement('span');
    time.className='film-time';
    time.textContent=filmTime(item.duration);
    time.setAttribute('aria-label','视频时长 '+time.textContent);
    holder.append(time);
  };
})();
