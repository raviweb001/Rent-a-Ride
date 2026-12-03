/* Rent-a-Ride - auth.js : demo register/login + customer account page
   WARNING: frontend-only demo. Passwords are only lightly encoded in LocalStorage
   and anyone with browser access can read them. NEVER use this for real authentication. */

const demoHash = s => btoa(unescape(encodeURIComponent('rar::' + s)));   // NOT real hashing

function initRegister() {
  if (currentUser()) return location.replace('my-bookings.html');
  const f = $('#registerForm');
  $('#rPhone').oninput = e => e.target.value = e.target.value.replace(/\D/g, '');
  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f);
    const n=$('#rName'), em=$('#rEmail'), ph=$('#rPhone'), p1=$('#rPass'), p2=$('#rPass2'); let ok = true;
    const email = em.value.trim().toLowerCase();
    ok = setErr(n, n.value.trim().length < 2 ? 'Enter your full name' : '') && ok;
    ok = setErr(em, !isEmail(email) ? 'Enter a valid email' : (getUsers().some(u => u.email === email) ? 'This email is already registered' : '')) && ok;
    ok = setErr(ph, !isPhone(ph.value) ? 'Enter a valid 10-digit mobile number' : '') && ok;
    ok = setErr(p1, p1.value.length < 6 ? 'Password must be at least 6 characters' : '') && ok;
    ok = setErr(p2, p2.value !== p1.value ? 'Passwords do not match' : '') && ok;
    if (!ok) return toast('Please fix the errors and try again.', 'error');
    const users = getUsers(); users.push({name:n.value.trim(), email, phone:ph.value, pass:demoHash(p1.value), joined:todayISO()});
    Store.set('rar_users', users); Store.set('rar_session', {email});
    toast('Account created! Redirecting...', 'success');
    setTimeout(() => location.href = safeNext() || 'my-bookings.html', 900);
  };
}
/* only allow redirects to our own pages */
function safeNext() { const n = param('next'); return n && /^[\w-]+\.html(\?[\w=&%.-]*)?$/.test(n) ? n : ''; }

function initLogin() {
  if (currentUser()) return location.replace('my-bookings.html');
  const f = $('#loginForm');
  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f);
    const em=$('#lEmail'), pw=$('#lPass'); let ok = true;
    const email = em.value.trim().toLowerCase();
    ok = setErr(em, !isEmail(email) ? 'Enter a valid email' : '') && ok;
    ok = setErr(pw, !pw.value ? 'Enter your password' : '') && ok;
    if (!ok) return;
    const u = getUsers().find(x => x.email === email && x.pass === demoHash(pw.value));
    if (!u) { setErr(pw, 'Incorrect email or password'); return toast('Login failed. Check your details.', 'error'); }
    Store.set('rar_session', {email}); toast('Welcome back, ' + u.name.split(' ')[0] + '!', 'success');
    setTimeout(() => location.href = safeNext() || 'my-bookings.html', 800);
  };
}

