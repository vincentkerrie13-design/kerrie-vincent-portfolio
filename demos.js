/* Two small working versions of the report tools, for the viewer on the home page and for their project pages.
   Every figure in here is made up for the demonstration. */
const num = n => Math.round(n).toLocaleString("en-GB");

/* ---------- numbers in, a laid-out report out ---------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"], RIDES = [1240, 1510, 2180, 2960, 3870, 4420];
const BRANDS = [["Orange", "#ff6a13", "#2a1204"], ["Blue", "#1a49f2", "#0a1440"], ["Green", "#08a857", "#04301b"]];
function report(el) {
  let brand = 0, made = false;
  el.innerHTML = `<div class="demo report">
    <form class="d-in"><h3>City bikes, rides by month</h3>
      <div class="d-rows">${MONTHS.map((m, k) => `<label><span>${m}</span><input type="number" inputmode="numeric" min="0" max="99999" value="${RIDES[k]}"></label>`).join("")}</div>
      <div class="d-brand" role="group" aria-label="Brand colour">${BRANDS.map(([n, c], k) => `<button type="button" aria-pressed="${!k}" style="--c:${c}">${n}</button>`).join("")}</div>
      <button class="d-go">Make the report</button></form>
    <div class="d-out" aria-live="polite"><p class="d-wait">Change any number, pick a colour, then make the report.</p></div></div>`;
  const out = el.querySelector(".d-out"), box = el.querySelectorAll(".d-in input"), full = m => ({ Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June" })[m];
  const make = () => {
    made = true;
    const v = [...box].map(i => Math.min(99999, Math.max(0, +i.value || 0))), sum = v.reduce((a, b) => a + b, 0), top = Math.max(...v, 1), best = v.indexOf(Math.max(...v)), low = v.indexOf(Math.min(...v));
    const [, c, dark] = BRANDS[brand], change = v[0] ? Math.round((v[5] / v[0] - 1) * 100) : null;
    const trend = change === null ? "" : change === 0 ? "June finished level with January." : `June finished ${Math.abs(change)}% ${change > 0 ? "above" : "below"} January.`;
    const pts = v.map((n, k) => `${20 + k * 52},${120 - n / top * 100}`).join(" ");
    out.innerHTML = `<div class="d-pages" style="--c:${c};--dark:${dark}">
      <section class="pg cover"><b>City bikes</b><h4>Half-year ride report</h4><svg viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></section>
      <section class="pg"><h4>${best > 3 ? "Summer brought the riders" : best < 2 ? "The year started strongly" : "Spring was the high point"}</h4><p>${num(sum)} rides in six months. ${full(MONTHS[best])} was the busiest with ${num(v[best])}. ${trend}</p>
        <div class="d-bars" role="img" aria-label="Rides by month: ${v.map((n, k) => MONTHS[k] + " " + num(n)).join(", ")}">${v.map((n, k) => `<i class="${k === best ? "peak" : ""}" style="--h:${Math.max(2, n / top * 100)}%;--k:${k}"><em>${num(n)}</em><span>${MONTHS[k]}</span></i>`).join("")}</div></section>
      <section class="pg"><h4>The numbers</h4><table><thead><tr><th>Month</th><th>Rides</th><th>Share</th></tr></thead><tbody>${v.map((n, k) => `<tr class="${k === best ? "peak" : ""}"><td>${full(MONTHS[k])}</td><td>${num(n)}</td><td>${sum ? Math.round(n / sum * 100) : 0}%</td></tr>`).join("")}</tbody></table><p>${full(MONTHS[low])} was the quietest month.</p></section></div>`;
  };
  el.querySelector("form").addEventListener("submit", e => { e.preventDefault(); make(); if (innerWidth < 900) out.scrollIntoView({ block: "start", behavior: "smooth" }); });
  el.querySelector(".d-brand").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const all = [...b.parentNode.children]; brand = all.indexOf(b); all.forEach(x => x.setAttribute("aria-pressed", x === b)); if (made) make(); });
}

/* ---------- a basket that adds up the hours ---------- */
const WORK_ITEMS = [["Workshop", 6], ["Logo and colours", 24], ["Slide template", 14], ["One-page website", 32], ["Short film", 40], ["eLearning module", 36], ["Set of ten icons", 10], ["Testing and changes", 8]];
function estimate(el) {
  const n = WORK_ITEMS.map(() => 0);
  el.innerHTML = `<div class="demo est"><ul>${WORK_ITEMS.map(([name, h], k) => `<li><span>${name}<small>${h} hours</small></span><span class="step"><button type="button" data-k="${k}" data-d="-1" aria-label="Remove one ${name}">−</button><output>0</output><button type="button" data-k="${k}" data-d="1" aria-label="Add one ${name}">+</button></span></li>`).join("")}</ul>
    <div class="till" aria-live="polite"><strong>0</strong><span>hours</span><p></p></div></div>`;
  const total = () => {
    const h = n.reduce((a, q, k) => a + q * WORK_ITEMS[k][1], 0), days = Math.ceil(h / 7.5 * 2) / 2;
    el.querySelector(".till strong").textContent = num(h);
    el.querySelector(".till p").textContent = h ? `About ${days} ${days === 1 ? "day" : "days"} of work. ${n.map((q, k) => q ? `${q} × ${WORK_ITEMS[k][0].replace(/^[A-Z]/, c => c.toLowerCase())}` : "").filter(Boolean).join(", ")}.` : "The basket is empty. Add some work.";
    el.querySelectorAll("li").forEach((li, k) => { li.classList.toggle("in", !!n[k]); li.querySelector("output").textContent = n[k]; });
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (!b) return; n[b.dataset.k] = Math.min(20, Math.max(0, n[b.dataset.k] + +b.dataset.d)); total(); });
  total();
}
export const demo = (kind, el) => ({ report, estimate })[kind](el);
