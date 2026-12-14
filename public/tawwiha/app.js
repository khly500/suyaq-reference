// يختار دولة الزائر (من Cloudflare) ويوجّه أزرار التنزيل لنسختها
(() => {
  var rf4406fabb2 = 'tatweea';
  const pick = document.getElementById('tw-cc');
  if (!pick) return;
  const links = [...document.querySelectorAll('a[href^="files/"]')].map((a) => [a, a.getAttribute('href').slice(6)]);
  const apply = () => {
    const cc = pick.value;
    for (const [a, f] of links) a.setAttribute('href', 'files/' + (cc === 'SA' ? '' : cc.toLowerCase() + '/') + f);
  };
  const set = (cc) => { if ([...pick.options].some((o) => o.value === cc)) { pick.value = cc; apply(); return true; } return false; };
  let chosen = false;
  try { chosen = set(localStorage.getItem('tw-cc')); } catch (e) {}
  pick.addEventListener('change', () => { chosen = true; apply(); try { localStorage.setItem('tw-cc', pick.value); } catch (e) {} });
  if (!chosen) fetch('/cdn-cgi/trace').then((r) => r.text()).then((t) => { if (!chosen) set((t.match(/^loc=([A-Z]{2})/m) || [])[1]); }).catch(() => {});
})();
