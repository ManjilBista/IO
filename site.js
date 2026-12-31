const $ = s => document.querySelector(s);
const make = (tag, text, parent) => { const e = document.createElement(tag); if (text) e.textContent = text; parent?.append(e); return e; };

function filters(box, names, show) {
  ['All', ...names].forEach((name, i) => {
    const b = make('button', name, box);
    b.type = 'button';
    b.setAttribute('aria-pressed', !i);
    b.onclick = () => { box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(name); };
  });
}

// Institutions
function showInstitutions(pick) {
  $('#i-list').replaceChildren();
  Object.entries(INSTITUTIONS).filter(([c]) => pick === 'All' || c === pick).forEach(([country, list]) => {
    const row = make('div', '', $('#i-list')); row.className = 'country';
    make('h3', country, row);
    const ul = make('ul', '', row);
    list.forEach(n => make('li', n, ul));
  });
}
filters($('#i-filters'), Object.keys(INSTITUTIONS), showInstitutions);
showInstitutions('All');

if (CONFIG.linkedin) Object.assign($('#linkedin'), { href: CONFIG.linkedin, hidden: false });

// CV: the admin upload wins, then a PDF in the repository. Buttons stay off until one exists.
const storage = CONFIG.supabaseUrl && `${CONFIG.supabaseUrl}/storage/v1/object/public/media/`;
(async () => {
  const name = 'Manjil_Bista_CV.pdf';
  const places = [storage && [`${storage}cv/${name}`, `?download=${name}`], [name, '']].filter(Boolean);
  for (const [url, query] of places) {
    try {
      if (!(await fetch(url, { method: 'HEAD', cache: 'no-store' })).ok) continue;
    } catch { continue; }
    document.querySelectorAll('.cv').forEach(a => {
      a.href = url + query; a.download = name; a.textContent = 'Download My CV'; a.removeAttribute('aria-disabled');
    });
    break;
  }
})();

// Gallery
function showPhotos(photos, pick) {
  $('#g-grid').replaceChildren();
  const list = photos.filter(p => pick === 'All' || p.category === pick);
  $('#g-status').textContent = list.length ? '' : 'No photographs in this category yet.';
  list.forEach(p => {
    const b = make('button', '', $('#g-grid'));
    Object.assign(make('img', '', b), { src: storage + p.path, alt: p.title, loading: 'lazy' });
    make('span', p.title, b);
    b.onclick = () => {
      const box = $('#lightbox'), info = box.querySelector('div');
      Object.assign(box.querySelector('img'), { src: storage + p.path, alt: p.title });
      info.replaceChildren();
      make('h3', p.title, info);
      make('p', [p.event_name, p.event_date, p.category].filter(Boolean).join(', '), info);
      make('p', p.description, info);
      box.showModal();
    };
  });
}
if (storage) {
  fetch(`${CONFIG.supabaseUrl}/rest/v1/photos?select=*&order=event_date.desc.nullslast`, { headers: { apikey: CONFIG.supabaseKey } })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(photos => { if (!photos.length) return; filters($('#g-filters'), CATEGORIES, c => showPhotos(photos, c)); showPhotos(photos, 'All'); })
    .catch(() => { $('#g-status').textContent = 'The gallery could not be loaded. Please try again later.'; });
}
