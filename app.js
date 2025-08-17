
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e)=>{e.preventDefault(); deferredPrompt = e;});

function installPWA(e){
  e && e.preventDefault();
  if(deferredPrompt){
    deferredPrompt.prompt();
    deferredPrompt.userChoice.finally(()=> deferredPrompt = null);
  }else{
    alert('Install prompt not available—use browser menu Add to Home Screen.');
  }
}

function dismissWelcome(){
  document.getElementById('welcome').classList.remove('active');
  localStorage.setItem('welcomed','1');
}
window.addEventListener('load', ()=>{
  if(localStorage.getItem('welcomed')==='1'){
    document.getElementById('welcome').classList.remove('active');
  }
  document.getElementById('year').textContent = new Date().getFullYear();
  loadAll();
  if('serviceWorker' in navigator){ navigator.serviceWorker.register('./sw.js'); }
});

async function loadAll(){
  const [services, schemes, jobs, admit, results, study, posters] = await Promise.all([
    fetch('./data/services.json').then(r=>r.json()),
    fetch('./data/schemes.json').then(r=>r.json()),
    fetch('./data/jobs.json').then(r=>r.json()),
    fetch('./data/admit.json').then(r=>r.json()),
    fetch('./data/results.json').then(r=>r.json()),
    fetch('./data/study.json').then(r=>r.json()),
    fetch('./data/posters.json').then(r=>r.json()),
  ]);
  window.__DATA__ = {services, schemes, jobs, admit, results, study, posters};
  renderCards('services', services);
  renderCards('schemes', schemes);
  renderCards('jobs', jobs);
  renderCards('admit', admit);
  renderCards('results', results);
  renderStudy(study);
  renderPosters(posters);
  buildFilters(study);
}

