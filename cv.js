/* The CV is an ordinary download link. Where the page is shown inside a viewer that blocks those,
   the viewer saves the file instead, and if it can't, the link becomes an email asking for the CV. */
if (window.claude && window.claude.use) {
  const links = document.querySelectorAll("a[download]");
  const pdf = fetch(links[0].getAttribute("href")).then(r => (r.ok ? r.blob() : null)).catch(() => null);
  let viewer = null;
  window.claude.use("downloads").then(d => { viewer = d; }, () => {});
  links.forEach(a => a.addEventListener("click", async e => {
    e.preventDefault();
    const data = await pdf;
    if (viewer && data) {
      try { await viewer.save({ filename: a.getAttribute("download"), data }); } catch { /* they said no */ }
    } else {
      location.href = "mailto:kerrielouisedesign@outlook.com?subject=" + encodeURIComponent("Please send me your CV");
    }
  }));
}
