/* ==========================================================
   Rent-a-Ride - app.js  (shared code for every page)
   Data, LocalStorage helpers, layout, toasts, modals, home page
   ========================================================== */

/* ---------- Sample data ---------- */
const CARS = [
  {id:'swift', name:'Maruti Suzuki Swift', category:'Hatchback', price:1500, fuel:'Petrol', transmission:'Manual', seats:5, mileage:'22 km/l', luggage:'268 L', rating:4.5, featured:true,
   desc:'The Swift is a fun, peppy hatchback that is easy to drive in city traffic and comfortable on highways. A great all-round pick for couples and small groups.'},
  {id:'wagonr', name:'Maruti Suzuki Wagon R', category:'Hatchback', price:1200, fuel:'CNG', transmission:'Manual', seats:5, mileage:'33 km/kg', luggage:'341 L', rating:4.3, featured:true,
   desc:'Tall, roomy and extremely economical. The CNG Wagon R is our most budget-friendly car and ideal for daily commuting and errands.'},
  {id:'baleno', name:'Maruti Suzuki Baleno', category:'Hatchback', price:1700, fuel:'Petrol', transmission:'Automatic', seats:5, mileage:'22 km/l', luggage:'318 L', rating:4.6, featured:true,
   desc:'A spacious premium hatchback with an automatic gearbox, touchscreen and great rear-seat comfort. Perfect for relaxed city driving.'},
  {id:'dzire', name:'Maruti Suzuki Dzire', category:'Sedan', price:1800, fuel:'Petrol', transmission:'Manual', seats:5, mileage:'24 km/l', luggage:'378 L', rating:4.5, featured:false,
   desc:'India\'s favourite compact sedan. Large boot, smooth ride and low running cost make it a solid choice for airport trips and family outings.'},
  {id:'nios', name:'Hyundai Grand i10 Nios', category:'Hatchback', price:1500, fuel:'Petrol', transmission:'Automatic', seats:5, mileage:'20 km/l', luggage:'260 L', rating:4.4, featured:false,
   desc:'A feature-rich hatchback with a smooth automatic (AMT) gearbox and a quiet cabin. Easy to park and pleasant to drive.'},
  {id:'aura', name:'Hyundai Aura', category:'Sedan', price:1800, fuel:'CNG', transmission:'Manual', seats:5, mileage:'28 km/kg', luggage:'402 L', rating:4.4, featured:false,
   desc:'A stylish compact sedan with a big boot and a CNG engine for low fuel cost. Great for longer trips on a budget.'},
  {id:'tiago', name:'Tata Tiago', category:'Hatchback', price:1400, fuel:'Petrol', transmission:'Manual', seats:5, mileage:'20 km/l', luggage:'242 L', rating:4.3, featured:false,
   desc:'A sturdy, safe and nimble hatchback with a solid build. A dependable choice for city and weekend getaways.'},
  {id:'punch', name:'Tata Punch', category:'SUV', price:1900, fuel:'Petrol', transmission:'Manual', seats:5, mileage:'20 km/l', luggage:'366 L', rating:4.7, featured:true,
   desc:'A compact SUV with high ground clearance and a strong body. Handles broken roads with ease while staying easy to drive in town.'},
  {id:'ertiga', name:'Maruti Suzuki Ertiga', category:'MPV', price:2500, fuel:'Petrol', transmission:'Manual', seats:7, mileage:'20 km/l', luggage:'209 L', rating:4.6, featured:true,
   desc:'The go-to 7-seater for family trips and group travel. Three rows of seating, comfortable suspension and good fuel economy.'}
];
const LOCATIONS = ['Connaught Place, New Delhi','Delhi Cantonment','IGI Airport Terminal 3','New Delhi Railway Station','Saket, New Delhi','Karol Bagh, New Delhi','Gurugram - Cyber Hub','Noida - Sector 18'];
const SAMPLE_REVIEWS = [
  {carId:'swift',name:'Rohit Sharma',rating:5,text:'Smooth drive to Jaipur. Car was clean and the pickup took only 10 minutes.',date:'2026-10-12'},
  {carId:'swift',name:'Ananya Gupta',rating:4,text:'Good mileage and easy to handle. Would rent again.',date:'2026-09-03'},
  {carId:'wagonr',name:'Imran Khan',rating:4,text:'CNG made the trip very cheap. Boot space is enough for two bags.',date:'2026-09-21'},
  {carId:'baleno',name:'Sneha Verma',rating:5,text:'Automatic gearbox was perfect for Delhi traffic. Very comfortable.',date:'2026-11-02'},
  {carId:'dzire',name:'Vikram Singh',rating:5,text:'Used it for an airport run with family. Plenty of boot space.',date:'2026-10-25'},
  {carId:'nios',name:'Pooja Nair',rating:4,text:'Quiet and easy to park. Pickup staff was helpful.',date:'2026-08-30'},
  {carId:'aura',name:'Amit Choudhary',rating:4,text:'Great value for long drives with CNG. Big boot too.',date:'2026-11-11'},
  {carId:'tiago',name:'Neha Kapoor',rating:4,text:'Feels solid on the highway. Good pickup and clean interior.',date:'2026-10-05'},
  {carId:'punch',name:'Karan Mehta',rating:5,text:'High seating position and handled potholes really well.',date:'2026-11-19'},
  {carId:'punch',name:'Divya Rao',rating:4,text:'Compact but roomy. Loved the ground clearance.',date:'2026-10-17'},
  {carId:'ertiga',name:'Suresh Iyer',rating:5,text:'Took 6 family members to Rishikesh. Spacious and comfortable.',date:'2026-11-08'},
  {carId:'ertiga',name:'Meera Joshi',rating:4,text:'Great for groups. Luggage space is tight with all seats in use.',date:'2026-09-15'}
];
const TESTIMONIALS = [
  {name:'Aarav Malhotra',role:'Software engineer, Gurugram',text:'Booking took two minutes and the price was exactly what I saw. Great weekend trip.',rating:5},
  {name:'Priya Sethi',role:'Teacher, Delhi',text:'Clean car, polite staff and fair pricing. Rent-a-Ride is my go-to for family visits.',rating:5},
  {name:'Mohit Bansal',role:'Business owner, Noida',text:'The CNG cars keep my costs low for client visits. Very reliable service.',rating:4}
];
const FAQS = [
  ['What documents do I need to rent a car?','You need a valid Indian driving licence and a government photo ID. Carry originals at pickup.'],
  ['What is the minimum rental period?','The minimum rental is 1 day (24 hours). You can book for up to 30 days at a time.'],
  ['Can I cancel my booking?','Yes. You can cancel from the My Bookings page. In this demo, cancellation simply updates the status in your browser.'],
  ['Is fuel included in the price?','No. Cars are given with a fixed fuel level and should be returned with the same level.'],
  ['Is the payment real?','No. This is a demo website. The payment step is simulated and no real money, card or UPI details are used.'],
  ['Can I rent a car with a driver?','Currently Rent-a-Ride offers self-drive rentals only.']
];