/* ---------- My bookings ---------- */
let bookingFilter = 'all';
function initAccount() {
  if (!requireAuth()) return;
  const u = currentUser(), all = userBookings();
  $('#profileCard').innerHTML = `<div class="avatar big">${esc(u.name[0])}</div><h3>${esc(u.name)}</h3>
    <ul class="info-list"><li><b>Email</b><span>${esc(u.email)}</span></li><li><b>Mobile</b><span>${esc(u.phone)}</span></li><li><b>Member since</b><span>${fmtDate(u.joined)}</span></li>
    <li><b>Total bookings</b><span>${all.length}</span></li></ul>
    <div class="notice small">Demo account stored only in this browser. Frontend-only authentication is not secure.</div>
    <button class="btn btn-outline btn-block" id="logout2">Logout</button>`;
  $('#logout2').onclick = () => $('#logoutBtn').click();
  $$('#bookingTabs .tab').forEach(t => t.onclick = () => { $$('#bookingTabs .tab').forEach(x => x.classList.remove('active')); t.classList.add('active'); bookingFilter = t.dataset.f; renderBookings(); });
  $('#bookingList').innerHTML = '<div class="skeleton tall"></div>';
  setTimeout(renderBookings, 350);
}
function renderBookings() {
  let list = userBookings();
  if (bookingFilter !== 'all') list = list.filter(b => b.status === bookingFilter);
  const box = $('#bookingList');
  if (!list.length) {
    box.innerHTML = `<div class="empty"><div class="empty-ico">📋</div><h3>${bookingFilter === 'all' ? 'No bookings yet' : 'No ' + bookingFilter.toLowerCase() + ' bookings'}</h3><p>Your trips will appear here once you book a car.</p><a class="btn btn-primary" href="cars.html">Browse Cars</a></div>`;
    return;
  }
  box.innerHTML = list.map(b => `<article class="booking-card">
    <img src="${carImg(getCar(b.carId))}" alt="${esc(b.carName)}">
    <div class="bc-info"><div class="row between"><h3>${esc(b.carName)}</h3><span class="status ${b.status.toLowerCase()}">${b.status}</span></div>
      <p class="muted small">Ref: <b>${b.ref}</b></p>
      <p>${fmtDate(b.pickupDate)} → ${fmtDate(b.returnDate)} · ${b.days} day${b.days>1?'s':''}</p>
      <p class="muted small">📍 ${esc(b.pickupLoc)}</p></div>
    <div class="bc-side"><b>${inr(b.total)}</b>
      <button class="btn btn-outline btn-sm" data-view="${b.ref}">View Details</button>
      ${b.status === 'Confirmed' ? `<button class="btn btn-danger btn-sm" data-cancel="${b.ref}">Cancel</button>` : ''}</div>
  </article>`).join('');
  $$('[data-view]', box).forEach(x => x.onclick = () => viewBooking(x.dataset.view));
  $$('[data-cancel]', box).forEach(x => x.onclick = () => cancelBooking(x.dataset.cancel));
}
const findBooking = ref => userBookings().find(b => b.ref === ref);
function viewBooking(ref) {
  const b = findBooking(ref); if (!b) return;
  showModal({title:'Booking ' + b.ref, html:`<dl class="sum-list">
    <div><dt>Status</dt><dd><span class="status ${b.status.toLowerCase()}">${b.status}</span></dd></div>
    <div><dt>Car</dt><dd>${esc(b.carName)}</dd></div><div><dt>Customer</dt><dd>${esc(b.name)} (${esc(b.phone)})</dd></div>
    <div><dt>Pickup</dt><dd>${fmtDate(b.pickupDate)}, ${b.pickupTime}</dd></div><div><dt>Return</dt><dd>${fmtDate(b.returnDate)}</dd></div>
    <div><dt>Location</dt><dd>${esc(b.pickupLoc)}</dd></div><div><dt>Duration</dt><dd>${b.days} day${b.days>1?'s':''} × ${inr(b.rate)}</dd></div>
    <div><dt>Subtotal</dt><dd>${inr(b.subtotal)}</dd></div><div><dt>GST (5%)</dt><dd>${inr(b.tax)}</dd></div>
    <div class="total"><dt>Total</dt><dd>${inr(b.total)}</dd></div><div><dt>Payment</dt><dd>${esc(b.payment)}</dd></div>
    <div><dt>Booked on</dt><dd>${fmtDate(toISO(new Date(b.createdAt)))}</dd></div></dl>
    <div class="demo-banner small">Demo Payment Only – No Real Money Charged.</div>`});
}
function cancelBooking(ref) {
  const b = findBooking(ref); if (!b) return;
  showModal({title:'Cancel this booking?', html:`<p>Cancel <b>${esc(b.carName)}</b> (${fmtDate(b.pickupDate)} → ${fmtDate(b.returnDate)})? This is a demo cancellation, so no real refund is processed.</p>`,
    actions:[{label:'Keep Booking', cls:'btn-outline'},{label:'Yes, Cancel', cls:'btn-danger', onClick:() => {
      const all = getBookings(), i = all.findIndex(x => x.ref === ref);
      if (i > -1) { all[i].status = 'Cancelled'; all[i].cancelledAt = new Date().toISOString(); Store.set('rar_bookings', all); }
      renderBookings(); toast('Booking cancelled (demo).', 'success');
    }}]});
}

document.addEventListener('DOMContentLoaded', () => {
  const pg = document.body.dataset.page;
  if (pg === 'register') initRegister();
  if (pg === 'login') initLogin();
  if (pg === 'my-bookings') initAccount();
});