function cardHTML(item){
  const safe = s => (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const target = item.link ? `href="${item.link}" target="_blank" rel="noopener"` : '#';
  const btns = `
    <div class="actions">
      ${item.link ? `<a class="btn btn-primary" ${target}>Open</a>`:''}
      ${item.alt ? `<a class="btn btn-outline" href="${item.alt}" target="_blank" rel="noopener">Alternate</a>`:''}
    </div>`;
  return `<div class="card" data-key="${safe((item.keywords||[]).join(' '))} ${safe(item.title)} ${safe(item.desc)}">
    <h3>${safe(item.title)}</h3>
    <p>${safe(item.desc||'')}</p>
    ${btns}
  </div>`;
}

function renderCards(section, items){
  const el = document.getElementById(`grid-${section}`);
  el.innerHTML = items.map(cardHTML).join('') || '<p class="muted">No items yet.</p>';
}

function renderStudy(items){
  const el = document.getElementById('grid-study');
  el.innerHTML = items.map(it=>`
    <div class="card" data-course="${it.course}" data-subject="${it.subject}" data-key="${(it.keywords||[]).join(' ')} ${it.title} ${it.desc}">
      <h3>${it.course} • ${it.subject}</h3>
      <p>${it.title}</p>
      <div class="actions">
        ${it.pdf?`<a class="btn btn-primary" href="${it.pdf}" target="_blank" rel="noopener">Open PDF</a>`:''}
        ${it.link?`<a class="btn btn-outline" href="${it.link}" target="_blank" rel="noopener">Open Link</a>`:''}
      </div>
    </div>
  `).join('') || '<p class="muted">No study materials yet.</p>';
}

function renderPosters(items){
  const el = document.getElementById('grid-posters');
  el.innerHTML = items.map(it=>`
    <div class="card" data-key="${(it.keywords||[]).join(' ')} ${it.title} ${it.desc}">
      <h3>${it.title}</h3>
      <p>${it.desc||''}</p>
      ${it.image?`<img src="${it.image}" alt="${it.title}" style="width:100%;border-radius:14px;margin-top:8px">`:''}
      ${it.link?`<div class="actions" style="margin-top:10px"><a class="btn btn-primary" href="${it.link}" target="_blank" rel="noopener">Open</a></div>`:''}
    </div>
  `).join('') || '<p class="muted">No posters yet.</p>';
}

function doSearch(){
  const q = (document.getElementById('search').value || '').trim().toLowerCase();
  const sections = ['services','schemes','jobs','admit','results','study','posters'];
  sections.forEach(section=>{
    const grid = document.getElementById(`grid-${section}`);
    const cards = Array.from(grid.querySelectorAll('.card'));
    let any=false;
    cards.forEach(c=>{
      const hay = c.getAttribute('data-key')?.toLowerCase() || '';
      const ok = !q || hay.includes(q);
      c.style.display = ok ? '' : 'none';
      if(ok) any=true;
    });
    if(!any && q){
      grid.innerHTML = `<p class="muted">"${q}" के लिए कुछ नहीं मिला। अन्य शब्द आज़माएँ।</p>`;
    }else if(q===''){
      // rerender original when clearing
      if(window.__DATA__){
        if(section==='study') renderStudy(window.__DATA__.study);
        else if(section==='posters') renderPosters(window.__DATA__.posters);
        else renderCards(section, window.__DATA__[section]);
      }
    }
  });
}

function switchSection(e){
  const tab = e.currentTarget;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  tab.classList.add('active');
  const id = tab.getAttribute('data-section');
  document.querySelectorAll('main .section').forEach(s=>s.classList.add('hide'));
  document.getElementById(id).classList.remove('hide');
  // Focus search for quick typing
  document.getElementById('search').focus();
}

function buildFilters(study){
  const courses = [...new Set(study.map(s=>s.course))].sort();
  const subjects = [...new Set(study.map(s=>s.subject))].sort();
  const cSel = document.getElementById('courseFilter');
  const sSel = document.getElementById('subjectFilter');
  cSel.innerHTML = '<option value="">All Courses</option>' + courses.map(c=>`<option>${c}</option>`).join('');
  sSel.innerHTML = '<option value="">All Subjects</option>' + subjects.map(s=>`<option>${s}</option>`).join('');
  cSel.onchange = filterStudy; sSel.onchange = filterStudy;
}

function filterStudy(){
  const c = document.getElementById('courseFilter').value;
  const s = document.getElementById('subjectFilter').value;
  const cards = document.querySelectorAll('#grid-study .card');
  cards.forEach(card=>{
    const ok = (!c || card.dataset.course===c) && (!s || card.dataset.subject===s);
    card.style.display = ok ? '' : 'none';
  });
}

/* Chat (Auto-reply) */
const BOT_KB = [
  {k:['pan','nsdl','uti','pancard'], a:'PAN कार्ड के लिए NSDL/UTI की आधिकारिक वेबसाइट पर आवेदन करें। App में Services → PAN पर जाएँ।'},
  {k:['aadhar','aadhaar','uidai'], a:'Aadhaar अपडेट/डाउनलोड के लिए UIDAI पोर्टल का उपयोग करें। Services → Aadhaar देखें।'},
  {k:['job','naukri','recruitment','vacancy'], a:'लेटेस्ट सरकारी नौकरियाँ Jobs सेक्शन में मिलेंगी। Apply लिंक पर क्लिक करें।'},
  {k:['admit','hall','ticket'], a:'Admit Cards टैब खोलें और अपने एग्ज़ाम का कार्ड डाउनलोड करें।'},
  {k:['result','score','cutoff'], a:'Results टैब में परीक्षा परिणाम के direct links उपलब्ध हैं।'},
  {k:['yojana','scheme','pm','cm'], a:'सरकारी योजनाएँ Schemes टैब में लिस्टेड हैं। पात्रता पहले पढ़ें।'},
  {k:['study','notes','pdf','material'], a:'Study Material सेक्शन में कोर्स/सब्जेक्ट फ़िल्टर के साथ नोट्स व PDFs मिलेंगे।'},
  {k:['contact','phone','number'], a:'हमारा संपर्क: 7722915520 (Harsh Online Khamtara).'},
];
function toggleChat(){ document.getElementById('chatbox').classList.toggle('active'); }
function sendChat(){
  const input = document.getElementById('chatInput');
  const body = document.getElementById('chatBody');
  const text = input.value.trim();
  if(!text) return;
  body.insertAdjacentHTML('beforeend', `<div class="msg user">${text}</div>`);
  input.value='';
  // very simple keyword reply
  const t = text.toLowerCase();
  let reply = 'कृपया बताएँ आपको किस सेवा/योजना/जॉब की जानकारी चाहिए?';
  for(const item of BOT_KB){
    if(item.k.some(k=>t.includes(k))){ reply = item.a; break; }
  }
  setTimeout(()=>{
    body.insertAdjacentHTML('beforeend', `<div class="msg bot">${reply}</div>`);
    body.scrollTop = body.scrollHeight;
  }, 300);
}
