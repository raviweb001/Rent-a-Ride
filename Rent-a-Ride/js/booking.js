/* Rent-a-Ride - booking.js : booking form, price calculation, demo payment, confirmation */

const TAX_RATE = 0.05;   // 5% GST (sample)

/* Price calculation - reused by form, summary, payment and confirmation */
function calcPrice(car, pickup, ret) {
  const days = (pickup && ret) ? diffDays(pickup, ret) : 0;
  if (days < 1) return {days:0, subtotal:0, tax:0, total:0};
  const subtotal = days * car.price, tax = Math.round(subtotal * TAX_RATE);
  return {days, subtotal, tax, total: subtotal + tax};
}
/* Prevent double booking of the same car on overlapping dates */
function isAvailable(carId, pickup, ret) {
  return !getBookings().some(b => b.carId === carId && b.status === 'Confirmed' && pickup < b.returnDate && ret > b.pickupDate);
}
const genRef = () => 'RAR-' + Array.from({length:8}, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');

function summaryHTML(car, d, p) {
  if (!car) return '<p class="muted">Select a car to see your price.</p>';
  return `<h3>Booking summary</h3>
  <img class="sum-img" src="${carImg(car)}" alt="${esc(car.name)}">
  <h4>${esc(car.name)}</h4><p class="muted small">${car.category} · ${car.fuel} · ${car.transmission} · ${car.seats} seats</p>
  <dl class="sum-list">
    <div><dt>Pickup</dt><dd>${d.pickupDate ? fmtDate(d.pickupDate) + (d.pickupTime ? ', ' + d.pickupTime : '') : '—'}</dd></div>
    <div><dt>Return</dt><dd>${d.returnDate ? fmtDate(d.returnDate) : '—'}</dd></div>
    <div><dt>Location</dt><dd>${esc(d.pickupLoc || '—')}</dd></div>
    <div><dt>Duration</dt><dd>${p.days ? p.days + ' day' + (p.days>1?'s':'') : '—'}</dd></div>
    <div><dt>Rate</dt><dd>${inr(car.price)} / day</dd></div>
    <div><dt>Subtotal</dt><dd>${inr(p.subtotal)}</dd></div>
    <div><dt>GST (5%)</dt><dd>${inr(p.tax)}</dd></div>
    <div class="total"><dt>Total</dt><dd>${inr(p.total)}</dd></div>
  </dl>`;
}

function setStep(n) {
  ['stepTrip','stepPay','stepDone'].forEach((id,i) => $('#'+id).hidden = i !== n);
  $$('#stepper li').forEach((li,i) => { li.classList.toggle('active', i === n); li.classList.toggle('done', i < n); });
  scrollTo({top:0, behavior:'smooth'});
}

function initBooking() {
  if (!requireAuth()) return;
  const user = currentUser(), f = $('#bookingForm');
  const el = {car:$('#bCar'), name:$('#bName'), phone:$('#bPhone'), loc:$('#bLoc'), pick:$('#bPick'), time:$('#bTime'), ret:$('#bRet'), terms:$('#bTerms')};

  el.car.innerHTML = '<option value="">Select a car</option>' + CARS.map(c => `<option value="${c.id}">${c.name} – ${inr(c.price)}/day</option>`).join('');
  fillLocations(el.loc, 'Select pickup location');
  el.pick.min = todayISO(); el.ret.min = addDays(todayISO(), 1);

  /* prefill: URL car, previous search, saved draft, user profile */
  const search = Store.get('rar_search', {}), draft = Store.get('rar_draft', {});
  el.name.value = draft.name || user.name; el.phone.value = draft.phone || user.phone || '';
  el.car.value = getCar(param('car')) ? param('car') : (draft.carId || '');
  el.loc.value = draft.pickupLoc || search.loc || '';
  el.pick.value = (draft.pickupDate || search.pickup || ''); el.ret.value = (draft.returnDate || search.ret || '');
  if (el.pick.value < todayISO()) { el.pick.value = ''; el.ret.value = ''; }
  if (draft.pickupTime) el.time.value = draft.pickupTime;

  const data = () => ({carId:el.car.value, name:el.name.value.trim(), phone:el.phone.value.trim(), pickupLoc:el.loc.value, pickupDate:el.pick.value, pickupTime:el.time.value, returnDate:el.ret.value});
  function updateSummary() {
    const d = data(), car = getCar(d.carId);
    $('#liveSummary').innerHTML = summaryHTML(car, d, car ? calcPrice(car, d.pickupDate, d.returnDate) : {});
  }
  /* keep date inputs consistent so invalid ranges cannot be chosen */
  function syncDates() {
    if (el.pick.value) {
      el.ret.min = addDays(el.pick.value, 1); el.ret.max = addDays(el.pick.value, MAX_DAYS);
      if (el.ret.value && (el.ret.value <= el.pick.value || el.ret.value > el.ret.max)) { el.ret.value = ''; toast('Please choose a return date again.', 'info', 2200); }
    }
  }
  el.pick.onchange = () => { syncDates(); updateSummary(); };
  [el.car, el.loc, el.time, el.ret].forEach(i => i.onchange = updateSummary);
  syncDates(); updateSummary();
  el.phone.oninput = () => el.phone.value = el.phone.value.replace(/\D/g, '');

  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f); $('#bTermsErr').textContent = '';
    const d = data(), car = getCar(d.carId); let ok = true;
    ok = setErr(el.car, !car ? 'Please select a car' : '') && ok;
    ok = setErr(el.name, d.name.length < 2 ? 'Enter your full name' : '') && ok;
    ok = setErr(el.phone, !isPhone(d.phone) ? 'Enter a valid 10-digit mobile number' : '') && ok;
    ok = setErr(el.loc, !d.pickupLoc ? 'Select a pickup location' : '') && ok;
    let pe = '';
    if (!d.pickupDate) pe = 'Select a pickup date';
    else if (d.pickupDate < todayISO()) pe = 'Pickup date cannot be in the past';
    ok = setErr(el.pick, pe) && ok;
    ok = setErr(el.time, !d.pickupTime ? 'Select pickup time' : '') && ok;
    let re = '';
    if (!d.returnDate) re = 'Select a return date';
    else if (d.pickupDate && d.returnDate <= d.pickupDate) re = 'Return date must be after pickup date';
    else if (d.pickupDate && diffDays(d.pickupDate, d.returnDate) > MAX_DAYS) re = `Maximum rental is ${MAX_DAYS} days`;
    ok = setErr(el.ret, re) && ok;
    if (!el.terms.checked) { $('#bTermsErr').textContent = 'Please accept the terms to continue'; ok = false; }
    if (ok && !isAvailable(d.carId, d.pickupDate, d.returnDate)) {
      ok = false; setErr(el.car, 'This car is already booked for the selected dates');
      showModal({title:'Car not available', html:`<p>${esc(car.name)} is already booked for part of these dates. Please choose different dates or another car.</p>`});
    }
    if (!ok) return toast('Please fix the highlighted fields.', 'error');
    Store.set('rar_draft', d);
    showPayment(d);
  };

  function showPayment(d) {
    const car = getCar(d.carId), p = calcPrice(car, d.pickupDate, d.returnDate);
    $('#paySummary').innerHTML = `<dl class="sum-list boxed">
      <div><dt>Name</dt><dd>${esc(d.name)}</dd></div><div><dt>Mobile</dt><dd>${esc(d.phone)}</dd></div>
      <div><dt>Car</dt><dd>${esc(car.name)}</dd></div><div><dt>Pickup</dt><dd>${fmtDate(d.pickupDate)}, ${d.pickupTime}</dd></div>
      <div><dt>Return</dt><dd>${fmtDate(d.returnDate)}</dd></div><div><dt>Location</dt><dd>${esc(d.pickupLoc)}</dd></div>
      <div><dt>Duration</dt><dd>${p.days} day${p.days>1?'s':''}</dd></div><div class="total"><dt>Amount to pay</dt><dd>${inr(p.total)}</dd></div></dl>`;
    $('#payTotal').innerHTML = summaryHTML(car, d, p) + '<div class="demo-banner small">Demo Payment Only – No Real Money Charged.</div>';
    setStep(1);
    $('#backToTrip').onclick = () => setStep(0);
    const btn = $('#payBtn');
    btn.onclick = () => {
      if (!isAvailable(d.carId, d.pickupDate, d.returnDate)) return toast('Car no longer available for these dates.', 'error');
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Processing demo payment...';
      setTimeout(() => {                      // simulated payment delay
        const b = {ref:genRef(), userEmail:user.email, carId:car.id, carName:car.name, ...d, days:p.days, rate:car.price, subtotal:p.subtotal, tax:p.tax, total:p.total, status:'Confirmed', payment:'Demo payment (no real money)', createdAt:new Date().toISOString()};
        const all = getBookings(); all.unshift(b);
        if (!Store.set('rar_bookings', all)) { btn.disabled = false; btn.textContent = 'Demo Pay Now'; return toast('Could not save booking (storage unavailable).', 'error'); }
        localStorage.removeItem('rar_draft');
        btn.disabled = false; btn.textContent = 'Demo Pay Now';
        showConfirmation(b); toast('Demo payment successful!', 'success');
      }, 1600);
    };
  }
}

