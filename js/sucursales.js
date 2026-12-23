/* Pirotecnia Boom · Sucursales (alta, edición, fotos y baja). Solo el dueño puede guardar; el servidor vuelve a controlar cada operación. */
const SUC_BUCKET = 'sucursales';
const SUCP = { items: [], placeId: '', fotos: [], editando: null, ocupado: false };
const sucFotoUrl = k => k === 'local' ? 'https://pirotecniaboom.com.ar/img/local.webp' : sb.storage.from(SUC_BUCKET).getPublicUrl(k).data.publicUrl;
function sucMapsValido(v) {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && !u.port && !u.username && !u.password && (
      (u.hostname === 'maps.app.goo.gl' && u.pathname.length > 1) || (u.hostname === 'goo.gl' && u.pathname.startsWith('/maps/')) ||
      /^maps\.google\.(com|com\.ar)$/.test(u.hostname) || (/^(www\.)?google\.(com|com\.ar)$/.test(u.hostname) && /^\/maps(\/|$)/.test(u.pathname)));
  } catch (e) { return false; }
}
/* Mismo destino que el botón «Cómo llegar» de la tienda */
function sucRutaPanel(b) {
  if (b.maps) return b.maps;
  if (b.id === 'central' && SUCP.placeId) return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Pirotecnia Boom, ' + b.direccion) + '&destination_place_id=' + encodeURIComponent(SUCP.placeId);
  return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(b.direccion);
}
async function sucConvertir(file) {
  if (file.size > 25 * 1024 * 1024) throw new Error('Elegí una foto de hasta 25 MB.');
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
    if (!blob || blob.size > 2097152) throw new Error();
    return blob;
  } catch (e) { throw new Error('No pudimos procesar una foto. Probá con JPG, PNG o WebP.'); }
  finally { URL.revokeObjectURL(url); }
}
PAGINAS.sucursales = async () => {
  const [d, t] = await Promise.all([rpc('sucursales_listar'), rpc('datos_tienda', {}, { silencio: true }).catch(() => ({}))]);
  SUCP.items = d.items || []; SUCP.placeId = (t && t.google_place_id) || '';
  sucListar(d.puede_editar);
};
function sucListar(puede, ok = '') {
  pagina({ titulo: 'Sucursales', icono: 'store', sub: 'Locales que se muestran en la tienda (Sucursales, Nosotros y Dónde estamos)',
    botones: puede ? '<button class="btn btn-p" id="suc_nueva"><i class="fas fa-plus"></i> Agregar sucursal</button>' : '',
    cuerpo: `${ok ? `<div class="panel pb mb3" style="background:#e4f9ee;color:#006246;font-weight:600"><i class="fas fa-circle-check"></i> ${esc(ok)}</div>` : ''}
    <div class="panel">${SUCP.items.map(b => `<div style="display:grid;grid-template-columns:84px 1fr auto;gap:12px;align-items:center;padding:12px;border-bottom:1px solid #eee">
      <img src="${esc(sucFotoUrl(b.fotos[0]))}" alt="" style="width:84px;height:66px;object-fit:cover;border-radius:10px">
      <div><b>${esc(b.nombre)}</b>${b.central ? ' <span class="badge bg">casa central</span>' : ''}<div class="ss">${esc(b.direccion)}</div><div class="ss">${b.fotos.length} ${b.fotos.length === 1 ? 'foto' : 'fotos'} · <a href="${esc(sucRutaPanel(b))}" target="_blank" rel="noopener">Probar ubicación <i class="fas fa-up-right-from-square"></i></a></div></div>
      ${puede ? `<button class="btn btn-s" data-suc-editar="${esc(b.id)}"><i class="fas fa-pen"></i> Editar</button>` : ''}</div>`).join('')}</div>
    <p class="ss mt3">Los cambios se guardan en el sistema y se ven en la tienda desde cualquier dispositivo. La casa central no se puede eliminar.</p>
    <p class="mt2"><a href="https://pirotecniaboom.com.ar/#sucursales" target="_blank" rel="noopener"><i class="fas fa-eye"></i> Ver sucursales en la tienda</a></p>` });
  if (puede) { $('suc_nueva').onclick = () => sucEditar(null); document.querySelectorAll('[data-suc-editar]').forEach(x => x.onclick = () => sucEditar(SUCP.items.find(b => b.id === x.dataset.sucEditar))); }
}
function sucEditar(b) {
  SUCP.editando = b ? { ...b } : null;
  SUCP.fotos.forEach(f => f.blob && URL.revokeObjectURL(f.url));
  SUCP.fotos = (b ? b.fotos : []).map(k => ({ key: k, url: sucFotoUrl(k) }));
  pagina({ titulo: b ? 'Editar sucursal' : 'Agregar sucursal', icono: 'store', sub: b ? esc(b.nombre) : 'Nueva sucursal',
    botones: '<button class="btn" id="suc_volver"><i class="fas fa-arrow-left"></i> Ver sucursales</button>',
    cuerpo: `<div class="panel pb" style="max-width:640px"><form id="suc_form" novalidate>
      <div class="fg"><label class="fl req">Nombre de la sucursal</label><input class="fi" name="nombre" maxlength="80" required value="${esc(b ? b.nombre : '')}" placeholder="Ej. Sucursal Centro"></div>
      <div class="fg"><label class="fl req">Dirección completa</label><input class="fi" name="direccion" maxlength="240" required value="${esc(b ? b.direccion : '')}" placeholder="Calle y número, localidad, provincia"></div>
      <div class="fg"><label class="fl">Enlace de Google Maps (opcional)</label><input class="fi" name="maps" type="url" maxlength="2048" value="${esc(b ? b.maps : '')}" placeholder="https://maps.app.goo.gl/…"><div class="ss">Si lo dejás vacío, Google Maps usa la dirección. <a id="suc_probar" target="_blank" rel="noopener">Probar ubicación <i class="fas fa-up-right-from-square"></i></a></div></div>
      <div class="flex aic" style="justify-content:space-between;border-top:1px solid #eee;padding-top:12px"><b>Fotos del local</b><span class="ss" id="suc_n"></span></div>
      <div id="suc_fotos" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:10px 0"></div>
      <label class="btn btn-s" id="suc_subir" style="display:flex;justify-content:center;gap:8px;min-height:56px;align-items:center;cursor:pointer;border-style:dashed"><i class="fas fa-camera"></i> Agregar fotos<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,image/heif" style="display:none"></label>
      <div class="ss mt2">Elegí de 1 a 6 fotos. La portada aparece primero.</div>
      <div id="suc_estado" role="status" class="mt3" style="font-weight:600"></div>
      <div class="flex gap2 mt3 fw"><button class="btn btn-p" type="submit" id="suc_ok"><i class="fas fa-check"></i> Guardar sucursal</button>
      ${b && !b.central ? '<button class="btn btn-d" type="button" id="suc_borrar"><i class="fas fa-trash"></i> Eliminar sucursal</button>' : ''}</div>
    </form></div>` });
  const f = $('suc_form');
  const probar = () => { const maps = f.maps.value.trim(), dir = f.direccion.value.trim(), ok = sucMapsValido(maps), a = $('suc_probar');
    f.maps.setCustomValidity(ok ? '' : 'Pegá un enlace de Google Maps o dejá el campo vacío.');
    a.hidden = !ok || (!maps && dir.length < 3); if (!a.hidden) a.href = sucRutaPanel({ id: b ? b.id : '', maps, direccion: dir }); };
  f.oninput = probar; probar(); sucFotosPintar();
  $('suc_volver').onclick = () => PAGINAS.sucursales();
  f.querySelector('input[type=file]').onchange = async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (files.length + SUCP.fotos.length > 6) return sucEstado('Podés agregar hasta 6 fotos por sucursal.', true);
    sucEstado('Preparando fotos…');
    try { for (const file of files) { const blob = await sucConvertir(file); SUCP.fotos.push({ blob, url: URL.createObjectURL(blob) }); sucFotosPintar(); } sucEstado(''); }
    catch (x) { sucEstado(x.message, true); }
  };
  f.onsubmit = async e => { e.preventDefault(); await sucGuardar(f); };
  if ($('suc_borrar')) $('suc_borrar').onclick = async () => {
    if (!await confirmar(`¿Eliminar «${esc(b.nombre)}» y sus fotos? Esta acción no se puede deshacer.`, { peligro: true, ok: 'Eliminar sucursal' })) return;
    try { const r = await rpc('sucursal_eliminar', { p_id: b.id, p_version: b.version }); await sucQuitarFotos(r.quitar); await PAGINAS.sucursales(); toast('Sucursal eliminada', 'g'); }
    catch (x) { sucEstado(x.message || 'No se pudo eliminar.', true); }
  };
}
function sucEstado(t, error = false) { const el = $('suc_estado'); if (el) { el.textContent = t; el.style.color = error ? '#a40e2c' : '#570b1a'; } }
function sucFotosPintar() {
  const c = $('suc_fotos'); if (!c) return;
  c.innerHTML = SUCP.fotos.map((p, i) => `<div style="position:relative;aspect-ratio:1.18;border-radius:12px;overflow:hidden;border:2px solid ${i ? '#e5dcd9' : 'var(--rojo,#aa1027)'}">
    <img src="${esc(p.url)}" alt="Foto ${i + 1}" style="width:100%;height:100%;object-fit:cover">
    <button type="button" class="btn btn-xs" data-suc-q="${i}" title="Quitar foto ${i + 1}" style="position:absolute;right:4px;top:4px"><i class="fas fa-xmark"></i></button>
    ${i ? `<button type="button" class="btn btn-xs btn-y" data-suc-p="${i}" style="position:absolute;left:0;right:0;bottom:0;border-radius:0">Usar de portada</button>` : '<span class="badge br" style="position:absolute;left:6px;bottom:6px">Portada</span>'}</div>`).join('');
  $('suc_n').textContent = SUCP.fotos.length + ' de 6';
  $('suc_subir').hidden = SUCP.fotos.length >= 6;
  c.querySelectorAll('[data-suc-q]').forEach(x => x.onclick = () => { const i = Number(x.dataset.sucQ), p = SUCP.fotos[i]; if (p.blob) URL.revokeObjectURL(p.url); SUCP.fotos.splice(i, 1); sucFotosPintar(); });
  c.querySelectorAll('[data-suc-p]').forEach(x => x.onclick = () => { SUCP.fotos.unshift(SUCP.fotos.splice(Number(x.dataset.sucP), 1)[0]); sucFotosPintar(); });
}
async function sucQuitarFotos(lista) {
  const l = (lista || []).filter(k => /^s\/[0-9a-f-]{36}\.jpg$/.test(k));
  if (l.length) { try { await sb.storage.from(SUC_BUCKET).remove(l); } catch (e) { } }
}
async function sucGuardar(f) {
  if (SUCP.ocupado) return;
  const nombre = f.nombre.value.trim(), direccion = f.direccion.value.trim(), maps = f.maps.value.trim(), b = SUCP.editando;
  if (!nombre) return sucEstado('Completá el nombre de la sucursal.', true), f.nombre.focus();
  if (direccion.length < 3) return sucEstado('Completá la dirección completa.', true), f.direccion.focus();
  if (!sucMapsValido(maps)) return sucEstado('Pegá un enlace de Google Maps o dejá el campo vacío.', true), f.maps.focus();
  if (!SUCP.fotos.length) return sucEstado('Agregá al menos una foto del local.', true);
  SUCP.ocupado = true; $('suc_ok').disabled = true;
  const nuevas = [];
  try {
    const claves = [];
    let n = 0; const total = SUCP.fotos.filter(p => p.blob).length;
    for (const p of SUCP.fotos) {
      if (!p.blob) { claves.push(p.key); continue; }
      sucEstado(`Subiendo foto ${++n} de ${total}…`);
      const k = 's/' + crypto.randomUUID() + '.jpg';
      const { error } = await sb.storage.from(SUC_BUCKET).upload(k, p.blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' });
      if (error) throw new Error('No se pudieron subir las fotos. Volvé a intentar.');
      nuevas.push(k); claves.push(k);
    }
    sucEstado('Guardando sucursal…');
    const r = await rpc('sucursal_guardar', { p: { id: b ? b.id : null, version: b ? b.version : 0, nombre, direccion, maps, fotos: claves } }, { silencio: true });
    await sucQuitarFotos(r.quitar);
    const d = await rpc('sucursales_listar'); SUCP.items = d.items || []; sucListar(d.puede_editar, 'Sucursal guardada.');
  } catch (x) {
    await sucQuitarFotos(nuevas);
    sucEstado((x && x.message) || 'No se pudo confirmar el cambio. Revisá tu conexión y volvé a intentarlo.', true);
  } finally { SUCP.ocupado = false; const ok = $('suc_ok'); if (ok) ok.disabled = false; }
}
