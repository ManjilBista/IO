const $ = s => document.querySelector(s);
const say = t => { $('#msg').textContent = t; };
const check = ({ data, error }) => { if (error) throw error; return data; };
let db, editing = null;

async function run(task) {
  const buttons = document.querySelectorAll('button');
  buttons.forEach(b => b.disabled = true);
  try { say('Working…'); say(await task() || ''); } catch (e) { say('Error: ' + e.message); }
  buttons.forEach(b => b.disabled = false);
}

// Resize before upload: faster pages, and location metadata is dropped
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(done => c.toBlob(done, 'image/jpeg', 0.85));
}

async function refresh() {
  const { session } = check(await db.auth.getSession());
  const admin = session && check(await db.rpc('is_admin'));
  $('#login').hidden = !!admin; $('#panel').hidden = !admin;
  if (session && !admin) { await db.auth.signOut(); throw new Error('This account is not the administrator.'); }
  if (!admin) return;
  const photos = check(await db.from('photos').select('*').order('created_at', { ascending: false }));
  $('#list').replaceChildren(...photos.map(p => {
    const li = document.createElement('li'), img = new Image(), name = document.createElement('span');
    img.src = db.storage.from('media').getPublicUrl(p.path).data.publicUrl; img.alt = '';
    name.textContent = `${p.title} (${p.category})`;
    const button = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; return b; };
    li.append(img, name, button('Edit', () => {
      editing = p.id;
      for (const k of ['title', 'description', 'event_name', 'event_date', 'category']) $('#photo').elements[k].value = p[k] || '';
      say('Editing: ' + p.title); scrollTo(0, 0);
    }), button('Delete', e => {
      if (e.target.textContent === 'Delete') { e.target.textContent = 'Confirm delete'; return; }
      run(async () => {
        check(await db.storage.from('media').remove([p.path]));
        check(await db.from('photos').delete().eq('id', p.id));
        await refresh(); return 'Deleted.';
      });
    }));
    return li;
  }));
}

$('#photo').onreset = () => { editing = null; say(''); };
$('#photo').onsubmit = e => {
  e.preventDefault();
  const form = e.target;
  run(async () => {
    const { files, ...row } = Object.fromEntries(new FormData(form));
    row.event_date ||= null;
    const chosen = [...form.elements.files.files];
    if (editing) check(await db.from('photos').update(row).eq('id', editing));
    else {
      if (!chosen.length) throw new Error('Choose at least one photograph.');
      for (const file of chosen) {
        const path = `gallery/${crypto.randomUUID()}.jpg`;
        check(await db.storage.from('media').upload(path, await shrink(file), { contentType: 'image/jpeg' }));
        check(await db.from('photos').insert({ ...row, path }));
      }
    }
    form.reset(); await refresh(); return 'Saved.';
  });
};
$('#cv').onsubmit = e => {
  e.preventDefault();
  run(async () => {
    const file = e.target.elements.file.files[0];
    if (file.type !== 'application/pdf') throw new Error('The CV must be a PDF.');
    check(await db.storage.from('media').upload('cv/Manjil_Bista_CV.pdf', file, { upsert: true, contentType: file.type, cacheControl: '60' }));
    e.target.reset(); return 'CV replaced.';
  });
};
$('#login').onsubmit = e => {
  e.preventDefault();
  run(async () => { check(await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)))); e.target.reset(); await refresh(); });
};
$('#logout').onclick = () => run(async () => { await db.auth.signOut(); await refresh(); });

CATEGORIES.forEach(c => $('#photo').elements.category.add(new Option(c)));
if (!CONFIG.supabaseUrl) say('Not set up yet: add your Supabase URL and key to config.js (see SETUP.md).');
else { db = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey); run(refresh); }
