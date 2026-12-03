/* Rent-a-Ride - cars.js : car listing page + car details page */

/* ================= LISTING ================= */
function initListing() {
  const el = {q:$('#fSearch'), cat:$('#fCat'), price:$('#fPrice'), out:$('#fPriceOut'), fuel:$('#fFuel'), trans:$('#fTrans'), sort:$('#fSort'), grid:$('#carGrid'), count:$('#resultCount')};
  const uniq = k => [...new Set(CARS.map(c => c[k]))];
  uniq('category').forEach(v => el.cat.add(new Option(v, v)));
  uniq('fuel').forEach(v => el.fuel.add(new Option(v, v)));
  uniq('transmission').forEach(v => el.trans.add(new Option(v, v)));
  if (param('q')) el.q.value = param('q');
  if (param('category')) el.cat.value = param('category');

  function filtered() {
    const q = el.q.value.trim().toLowerCase(), max = +el.price.value;
    let list = CARS.filter(c =>
      (!q || c.name.toLowerCase().includes(q)) &&
      (!el.cat.value || c.category === el.cat.value) &&
      c.price <= max &&
      (!el.fuel.value || c.fuel === el.fuel.value) &&
      (!el.trans.value || c.transmission === el.trans.value));
    if (el.sort.value === 'asc') list.sort((a,b) => a.price - b.price);
    if (el.sort.value === 'desc') list.sort((a,b) => b.price - a.price);
    return list;
  }
  function render() {
    el.out.textContent = inr(el.price.value);
    const list = filtered();
    el.count.textContent = `${list.length} car${list.length === 1 ? '' : 's'} found`;
    el.grid.innerHTML = list.length ? list.map(cardHTML).join('') :
      `<div class="empty"><div class="empty-ico">🚗</div><h3>No cars match your filters</h3><p>Try a different name or widen the price range.</p><button class="btn btn-primary" id="emptyReset">Clear Filters</button></div>`;
    const b = $('#emptyReset'); if (b) b.onclick = reset;
  }
  function showLoading(then) {           // skeleton loading state
    el.grid.innerHTML = Array(6).fill('<div class="skeleton card-sk"></div>').join('');
    clearTimeout(showLoading.t); showLoading.t = setTimeout(then, 450);
  }
  function reset() { el.q.value = ''; el.cat.value = ''; el.fuel.value = ''; el.trans.value = ''; el.sort.value = ''; el.price.value = 3000; render(); toast('Filters cleared', 'info', 1800); }

  [el.cat, el.fuel, el.trans, el.sort].forEach(i => i.onchange = render);
  el.price.oninput = render;
  el.q.oninput = render;
  $('#resetFilters').onclick = reset;
  $('#filterToggle').onclick = () => $('#filters').classList.toggle('open');
  showLoading(render);
}

/* ================= DETAILS ================= */
function initDetails() {
  const car = getCar(param('id'));
  const root = $('#detailsRoot');
  if (!car) {
    root.innerHTML = `<div class="empty"><div class="empty-ico">🔍</div><h3>Car not found</h3><p>The car you are looking for does not exist.</p><a class="btn btn-primary" href="cars.html">Browse Cars</a></div>`;
    $('#reviewForm').hidden = true; return;
  }
  document.title = car.name + ' | Rent-a-Ride';
  $('#crumbName').textContent = car.name;
  const r = carRating(car);
  root.innerHTML = `
  <div class="details-grid">
    <div class="gallery">
      <div class="gallery-main"><img id="mainImg" src="${carImg(car,1)}" alt="${esc(car.name)}"></div>
      <div class="thumbs">${[1,2,3].map(n => `<button class="thumb ${n===1?'active':''}" data-n="${n}" aria-label="View image ${n}"><img src="${carImg(car,n)}" alt=""></button>`).join('')}</div>
    </div>
    <div class="details-info">
      <span class="tag solid">${car.category}</span>
      <h1>${esc(car.name)}</h1>
      <div class="rate big">${stars(r.avg)} <b>${r.avg.toFixed(1)}</b> <small>(${r.n} review${r.n===1?'':'s'})</small></div>
      <div class="price-box"><b>${inr(car.price)}</b><span>per day</span></div>
      <p class="desc">${esc(car.desc)}</p>
      <div class="spec-grid">
        <div><small>Fuel type</small><b>${car.fuel}</b></div><div><small>Transmission</small><b>${car.transmission}</b></div>
        <div><small>Seating</small><b>${car.seats} persons</b></div><div><small>Mileage</small><b>${car.mileage}</b></div>
        <div><small>Boot space</small><b>${car.luggage}</b></div><div><small>Category</small><b>${car.category}</b></div>
      </div>
      <ul class="ticks"><li>Free cancellation (demo)</li><li>Clean and sanitised car</li><li>24x7 roadside help</li></ul>
      <div class="row gap"><a class="btn btn-primary btn-lg" href="booking.html?car=${car.id}">Book Now</a><a class="btn btn-outline btn-lg" href="cars.html">Back to Cars</a></div>
    </div>
  </div>`;
  $$('.thumb').forEach(t => t.onclick = () => {
    $$('.thumb').forEach(x => x.classList.remove('active')); t.classList.add('active');
    $('#mainImg').src = carImg(car, t.dataset.n);
  });
  renderReviews(car);

  const f = $('#reviewForm'), u = currentUser();
  if (u) $('#rvName').value = u.name;
  f.onsubmit = e => {
    e.preventDefault(); clearErrs(f);
    const n = $('#rvName'), rt = $('#rvRating'), tx = $('#rvText'); let ok = true;
    ok = setErr(n, n.value.trim().length < 2 ? 'Enter your name' : '') && ok;
    ok = setErr(rt, !rt.value ? 'Select a rating' : '') && ok;
    ok = setErr(tx, tx.value.trim().length < 10 ? 'Write at least 10 characters' : '') && ok;
    if (!ok) return toast('Please complete the review form.', 'error');
    const all = Store.get('rar_reviews', []);
    all.unshift({carId:car.id, name:n.value.trim(), rating:+rt.value, text:tx.value.trim(), date:todayISO()});
    Store.set('rar_reviews', all);
    tx.value = ''; rt.value = '';
    renderReviews(car); toast('Thanks! Your review was added.', 'success');
  };
}
function renderReviews(car) {
  const rv = getReviews(car.id), r = carRating(car);
  $('#ratingSummary').textContent = rv.length ? `${r.avg.toFixed(1)} out of 5 from ${rv.length} review${rv.length===1?'':'s'} for ${car.name}` : 'No reviews yet. Be the first to review this car.';
  $('#reviewList').innerHTML = rv.length ? rv.map(x => `<div class="review"><div class="avatar">${esc(x.name[0])}</div><div><div class="row between"><b>${esc(x.name)}</b><small class="muted">${fmtDate(x.date)}</small></div><div class="stars">${stars(x.rating)}</div><p>${esc(x.text)}</p></div></div>`).join('')
    : `<div class="empty small"><p>No reviews yet.</p></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const pg = document.body.dataset.page;
  if (pg === 'cars') initListing();
  if (pg === 'details') initDetails();
});