/* ---------- Small helpers ---------- */
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const getCar = id => CARS.find(c => c.id === id);
const carImg = (c, n=1) => `assets/images/${c.id}-${n}.svg`;
const param = k => new URLSearchParams(location.search).get(k);
const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

/* Dates are handled as local YYYY-MM-DD strings to avoid timezone bugs */
const pad = n => String(n).padStart(2,'0');
const toISO = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayISO = () => toISO(new Date());
const parseISO = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate()+n); return toISO(d); };
const diffDays = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const fmtDate = s => parseISO(s).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'});
const MAX_DAYS = 30;

/* ---------- LocalStorage helpers ---------- */
const Store = {
  get(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
const getUsers    = () => Store.get('rar_users', []);
const getSession  = () => Store.get('rar_session', null);
const getBookings = () => Store.get('rar_bookings', []);
const currentUser = () => { const s = getSession(); return s ? getUsers().find(u => u.email === s.email) || null : null; };
const userBookings = () => { const u = currentUser(); return u ? getBookings().filter(b => b.userEmail === u.email) : []; };
function requireAuth() {
  if (currentUser()) return true;
  location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
  return false;
}

/* ---------- Toasts ---------- */
function toast(msg, type='info', ms=3500) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `<span class="toast-ico">${{success:'✓',error:'!',info:'i'}[type]||'i'}</span><span>${esc(msg)}</span>`;
  box.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

/* ---------- Modal ---------- */
function showModal({title, html, actions=[{label:'Close', cls:'btn-outline'}]}) {
  closeModal();
  const o = document.createElement('div');
  o.className = 'modal-overlay'; o.id = 'modal';
  o.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><h3>${esc(title)}</h3><button class="modal-x" aria-label="Close">×</button></div><div class="modal-body">${html}</div><div class="modal-foot"></div></div>`;
  const foot = $('.modal-foot', o);
  actions.forEach(a => {
    const b = document.createElement('button');
    b.className = 'btn ' + (a.cls || 'btn-primary'); b.textContent = a.label;
    b.onclick = () => { closeModal(); if (a.onClick) a.onClick(); };
    foot.appendChild(b);
  });
  $('.modal-x', o).onclick = closeModal;
  o.addEventListener('click', e => { if (e.target === o) closeModal(); });
  document.body.appendChild(o);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => o.classList.add('show'));
}
function closeModal() { const o = $('#modal'); if (o) o.remove(); document.body.classList.remove('no-scroll'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ---------- Form validation helpers ---------- */
function setErr(input, msg) {
  const box = input.closest('.field') || input.parentElement;
  const small = $('.error', box) || input.parentElement.querySelector('.error');
  input.classList.toggle('invalid', !!msg);
  if (small) small.textContent = msg || '';
  return !msg;
}
function clearErrs(form) { $$('.invalid', form).forEach(i => i.classList.remove('invalid')); $$('.error', form).forEach(e => e.textContent = ''); }
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const isPhone = v => /^[6-9]\d{9}$/.test(v);

/* ---------- Layout: header and footer ---------- */
function renderLayout() {
  const pg = document.body.dataset.page, user = currentUser();
  const link = (href, label, key) => `<a href="${href}" class="${pg === key ? 'active' : ''}">${label}</a>`;
  $('#site-header').innerHTML = `
  <header class="site-header"><div class="container nav-wrap">
    <a class="brand" href="index.html"><img src="assets/images/logo.svg" alt="" width="38" height="38"><span>Rent<em>-a-</em>Ride</span></a>
    <button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="mainNav"><span></span><span></span><span></span></button>
    <nav class="main-nav" id="mainNav">
      ${link('index.html','Home','home')}${link('cars.html','Cars','cars')}${link('index.html#how','How it works','x')}${link('my-bookings.html','My Bookings','my-bookings')}${link('contact.html','Contact','contact')}
      <span class="nav-auth">${user
        ? `<span class="hi">Hi, ${esc(user.name.split(' ')[0])}</span><button class="btn btn-outline btn-sm" id="logoutBtn">Logout</button>`
        : `<a class="btn btn-outline btn-sm" href="login.html">Login</a><a class="btn btn-primary btn-sm" href="register.html">Register</a>`}</span>
    </nav>
  </div></header>`;
  $('#site-footer').innerHTML = `
  <footer class="site-footer"><div class="container footer-grid">
    <div><a class="brand light" href="index.html"><img src="assets/images/logo.svg" alt="" width="34" height="34"><span>Rent<em>-a-</em>Ride</span></a>
      <p>Affordable self-drive car rental for everyday Indian drivers.</p></div>
    <div><h4>Quick links</h4><a href="index.html">Home</a><a href="cars.html">Browse cars</a><a href="my-bookings.html">My bookings</a><a href="contact.html">Contact</a></div>
    <div><h4>Help</h4><a href="index.html#how">How it works</a><a href="index.html#faq">FAQ</a><a href="login.html">Login</a><a href="register.html">Register</a></div>
    <div><h4>Popular cars</h4>${['swift','ertiga','punch','dzire'].map(i => `<a href="car-details.html?id=${i}">${getCar(i).name}</a>`).join('')}</div>
  </div>
  <div class="footer-bottom"><div class="container"><span>© ${new Date().getFullYear()} Rent-a-Ride. Demo project – not a real business.</span><span>Demo Payment Only – No Real Money Charged.</span></div></div></footer>
  <button id="toTop" class="to-top" aria-label="Back to top">↑</button>`;

  /* mobile nav */
  const tg = $('.nav-toggle'), nav = $('#mainNav');
  tg.onclick = () => { const o = nav.classList.toggle('open'); tg.classList.toggle('open', o); tg.setAttribute('aria-expanded', o); };
  $$('#mainNav a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); tg.classList.remove('open'); }));
  const lo = $('#logoutBtn');
  if (lo) lo.onclick = () => { localStorage.removeItem('rar_session'); toast('You have been logged out.', 'success'); setTimeout(() => location.href = 'index.html', 700); };

  /* back to top + header shadow */
  const top = $('#toTop');
  addEventListener('scroll', () => { top.classList.toggle('show', scrollY > 400); $('.site-header').classList.toggle('scrolled', scrollY > 10); });
  top.onclick = () => scrollTo({top:0, behavior:'smooth'});
}

/* ---------- Reviews (sample + user submitted) ---------- */
const getReviews = carId => [...Store.get('rar_reviews', []), ...SAMPLE_REVIEWS].filter(r => r.carId === carId);
function carRating(c) {
  const rv = getReviews(c.id); if (!rv.length) return {avg:c.rating, n:0};
  return {avg: rv.reduce((s,r) => s + r.rating, 0) / rv.length, n: rv.length};
}

/* ---------- Reusable car card ---------- */
function cardHTML(c) {
  const r = carRating(c);
  return `<article class="car-card">
    <a href="car-details.html?id=${c.id}" class="car-img"><img src="${carImg(c)}" alt="${esc(c.name)}" loading="lazy"><span class="tag">${c.category}</span></a>
    <div class="car-body">
      <div class="car-top"><h3>${esc(c.name)}</h3><span class="rate" title="${r.avg.toFixed(1)} rating">${stars(r.avg)} <small>${r.avg.toFixed(1)}</small></span></div>
      <ul class="specs"><li>⛽ ${c.fuel}</li><li>⚙ ${c.transmission}</li><li>👥 ${c.seats} seats</li></ul>
      <div class="car-foot"><div class="price"><b>${inr(c.price)}</b><small>/ day</small></div>
        <a class="btn btn-primary btn-sm" href="car-details.html?id=${c.id}">View Details</a></div>
    </div></article>`;
}

/* ---------- FAQ accordion ---------- */
function renderFaq(el) {
  el.innerHTML = FAQS.map(([q,a],i) => `<div class="faq-item"><button class="faq-q" aria-expanded="false" aria-controls="fa${i}">${esc(q)}<span>+</span></button><div class="faq-a" id="fa${i}"><p>${esc(a)}</p></div></div>`).join('');
  $$('.faq-q', el).forEach(b => b.onclick = () => {
    const item = b.parentElement, open = !item.classList.contains('open');
    $$('.faq-item', el).forEach(i => { i.classList.remove('open'); $('.faq-q', i).setAttribute('aria-expanded', false); $('.faq-q span', i).textContent = '+'; });
    if (open) { item.classList.add('open'); b.setAttribute('aria-expanded', true); $('span', b).textContent = '−'; }
  });
}

/* ---------- Location <select> filler ---------- */
function fillLocations(sel, placeholder) {
  sel.innerHTML = `<option value="">${placeholder}</option>` + LOCATIONS.map(l => `<option>${l}</option>`).join('');
}

/* ---------- Home page ---------- */
function initHome() {
  $('#featuredGrid').innerHTML = CARS.filter(c => c.featured).slice(0,6).map(cardHTML).join('');
  $('#testimonials').innerHTML = TESTIMONIALS.map(t => `<figure class="testi"><div class="stars">${stars(t.rating)}</div><blockquote>“${esc(t.text)}”</blockquote><figcaption><span class="avatar">${t.name[0]}</span><div><b>${esc(t.name)}</b><small>${esc(t.role)}</small></div></figcaption></figure>`).join('');
  renderFaq($('#faqList'));
  const f = $('#heroSearch'), pick = $('#hsPick'), ret = $('#hsRet');
  fillLocations($('#hsLoc'), 'Any location');
  pick.min = todayISO(); ret.min = addDays(todayISO(), 1);
  pick.onchange = () => { if (pick.value) { ret.min = addDays(pick.value, 1); if (ret.value && ret.value <= pick.value) ret.value = ''; } };
  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f);
    let ok = true;
    if (pick.value && pick.value < todayISO()) ok = setErr(pick, 'Pickup cannot be in the past');
    if (ret.value && !pick.value) ok = setErr(pick, 'Select a pickup date first') && ok;
    if (pick.value && ret.value && ret.value <= pick.value) ok = setErr(ret, 'Return must be after pickup');
    if (pick.value && ret.value && diffDays(pick.value, ret.value) > MAX_DAYS) ok = setErr(ret, `Maximum ${MAX_DAYS} days`);
    if (!ok) return toast('Please fix the highlighted fields.', 'error');
    Store.set('rar_search', {pickup: pick.value, ret: ret.value, loc: $('#hsLoc').value});
    const q = $('#hsQ').value.trim();
    location.href = 'cars.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  };
}

/* ---------- Contact page ---------- */
function initContact() {
  const f = $('#contactForm');
  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f);
    const n = $('#cName'), em = $('#cEmail'), s = $('#cSubject'), m = $('#cMsg');
    let ok = true;
    ok = setErr(n, n.value.trim().length < 2 ? 'Please enter your name' : '') && ok;
    ok = setErr(em, !isEmail(em.value.trim()) ? 'Enter a valid email address' : '') && ok;
    ok = setErr(s, !s.value ? 'Please select a subject' : '') && ok;
    ok = setErr(m, m.value.trim().length < 10 ? 'Message must be at least 10 characters' : '') && ok;
    if (!ok) return toast('Please correct the errors in the form.', 'error');
    const all = Store.get('rar_messages', []);
    all.push({name:n.value.trim(), email:em.value.trim(), subject:s.value, message:m.value.trim(), at:new Date().toISOString()});
    Store.set('rar_messages', all);
    f.reset();
    showModal({title:'Message sent', html:'<p>Thank you! Your message was saved in this browser (demo). A real website would email our team.</p>', actions:[{label:'OK', cls:'btn-primary'}]});
  };
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderLayout();
  const pg = document.body.dataset.page;
  if (pg === 'home') initHome();
  if (pg === 'contact') initContact();
  /* smooth scroll for in-page hashes (also when arriving with a hash) */
  if (location.hash) setTimeout(() => { const t = $(location.hash); if (t) t.scrollIntoView({behavior:'smooth'}); }, 150);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); t.scrollIntoView({behavior:'smooth'}); } }));
});
