(() => {
  // The home and contact pages share the same two sections.
  const talk = document.querySelector('.contact-talk');
  const notes = document.querySelector('.contact-notes');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const sideLink = (page, label, intro) => `
    <aside class="ct-aside">
      <p>${intro}</p>
      <a class="ct-link" href="${pageHref(page)}">${arrow}<span>${label}</span>${arrow}</a>
    </aside>`;

  if (talk) {
    const heading = document.body.dataset.page === 'contact' ? 'h1' : 'h2';
    talk.innerHTML = `
      ${sideLink('studio', 'Studio', '想了解王氏教育厦门校区的课程，或聊聊你感兴趣的作品？欢迎留言。')}
      <div class="ct-column">
        <${heading} class="ct-heading">Let’s Talk!</${heading}>
        <form class="ct-form" id="project-form">
          <div class="ct-line">
            <span>厦门校区的老师，您好！我叫</span>
            <input name="name" autocomplete="name" aria-label="你的姓名" placeholder="你的姓名 *" required maxlength="100">
            <span>来自</span>
            <input name="company" autocomplete="organization" aria-label="学校或单位" placeholder="学校或单位（选填）" maxlength="160">
            <span class="ct-stop">。</span>
          </div>
          <div class="ct-line">
            <span>我想咨询或交流的内容是</span>
            <textarea name="message" maxlength="3000" aria-label="留言内容" placeholder="课程咨询、作品交流或项目合作 *" rows="5" required></textarea>
            <span>项目合作预算</span>
            <label class="ct-select">
              <select name="budget" aria-label="项目预算（选填）">
                <option value="" selected>选择预算（选填）</option>
                <option>5,000 元以内</option>
                <option>5,000–20,000 元</option>
                <option>20,000–50,000 元</option>
                <option>50,000 元以上</option>
                <option>预算待商议</option>
              </select>
            </label>
            <span>希望开始的时间</span>
            <label class="ct-select ct-start">
              <select name="start" aria-label="开始时间（选填）">
                <option value="" selected>选择开始时间（选填）</option>
                <option>尽快开始</option>
                <option>下个月</option>
                <option>时间待商议</option>
              </select>
            </label><span class="ct-stop">。</span>
          </div>
          <div class="ct-line">
            <span>可以通过这个邮箱联系我</span>
            <input name="email" type="email" autocomplete="email" aria-label="你的邮箱" placeholder="邮箱 *" required maxlength="254">
            <span class="ct-stop">。</span><span>期待您的回复！</span>
          </div>
          <input type="text" name="_honey" hidden tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="ct-send">
            <button type="submit" class="ct-submit"><span>联系我</span>${arrow}</button>
            <output class="ct-status" role="status" aria-live="polite"></output>
            <p class="ct-disclosure">也可直接发邮件至 <a class="ct-email"></a></p>
            <p class="ct-disclosure ct-notice"></p>
          </div>
        </form>
      </div>`;
    const form = talk.querySelector('form');
    const recipient = 'liangcyprus855@gmail.com';
    const direct = form.querySelector('.ct-email');
    const submit = form.querySelector('.ct-submit');
    const label = submit.querySelector('span');
    const status = form.querySelector('.ct-status');
    const online = location.protocol === 'https:' || location.protocol === 'http:';
    direct.textContent = recipient;
    direct.href = 'mailto:' + recipient;
    form.querySelector('.ct-notice').textContent = online
      ? '点击「联系我」，FormSubmit 会将你的留言转发至上方邮箱。'
      : '点击「联系我」会打开邮件应用，请在应用中确认发送。';
    function messageFor(v) {
      return [
        '王氏教育厦门校区的老师，您好！我是' + v.name + (v.company ? '，来自' + v.company : '') + '。',
        '', v.message, '',
        '项目预算　' + (v.budget || '未填写'),
        '开始时间　' + (v.start || '未填写'),
        '联系邮箱　' + v.email
      ].join('\r\n');
    }
    let busy = false;
    form.addEventListener('input', e => {
      e.target.setCustomValidity('');
      if(busy) return;
      direct.href = 'mailto:' + recipient;
      status.textContent = '';
      label.textContent = '联系我';
      submit.disabled = false;
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy || submit.disabled || form.elements._honey.value) return;
      for (const control of form.querySelectorAll('[required]')) {
        if (!control.value.trim()) {
          control.setCustomValidity('请填写这一项。');
          control.reportValidity();
          return;
        }
      }
      const v = Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]));
      const subject = 'CGWANG 王氏教育厦门校区 · 咨询与交流';
      const body = messageFor(v);
      direct.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      if(!online) {
        status.textContent = '请在邮件应用中确认发送。如果没有自动打开，可以点击下方邮箱。';
        location.href = direct.href;
        return;
      }
      const data=new FormData();
      data.set('name',v.name);
      data.set('email',v.email);
      if(v.company)data.set('company',v.company);
      data.set('message',v.message);
      data.set('budget',v.budget);
      data.set('start',v.start);
      data.set('_subject',subject);
      data.set('_template','table');
      data.set('_honey','');
      busy = true;
      label.textContent = '正在发送…';
      status.textContent = '';
      const controls = Array.from(form.elements).filter(el=>el.tagName!=='OUTPUT');
      controls.forEach(el=>el.disabled=true);
      const controller = new AbortController();
      const delayed = setTimeout(()=>{
        status.textContent = '正在等待邮件服务确认，请勿重复提交。';
      },10000);
      // Keep the same request alive while the mail relay is slow. Never retry automatically.
      const pending = setTimeout(()=>{
        label.textContent = '等待确认';
        status.textContent = '邮件服务还未返回确认。你可以继续浏览，无需重复提交。';
      },25000);
      const timeout = setTimeout(()=>controller.abort(),300000);
      let accepted = false;
      try {
        const response = await fetch('https://formsubmit.co/ajax/'+recipient,{
          method:'POST',headers:{Accept:'application/json'},body:data,
          credentials:'omit',referrerPolicy:'origin',keepalive:true,signal:controller.signal
        });
        const result = await response.json();
        accepted = response.ok && String(result.success)==='true' && !/activat|confirm your email/i.test(result.message || '');
        if(!accepted)throw new Error('Submission not confirmed');
        label.textContent = '已提交';
        status.textContent = '谢谢你的留言！我会通过你填写的邮箱回复。';
        direct.href='mailto:'+recipient;
        form.reset();
      } catch {
        label.textContent = '联系我';
        status.textContent = '暂时无法确认提交结果，留言可能已送达。内容已保留，如需补充可直接发邮件。';
      } finally {
        clearTimeout(delayed);
        clearTimeout(pending);
        clearTimeout(timeout);
        busy=false;
        controls.forEach(el=>el.disabled=false);
        submit.disabled=accepted;
      }
    });
  }

  if (notes) {
    notes.innerHTML = `
      ${sideLink('feed','Read All','林间的光斑怎么取景？红瓶上的绳结怎样布光？创作手记里有具体的画面分析。')}
      <div class="ct-column">
        <h2 class="ct-notes-title">Studio Notes</h2>
        <div class="ct-cards"></div>
      </div>`;
    const cards = notes.querySelector('.ct-cards');
    for (const note of window.feedNotes.slice(0,2)) {
      const card = document.createElement('a');
      card.className = 'ct-note';
      card.href = pageHref('feed/' + note.slug);
      card.innerHTML = `
        <div class="ct-note-image" data-cursor="arrow">
          <div class="ct-mask"></div>
          <div class="ct-crop"><img loading="lazy" alt=""></div>
        </div>
        <div class="ct-note-text"><p class="ct-date"></p><h3></h3><p class="ct-intro"></p></div>`;
      card.querySelector('img').src = note.image;
      card.querySelector('.ct-date').textContent = note.date;
      card.querySelector('h3').textContent = note.title;
      card.querySelector('.ct-intro').textContent = note.description;
      cards.append(card);
    }
  }

  const profile = document.querySelector('.contact-profile');
  if (profile) {
    for (const link of profile.querySelectorAll('[data-work]')) {
      const work = window.projects.find(p => p.id === Number(link.dataset.work));
      if (work) link.href = pageHref('work/' + work.slug);
    }
    const frame = profile.querySelector('.ct-parallax');
    const img = frame.querySelector('img');
    let pending = false;
    function updateImage() {
      pending = false;
      const rect = frame.getBoundingClientRect();
      const remaining = Math.min(1, Math.max(0, rect.bottom / (innerHeight + rect.height)));
      const offset = motion.matches ? Math.max(0, img.offsetHeight - rect.height) * remaining : 0;
      img.style.transform = 'translate3d(0,' + (-offset) + 'px,0)';
    }
    function schedule() {
      if (!pending) requestAnimationFrame(updateImage);
      pending = true;
    }
    new ResizeObserver(schedule).observe(document.body);
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize',schedule);
    motion.addEventListener('change',schedule);
    schedule();
  }

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('ct-shown');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.ct-aside,.ct-crop,.ct-notes-title,.ct-profile-card dd,.ct-note-text').forEach(el => {
    el.classList.add('ct-reveal');
    reveal.observe(el);
  });
})();
