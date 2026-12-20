// Shared Studio navigation. Edit section labels, routes and mobile visibility here.
(() => {
  const root = new URL('../', document.currentScript.src);
  const sections = [
    { id: 'intro', label: 'Home', desktop: false },
    { id: 'notebook', label: 'Notebook', paths: ['blog'] },
    { id: 'work', label: 'Selected work', mobileLabel: 'Work', paths: ['projects', 'design'] },
    { id: 'profile', label: 'Profile', paths: ['about', 'resume'] },
    { id: 'research', label: 'Research', mobile: false, paths: ['research'] },
    { id: 'contact', label: 'Contact', paths: ['contact'] }
  ];
  const icons = {
    intro: '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewbox="0 0 24 24"><path d="m3 10 9-7 9 7v11H3zM9 21v-8h6v8"></path></svg>',
    notebook: '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewbox="0 0 24 24"><rect height="18" rx="1" width="15" x="5" y="3"></rect><path d="M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6"></path></svg>',
    work: '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewbox="0 0 24 24"><rect height="14" rx="1" width="18" x="3" y="7"></rect><path d="M8 7V3h8v4M3 13h18M10 13v3h4v-3"></path></svg>',
    profile: '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewbox="0 0 24 24"><circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path></svg>',
    contact: '<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" viewbox="0 0 24 24"><path d="M21 11a8 8 0 0 1-8 8H7l-5 3 2-6a8 8 0 1 1 17-5Z"></path><path d="M8 10h8M8 14h5"></path></svg>',
  };

  class StudioNavigation extends HTMLElement {
    connectedCallback() {
      if (this.querySelector('header')) return;
      const path = location.pathname.slice(root.pathname.length)
        .replace(/index\.html$/, '').replace(/\/$/, '');
      const page = path.split('/')[0];
      const landing = document.body.classList.contains('studio-landing');
      const home = root.href;
      const tactical = new URL('tactical/', root);
      if (!landing && page !== '404.html') tactical.hash = path;

      const links = mode => sections.filter(item => item[mode] !== false).map(item => {
        const active = item.paths?.includes(page) ? ' aria-current="page"' : '';
        const label = mode === 'mobile'
          ? `${icons[item.id] || ''}<span>${item.mobileLabel || item.label}</span>`
          : item.label;
        return `<a${active} href="${landing ? '' : home}#${item.id}">${label}</a>`;
      }).join('');

      this.innerHTML = `
        <header class="studio-header">
          <a aria-label="Mohsin Ali home" class="studio-brand" href="${home}">m<span>.</span></a>
          <nav aria-label="Studio sections">${links('desktop')}</nav>
          <div class="experience-controls">
            <a class="experience-link" href="${tactical.href}"><i class="ui-icon radar" aria-hidden="true"></i> TACTICAL</a>
            <button aria-label="Pause decorative animation" aria-pressed="true" class="motion-toggle" hidden="" type="button"><svg aria-hidden="true" viewbox="0 0 16 16"><path d="M5 3v10M11 3v10" fill="none" stroke="currentColor" stroke-width="2"></path></svg><span>Motion on</span></button>
            <x-theme-toggle aria-label="Light or dark appearance" class="switch"></x-theme-toggle>
          </div>
        </header>
        <nav aria-label="Mobile portfolio navigation" class="studio-bottom-nav">${links('mobile')}</nav>`;
    }
  }
  customElements.define('studio-navigation', StudioNavigation);
})();