function showConfirmation(b) {
  const car = getCar(b.carId);
  $('#stepDone').innerHTML = `<div class="card confirm">
    <div class="check-circle">✓</div><h2>Booking confirmed!</h2>
    <p class="muted">Thank you, ${esc(b.name)}. Your trip is booked.</p>
    <div class="ref-box"><small>Booking reference</small><b>${b.ref}</b></div>
    <div class="demo-banner">Demo Payment Only – No Real Money Charged.</div>
    <div class="confirm-grid"><img src="${carImg(car)}" alt="${esc(b.carName)}">
    <dl class="sum-list">
      <div><dt>Car</dt><dd>${esc(b.carName)}</dd></div><div><dt>Pickup</dt><dd>${fmtDate(b.pickupDate)}, ${b.pickupTime}</dd></div>
      <div><dt>Return</dt><dd>${fmtDate(b.returnDate)}</dd></div><div><dt>Location</dt><dd>${esc(b.pickupLoc)}</dd></div>
      <div><dt>Duration</dt><dd>${b.days} day${b.days>1?'s':''}</dd></div><div class="total"><dt>Total paid (demo)</dt><dd>${inr(b.total)}</dd></div></dl></div>
    <div class="row gap center-row"><a class="btn btn-primary" href="my-bookings.html">View My Bookings</a><button class="btn btn-outline" onclick="window.print()">Print Receipt</button><a class="btn btn-outline" href="cars.html">Book Another Car</a></div>
  </div>`;
  setStep(2);
}

document.addEventListener('DOMContentLoaded', () => { if (document.body.dataset.page === 'booking') initBooking(); });
