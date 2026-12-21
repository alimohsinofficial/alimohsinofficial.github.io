/* One production-only GA4 stream. No Google requests until opt-in. */
(() => {
  const id = 'G-1D29QEG7QJ';
  const origin = 'https://alimohsinofficial.github.io';
  const key = 'portfolio-analytics-v1';
  let choice, running = false, previous;
  try { choice = localStorage.getItem(key); } catch {}
  const tag = function () { window.dataLayer.push(arguments); };
  const tactical = document.documentElement.dataset.experience === 'tactical';
  function page() {
    const canonical = document.querySelector('link[rel=canonical]');
    let path = canonical ? new URL(canonical.href).pathname : '/projects/my/sofa/3d/';
    if (tactical) {
      const route = location.hash.slice(1).replace(/\/$/, '');
      const known = ['overview','blog','projects','about','resume','research','contact','logos','widgets','design/logos'];
      const valid = known.includes(route) || Object.hasOwn(window.PortfolioDocuments || {}, '/' + route + '/');
      path = '/tactical/' + (valid ? route : 'overview') + '/';
    }
    return path;
  }
  function view() {
    const path = page();
    if (previous === path) return;
    previous = path;
    tag('event','page_view',{send_to:id, page_location:origin + path, page_title:tactical ? 'Tactical · ' + path.slice(10,-1) : document.title});
  }
  function start() {
    if (running || location.origin !== origin || choice !== 'yes') return;
    running = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    tag('set', {send_page_view:false, page_location:origin + page(),
      page_referrer:/^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
      allow_google_signals:false, allow_ad_personalization_signals:false});
    tag('js',new Date());
    tag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:origin + page(), page_referrer:/^https?:/.test(document.referrer) ? new URL(document.referrer).origin : '',
      cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure'});
    function trackSplice(event) {
      if (choice !== 'yes' || (event.type === 'auxclick' && event.button !== 1)) return;
      const link = event.target.closest('a[href]');
      if (!link) return;
      const name = link.href === 'https://splice-edit.github.io/' ? 'splice_site_click'
        : link.href === 'https://github.com/splice-edit/splice-edit.github.io' ? 'splice_repo_click' : null;
      if (name) tag('event', name, {
        send_to: id, page_location: origin + page(), link_url: link.href,
        link_domain: link.hostname, outbound: true
      });
    }
    document.addEventListener('click', trackSplice, true);
    document.addEventListener('auxclick', trackSplice, true);
    view();
    if (tactical) addEventListener('hashchange',view);
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key,value); } catch {}
    panel.remove();
    if (choice === 'yes') return start();
    window['ga-disable-' + id] = true;
    removeEventListener('hashchange',view);
    for (const name of ['_ga','_ga_'+id.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
    }
    if (running) location.reload();
  }
  const panel = document.createElement('aside');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-label','Optional analytics');
  panel.innerHTML = '<p>Allow Google Analytics cookies to count visits and see which pages people use? <a href="/privacy/">Privacy</a></p><button type="button">Decline</button><button type="button">Allow</button>';
  const [decline,allow] = panel.querySelectorAll('button');
  decline.onclick = () => choose('no');
  allow.onclick = () => choose('yes');
  document.addEventListener('click',event => {
    if (event.target.closest('[data-analytics-choice]')) {
      (event.target.closest('dialog') || document.body).append(panel);
      decline.focus();
    }
  });
  window.addEventListener('storage', e => {
    if (e.key === key && e.newValue !== choice) location.reload();
  });
  if (tactical) {
    const move = () => {
      if (!panel.isConnected) return;
      const parent = document.querySelector('dialog[open]') || document.body;
      if (panel.parentElement !== parent) parent.append(panel);
    };
    new MutationObserver(move).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
    if (!choice) {document.body.append(panel);move();}
    else start();
    return;
  }
  if (!choice) document.body.append(panel);
  else start();
})();
