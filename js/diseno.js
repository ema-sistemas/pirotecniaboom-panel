/* Pirotecnia Boom · Diseño de Página.
   Edita SOLO la presentación de la tienda (textos, banners, colores, avisos, preguntas, etc.).
   No toca precios, productos, mínimos, descuentos, sucursales ni el WhatsApp de pedidos: esos datos se muestran
   como referencia y se cambian en su pantalla de siempre. Todo se guarda como borrador en el servidor;
   la tienda cambia recién al tocar «Publicar». */
const DIS_TIENDA = 'https://pirotecniaboom.com.ar/';
const DIS_BUCKET = 'diseno';
const DISP = { estado: null, doc: null, base: null, rev: 0, sec: 'banners', sucio: false, guardando: false, vista: 'pc', frame: null, listo: false, datos: {} };
const ICONOS_TIENDA = ['store', 'book-open', 'truck', 'star', 'map-pin', 'message-circle', 'sparkles', 'flame', 'tag', 'circle-help', 'shield-check', 'wallet', 'camera', 'award', 'calendar-days', 'clock', 'heart', 'info', 'layout-grid', 'package', 'shopping-bag', 'badge-percent', 'hand-heart', 'gallery-horizontal-end', 'circle-play'];
const DESTINOS = [['how', 'Cómo comprar'], ['pay', 'Envíos y pagos'], ['about', 'Nosotros'], ['go', 'Ir a una parte de la página'], ['branches', 'Sucursales'], ['contact', 'Contacto'], ['faq', 'Preguntas frecuentes'], ['privacy', 'Privacidad'], ['cat', 'Una categoría'], ['link', 'Enlace externo (https)']];
const PARTES = [['opiniones', 'Opiniones'], ['ubicacion', 'Dónde estamos'], ['catalog', 'Catálogo']];
const disFotoUrl = k => !k ? '' : k === 'local' ? DIS_TIENDA + 'img/local.webp' : k === 'logo' ? DIS_TIENDA + 'img/logo.png' : k === 'auto' ? '' : sb.storage.from(DIS_BUCKET).getPublicUrl(k).data.publicUrl;

/* ---------- Definición de las 24 secciones ---------- */
const F = (k, l, t = 'text', o = {}) => ({ k, l, t, ...o });
const SECCIONES = [
  { id: 'banners', n: 1, t: 'Banners', i: 'images', d: 'Imágenes del inicio, en orden. Cada banner tiene sus segundos.', lista: 'banners', campos: null },
  { id: 'brand', n: 2, t: 'Logo y encabezado', i: 'star', d: 'Eslogan, franja superior y buscador.', grupo: 'brand', campos: [
    F('slogan', 'Eslogan', 'text', { max: 30 }), F('city', 'Texto de ubicación (franja superior)', 'text', { max: 40 }), F('faq', 'Texto del acceso a preguntas', 'text', { max: 40 }),
    F('search', 'Texto del buscador (vacío = automático)', 'text', { max: 60 }), F('top', 'Mostrar la franja superior', 'bool'), F('scale', 'Tamaño del logo (%)', 'num', { min: 70, max: 140, step: 5 })] },
  { id: 'menu', n: 3, t: 'Menú y accesos', i: 'bars', d: 'Los accesos del inicio (PC y celular), en orden.', lista: 'menu' },
  { id: 'notices', n: 4, t: 'Avisos', i: 'bullhorn', d: 'Mensajes con fecha de inicio y de fin, por modalidad.', lista: 'notices' },
  { id: 'colors', n: 5, t: 'Colores', i: 'palette', d: 'Colores principales de la tienda.', grupo: 'colors', campos: [
    F('red', 'Rojo principal', 'color'), F('burg', 'Bordó (encabezados y pie)', 'color'), F('gold', 'Amarillo (botones dorados)', 'color'), F('ink', 'Texto', 'color'), F('paper', 'Fondo de la página', 'color')] },
  { id: 'look', n: 6, t: 'Fondo y letra', i: 'font', d: 'Tipografía, tamaño y fondo de fuegos.', grupo: 'look', campos: [
    F('font', 'Tipografía', 'sel', { op: [['Inter', 'Inter (actual)'], ['sistema', 'Del sistema'], ['Arial', 'Arial'], ['Georgia', 'Georgia']] }), F('size', 'Tamaño base de letra (px)', 'num', { min: 14, max: 19, step: 1 }),
    F('round', 'Redondeo de tarjetas (0 = actual)', 'num', { min: 0, max: 28, step: 1 }), F('water', 'Marca de agua del logo', 'bool'), F('sparks', 'Fondo de fuegos artificiales', 'bool'), F('light', 'Intensidad del fondo (%)', 'num', { min: 20, max: 100, step: 5 })] },
  { id: 'catalog', n: 7, t: 'Catálogo', i: 'table-cells', d: 'Columnas, títulos, orden y textos de las listas.', grupo: 'catalog', campos: [
    F('wide', 'Columnas en PC', 'sel', { op: [[3, '3'], [4, '4'], [5, '5'], [6, '6 (actual)']] }), F('small', 'Columnas en celular', 'sel', { op: [[1, '1'], [2, '2 (actual)']] }),
    F('title', 'Título del catálogo', 'text', { max: 40 }), F('order', 'Orden inicial', 'sel', { op: [['normal', 'Destacados'], ['cat', 'Por categoría'], ['asc', 'Menor precio'], ['desc', 'Mayor precio'], ['name', 'Nombre A–Z']] }),
    F('sort', 'Mostrar el selector de orden', 'bool'), F('count', 'Mostrar la cantidad de productos', 'bool'), F('may', 'Subtítulo de Mayorista', 'text', { max: 30 }), F('min', 'Subtítulo de Minorista', 'text', { max: 30 }),
    F('terms', 'Texto «Ver condiciones»', 'text', { max: 30 }), F('reset', 'Texto «Ver todo el catálogo»', 'text', { max: 40 })] },
  { id: 'cats', n: 8, t: 'Categorías', i: 'tags', d: 'Orden, nombre visible y visibilidad en la tienda. Los productos no cambian.', lista: 'cats' },
  { id: 'product', n: 9, t: 'Producto', i: 'box', d: 'Textos de la tarjeta y del detalle.', grupo: 'product', campos: [
    F('detail', 'Botón de detalle', 'text', { max: 40 }), F('video', 'Botón de video', 'text', { max: 30 }), F('sku', 'Etiqueta del código', 'text', { max: 20 }), F('share', 'Botón de compartir', 'text', { max: 30 }),
    F('add', 'Botón agregar (tarjeta)', 'text', { max: 20 }), F('cart', 'Botón agregar (detalle)', 'text', { max: 30 }), F('category', 'Mostrar la categoría en la tarjeta', 'bool')] },
  { id: 'order', n: 10, t: 'Pedido', i: 'cart-shopping', d: 'Textos del carrito y del formulario. El registro del pedido no cambia.', grupo: 'order', solo: 'pedido', campos: [
    F('label', 'Nombre del carrito', 'text', { max: 20 }), F('float', 'Botón flotante de WhatsApp', 'bool'), F('whats', 'Texto del botón de WhatsApp', 'text', { max: 20 }),
    F('note', 'Aclaración debajo del total', 'area', { max: 300 }), F('data', 'Texto del formulario de datos', 'area', { max: 300 }), F('reward', 'Frase del aviso de descuento', 'text', { max: 40 })] },
  { id: 'branches', n: 11, t: 'Sucursales', i: 'store', d: 'Se cargan en su pantalla de siempre (fotos, direcciones y mapa).', enlace: 'sucursales' },
  { id: 'contact', n: 12, t: 'Contacto y mapa', i: 'location-dot', d: 'Textos de «Dónde estamos» y mensaje de WhatsApp.', grupo: 'contact', solo: 'contacto', campos: [
    F('title', 'Título de la sección', 'text', { max: 40 }), F('message', 'Mensaje inicial de WhatsApp', 'area', { max: 300 }), F('text', 'Texto si no hay horarios', 'text', { max: 80 }),
    F('map', 'Mostrar el mapa', 'bool'), F('branch', 'Botón de sucursales', 'text', { max: 30 }), F('route', 'Botón «Cómo llegar»', 'text', { max: 30 }),
    F('cover', 'Mostrar la tarjeta «Conocé Boom»', 'bool'), F('about', 'Título de la tarjeta', 'text', { max: 40 }), F('aboutSub', 'Subtítulo de la tarjeta', 'text', { max: 60 })] },
  { id: 'reviews', n: 13, t: 'Opiniones', i: 'comments', d: 'Textos y visibilidad. El puntaje de Google no se edita.', grupo: 'reviews', campos: [
    F('title', 'Título', 'text', { max: 40 }), F('google', 'Mostrar la tarjeta de Google', 'bool'), F('view', 'Botón ver opiniones', 'text', { max: 30 }), F('post', 'Botón dejar reseña en Google', 'text', { max: 40 }),
    F('local', 'Mostrar las opiniones de la página', 'bool'), F('write', 'Mostrar el formulario', 'bool'), F('form', 'Título del formulario', 'text', { max: 60 }),
    F('name', 'Texto del nombre', 'text', { max: 40 }), F('message', 'Texto del comentario', 'text', { max: 60 }), F('send', 'Botón enviar', 'text', { max: 30 })] },
  { id: 'how', n: 14, t: 'Cómo comprar', i: 'book-open', d: 'Título, introducción y pasos. {pasos} = cantidad de pasos.', grupo: 'how', lista: 'pasos', campos: [F('title', 'Título', 'text', { max: 80 }), F('intro', 'Introducción', 'area', { max: 300 })] },
  { id: 'pay', n: 15, t: 'Envíos y pagos', i: 'truck', d: 'Medios de pago (uno por renglón), envíos y retiro.', grupo: 'pay', campos: [
    F('title', 'Título', 'text', { max: 60 }), F('intro', 'Introducción', 'area', { max: 300 }), F('methods', 'Medios de pago (uno por renglón)', 'area', { max: 300 }), F('note', 'Aclaración de pagos', 'text', { max: 120 }),
    F('shipping', 'Título de envíos', 'text', { max: 40 }), F('coverage', 'Pregunta 1', 'text', { max: 80 }), F('coverageBody', 'Respuesta 1', 'area', { max: 300 }), F('cost', 'Pregunta 2', 'text', { max: 80 }), F('costBody', 'Respuesta 2', 'area', { max: 300 }),
    F('pickup', 'Título de retiro', 'text', { max: 60 }), F('pickupBody', 'Texto de retiro', 'area', { max: 300 })] },
  { id: 'privacy', n: 16, t: 'Privacidad', i: 'shield-halved', d: 'Bloques de la política de privacidad.', lista: 'privacy' },
  { id: 'seo', n: 17, t: 'Título de la pestaña', i: 'magnifying-glass', d: 'Título del navegador y descripción para buscadores.', grupo: 'seo', campos: [F('title', 'Título de la pestaña', 'text', { max: 70 }), F('description', 'Descripción', 'area', { max: 160 })] },
  { id: 'about', n: 18, t: 'Nosotros', i: 'building', d: 'Textos de la página Nosotros.', grupo: 'about', campos: [
    F('kicker', 'Antetítulo', 'text', { max: 40 }), F('title', 'Título', 'text', { max: 80 }), F('subtitle', 'Subtítulo', 'text', { max: 80 }), F('body', 'Texto (*palabra* resalta)', 'area', { max: 1000 })] },
  { id: 'gallery', n: 19, t: 'Fotos de Nosotros', i: 'camera', d: 'La primera foto también se usa en la tarjeta «Conocé Boom».', lista: 'gallery' },
  { id: 'hours', n: 20, t: 'Horarios', i: 'clock', d: 'Si se activan, reemplazan «Consultá los horarios por WhatsApp».', grupo: 'hours', lista: 'hours', campos: [F('active', 'Mostrar estos horarios', 'bool'), F('note', 'Nota (por ejemplo, feriados)', 'text', { max: 80 })] },
  { id: 'social', n: 21, t: 'Redes', i: 'share-nodes', d: 'Redes extra. El Instagram principal está en Datos de la empresa.', lista: 'social' },
  { id: 'faq', n: 22, t: 'Preguntas frecuentes', i: 'circle-question', d: '{minimos}, {descuentos} y {plazo} se completan solos con los datos del sistema.', lista: 'faq' },
  { id: 'safety', n: 23, t: 'Seguridad', i: 'triangle-exclamation', d: 'Información preventiva (enlace en el pie).', grupo: 'safety', campos: [F('active', 'Mostrar', 'bool'), F('title', 'Título', 'text', { max: 60 }), F('body', 'Texto', 'area', { max: 1000 })] },
  { id: 'footer', n: 24, t: 'Pie de página', i: 'grip-lines', d: 'Textos y enlaces del pie.', grupo: 'footer', lista: 'links', campos: [
    F('name', 'Nombre', 'text', { max: 40 }), F('tag', 'Frase', 'text', { max: 60 }), F('slogan', 'Eslogan del pie', 'text', { max: 30 }), F('help', 'Botón de ayuda', 'text', { max: 40 }), F('note', 'Aviso legal', 'area', { max: 200 })] }];

/* Campos de cada lista */
const LISTAS = {
  menu: { ruta: ['menu'], nuevo: () => ({ dest: 'how', label: 'Nuevo acceso', icon: 'sparkles', target: '', url: '', active: true }), titulo: x => x.label || 'Acceso',
    campos: [F('label', 'Texto', 'text', { max: 30 }), F('icon', 'Ícono', 'icono'), F('dest', 'Lleva a', 'sel', { op: DESTINOS }), F('target', 'Parte de la página', 'sel', { op: PARTES, si: x => x.dest === 'go' }),
      F('target', 'Categoría', 'cat', { si: x => x.dest === 'cat' }), F('url', 'Enlace (https)', 'url', { si: x => x.dest === 'link' }), F('active', 'Visible', 'bool')] },
  notices: { ruta: ['notices'], nuevo: () => ({ title: 'Aviso', body: '', active: false, position: 'inicio', mode: 'todas', from: '', to: '' }), titulo: x => x.title || 'Aviso',
    campos: [F('title', 'Título', 'text', { max: 80 }), F('body', 'Texto', 'area', { max: 600 }), F('position', 'Dónde', 'sel', { op: [['inicio', 'Arriba del catálogo'], ['franja', 'Franja superior']] }),
      F('mode', 'Para', 'sel', { op: [['todas', 'Todas las listas'], ['MAYORISTA', 'Solo Mayorista'], ['MINORISTA', 'Solo Minorista']] }), F('from', 'Desde (fecha)', 'date'), F('to', 'Hasta (fecha)', 'date'), F('active', 'Activo', 'bool')] },
  pasos: { ruta: ['how', 'items'], nuevo: () => ({ label: 'Nuevo paso', body: '' }), titulo: x => x.label || 'Paso', campos: [F('label', 'Título del paso', 'text', { max: 120 }), F('body', 'Texto', 'area', { max: 900 })] },
  privacy: { ruta: ['privacy'], nuevo: () => ({ label: 'Nuevo bloque', body: '' }), titulo: x => x.label || 'Bloque', campos: [F('label', 'Título', 'text', { max: 120 }), F('body', 'Texto', 'area', { max: 900 })] },
  gallery: { ruta: ['gallery'], nuevo: () => ({ photo: '', caption: '' }), titulo: x => x.caption || 'Foto', campos: [F('photo', 'Foto', 'img'), F('caption', 'Descripción', 'text', { max: 160 })] },
  hours: { ruta: ['hours', 'rows'], nuevo: () => ({ days: 'Día', hours: '' }), titulo: x => x.days || 'Horario', campos: [F('days', 'Días', 'text', { max: 60 }), F('hours', 'Horario', 'text', { max: 80 })] },
  social: { ruta: ['social'], nuevo: () => ({ label: 'Facebook', url: 'https://' }), titulo: x => x.label || 'Red', campos: [F('label', 'Nombre', 'text', { max: 40 }), F('url', 'Enlace (https)', 'url')] },
  faq: { ruta: ['faq'], nuevo: () => ({ q: 'Nueva pregunta', a: 'Respuesta', active: true }), titulo: x => x.q || 'Pregunta', campos: [F('q', 'Pregunta', 'text', { max: 160 }), F('a', 'Respuesta', 'area', { max: 900 }), F('active', 'Visible', 'bool')] },
  links: { ruta: ['footer', 'links'], nuevo: () => ({ label: 'Enlace', dest: 'link', url: 'https://' }), titulo: x => x.label || 'Enlace',
    campos: [F('label', 'Texto', 'text', { max: 40 }), F('dest', 'Lleva a', 'sel', { op: [['branches', 'Sucursales'], ['about', 'Nosotros'], ['pay', 'Envíos y pagos'], ['faq', 'Preguntas frecuentes'], ['contact', 'Contacto'], ['privacy', 'Privacidad'], ['how', 'Cómo comprar'], ['link', 'Enlace externo']] }), F('url', 'Enlace (https)', 'url', { si: x => x.dest === 'link' })] },
  banners: { ruta: ['banners'], nuevo: () => ({ uid: 'b' + Date.now().toString(36), kind: 'normal', label: 'Nuevo banner', icon: 'sparkles', title: 'Título del *banner*', description: '', cta: 'Ver más', act: 'how', target: '', url: '', photo: '', mobile: '', alt: '', fit: false, align: 'center', art: false, active: false, seconds: 5 }),
    titulo: x => (x.kind === 'logo' ? 'Logo animado' : x.label || 'Banner') + (x.active === false ? ' · oculto' : '') + ' · ' + (x.seconds || 7) + ' s',
    campos: [F('active', 'Visible', 'bool'), F('seconds', 'Segundos en pantalla', 'num', { min: 2, max: 120, step: 1 }),
      F('slogan', 'Eslogan del cartel', 'text', { max: 30, si: x => x.kind === 'logo' }), F('alt', 'Descripción para lectores de pantalla', 'text', { max: 160, si: x => x.kind === 'logo' }),
      F('label', 'Antetítulo', 'text', { max: 60, si: x => x.kind !== 'logo' }), F('icon', 'Ícono', 'icono', { si: x => x.kind !== 'logo' }),
      F('title', 'Título (*palabra* resalta, Enter = otra línea)', 'area', { max: 160, si: x => x.kind !== 'logo' }), F('description', 'Texto', 'area', { max: 300, si: x => x.kind !== 'logo' }),
      F('cta', 'Texto del botón (vacío = sin botón)', 'text', { max: 40, si: x => x.kind !== 'logo' }), F('act', 'El botón lleva a', 'sel', { op: [['none', 'Sin botón'], ...DESTINOS], si: x => x.kind !== 'logo' }),
      F('target', 'Parte de la página', 'sel', { op: PARTES, si: x => x.kind !== 'logo' && x.act === 'go' }), F('target', 'Categoría', 'cat', { si: x => x.kind !== 'logo' && x.act === 'cat' }),
      F('url', 'Enlace (https)', 'url', { si: x => x.kind !== 'logo' && x.act === 'link' }),
      F('photo', 'Imagen', 'imgauto', { si: x => x.kind !== 'logo' }), F('mobile', 'Imagen para celular (opcional)', 'img', { si: x => x.kind !== 'logo' && x.photo && x.photo !== 'auto' }),
      F('fit', 'Mostrar la imagen completa (sin recortar)', 'bool', { si: x => x.kind !== 'logo' && x.photo }), F('align', 'Encuadre', 'sel', { op: [['center', 'Centro'], ['top', 'Arriba'], ['bottom', 'Abajo'], ['left', 'Izquierda'], ['right', 'Derecha']], si: x => x.kind !== 'logo' && x.photo }),
      F('art', 'Imagen sola (sin textos)', 'bool', { si: x => x.kind !== 'logo' && x.photo && x.photo !== 'auto' })] }
};
const CARRUSEL = [F('active', 'Mostrar el carrusel', 'bool'), F('auto', 'Pasar solo', 'bool'), F('pin', 'Fijar el logo al inicio (no pasa)', 'bool'),
  F('effect', 'Transición', 'sel', { op: [['none', 'Directa (actual)'], ['fade', 'Fundido'], ['slide', 'Desplazamiento']] }), F('arrows', 'Flechas', 'bool'), F('dots', 'Puntos', 'bool'), F('progress', 'Barra de progreso', 'bool')];

/* ---------- Utilidades del documento ---------- */
const dget = (o, r) => r.reduce((a, k) => a == null ? a : a[k], o);
function dset(o, r, v) { let a = o; for (let i = 0; i < r.length - 1; i++) { if (a[r[i]] == null || typeof a[r[i]] !== 'object') a[r[i]] = {}; a = a[r[i]]; } a[r[r.length - 1]] = v; }
const clon = o => JSON.parse(JSON.stringify(o));
function disMarcar() { DISP.sucio = true; disBarra(); disPrevia(); }
const disPreviaLuego = debounce(() => disEnviarPrevia(), 250);
function disPrevia() { disPreviaLuego(); }

/* ---------- Carga ---------- */
PAGINAS.diseno = async () => {
  if (!ES_DUENO) { pagina({ titulo: 'Diseño de Página', icono: 'paintbrush', cuerpo: '<div class="panel pb">Solo el dueño puede cambiar el diseño de la página.</div>' }); return; }
  const [e, t] = await Promise.all([rpc('diseno_estado'), rpc('datos_tienda', {}, { silencio: true }).catch(() => ({}))]);
  DISP.estado = e; DISP.datos = t || {};
  const b = e.borrador || e.publicado;
  if (!b) { pagina({ titulo: 'Diseño de Página', icono: 'paintbrush', cuerpo: '<div class="panel pb">Todavía no hay una versión del diseño cargada. Avisale a EMA.</div>' }); return; }
  DISP.doc = clon(b.contenido); DISP.base = JSON.stringify(DISP.doc); DISP.rev = e.borrador ? e.borrador.rev : 0; DISP.sucio = false;
  disPintar();
};
window.addEventListener('beforeunload', e => { if (PAG.id === 'diseno' && DISP.sucio) { e.preventDefault(); e.returnValue = ''; } });

function disPintar() {
  const e = DISP.estado, pub = e.publicado;
  pagina({ titulo: 'Diseño de Página', icono: 'paintbrush',
    sub: pub ? 'Publicado el ' + fmtDT(pub.publicado_at) + (pub.autor ? ' por ' + esc(pub.autor) : '') : 'La tienda muestra el diseño original (todavía no se publicó ninguna versión)',
    botones: `<button class="btn btn-s" id="dis_hist"><i class="fas fa-clock-rotate-left"></i> Historial</button>
      <button class="btn btn-s" id="dis_desc"><i class="fas fa-rotate-left"></i> Descartar cambios</button>
      <button class="btn" id="dis_guardar"><i class="fas fa-floppy-disk"></i> Guardar borrador</button>
      <button class="btn btn-p" id="dis_pub"><i class="fas fa-upload"></i> Publicar</button>`,
    cuerpo: `<div id="dis_estado" class="panel pb mb3" role="status" style="font-weight:600"></div>
    <div class="dis-grid">
      <nav class="panel dis-secs" aria-label="Secciones">${SECCIONES.map(s => `<button type="button" data-sec="${s.id}"><span>${s.n}</span><i class="fas fa-${s.i}"></i> ${esc(s.t)}</button>`).join('')}</nav>
      <section class="panel pb dis-form" id="dis_form"></section>
      <section class="panel dis-prev"><div class="flex aic gap2" style="justify-content:space-between;padding:8px 10px;border-bottom:1px solid #eee"><b>Vista previa</b>
        <div class="flex gap2"><button class="btn btn-sm" data-vista="pc"><i class="fas fa-desktop"></i> PC</button><button class="btn btn-sm" data-vista="cel"><i class="fas fa-mobile-screen"></i> Celular</button></div></div>
        <div class="dis-marco" id="dis_marco"></div><p class="ss" style="padding:6px 10px">La vista previa no registra pedidos ni opiniones. Lo que ves acá todavía no está en la tienda.</p></section>
    </div>` });
  disEstilos();
  document.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { DISP.sec = b.dataset.sec; disSeccion(); });
  document.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => { DISP.vista = b.dataset.vista; disMarco(); });
  $('dis_guardar').onclick = () => disGuardar();
  $('dis_pub').onclick = () => disPublicar();
  $('dis_desc').onclick = () => disDescartar();
  $('dis_hist').onclick = () => disHistorial();
  disSeccion(); disMarco(); disBarra();
}
function disEstilos() {
  if ($('dis_css')) return;
  const st = document.createElement('style'); st.id = 'dis_css';
  st.textContent = `.dis-grid{display:grid;grid-template-columns:220px minmax(0,1fr) minmax(0,1.1fr);gap:12px;align-items:start}
  .dis-secs{display:flex;flex-direction:column;padding:6px;max-height:calc(100vh - 210px);overflow:auto;position:sticky;top:8px}
  .dis-secs button{display:flex;gap:8px;align-items:center;text-align:left;border:0;background:none;padding:8px;border-radius:8px;font:inherit;cursor:pointer;color:inherit}
  .dis-secs button span{width:20px;font-size:.75rem;color:#999;text-align:right}.dis-secs button[aria-current=true]{background:#fdeceb;color:#a90f25;font-weight:700}
  .dis-form .fg{margin-bottom:10px}.dis-item{border:1px solid #eee;border-radius:10px;margin-bottom:8px}.dis-item>summary{padding:10px;cursor:pointer;display:flex;gap:8px;align-items:center;list-style:none}
  .dis-item>summary::-webkit-details-marker{display:none}.dis-item[open]>summary{border-bottom:1px solid #eee}.dis-item .cuerpo{padding:10px}.dis-item .tools{margin-left:auto;display:flex;gap:4px}
  .dis-thumb{width:120px;height:70px;object-fit:cover;border-radius:8px;border:1px solid #ddd;background:#f6f6f6;display:block;margin:6px 0}
  .dis-prev{position:sticky;top:8px}.dis-marco{position:relative;height:calc(100vh - 270px);min-height:420px;background:#f3f1f0;overflow:hidden}
  .dis-marco iframe{position:absolute;top:4px;left:50%;border:0;background:#fff;transform-origin:top center;box-shadow:0 2px 12px #0002}.dis-ro{background:#f7f7f7;border:1px dashed #ccc;border-radius:10px;padding:10px;margin-bottom:12px}
  @media(max-width:1200px){.dis-grid{grid-template-columns:200px 1fr}.dis-prev{grid-column:1/-1;position:static}}
  @media(max-width:760px){.dis-grid{grid-template-columns:1fr}.dis-secs{flex-direction:row;overflow:auto;position:static;max-height:none}.dis-secs button{white-space:nowrap}}`;
  document.head.append(st);
}
function disBarra() {
  const el = $('dis_estado'); if (!el) return;
  const e = DISP.estado, b = e.borrador;
  el.style.background = DISP.sucio ? '#fff6e0' : '#e4f9ee'; el.style.color = DISP.sucio ? '#7a5200' : '#006246';
  el.innerHTML = DISP.sucio ? '<i class="fas fa-pen"></i> Hay cambios sin guardar. Guardá el borrador o publicá.'
    : '<i class="fas fa-circle-check"></i> Borrador guardado' + (b ? ' (' + fmtDT(b.actualizado) + (b.autor ? ', ' + esc(b.autor) : '') + ')' : '') + '. ' + (e.publicado ? 'La tienda muestra la última versión publicada.' : 'La tienda todavía muestra el diseño original.');
}

/* ---------- Formularios ---------- */
function campoHtml(f, v, idp) {
  const id = idp + f.k, req = '';
  switch (f.t) {
    case 'bool': return `<label class="flex aic gap2 fg" style="cursor:pointer"><input type="checkbox" data-k="${f.k}" id="${id}" ${v ? 'checked' : ''}> ${esc(f.l)}</label>`;
    case 'area': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><textarea class="ft" id="${id}" data-k="${f.k}" rows="3" maxlength="${f.max || 900}">${esc(v ?? '')}</textarea></div>`;
    case 'num': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><input class="fi" type="number" id="${id}" data-k="${f.k}" data-num="1" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${esc(v ?? '')}" style="max-width:140px"></div>`;
    case 'color': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><div class="flex aic gap2"><input type="color" id="${id}" data-k="${f.k}" value="${esc(v || '#000000')}"><code>${esc(v || '')}</code></div></div>`;
    case 'date': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><input class="fi" type="date" id="${id}" data-k="${f.k}" value="${esc(v || '')}" style="max-width:180px"></div>`;
    case 'url': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><input class="fi" type="url" id="${id}" data-k="${f.k}" maxlength="600" value="${esc(v || '')}" placeholder="https://"></div>`;
    case 'sel': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><select class="fs" id="${id}" data-k="${f.k}" ${typeof (f.op[0] || [])[0] === 'number' ? 'data-num="1"' : ''}>${f.op.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>`;
    case 'icono': return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><select class="fs" id="${id}" data-k="${f.k}">${ICONOS_TIENDA.map(a => `<option value="${a}" ${a === v ? 'selected' : ''}>${a}</option>`).join('')}</select></div>`;
    case 'cat': { const cs = DISP.estado.categorias.filter(c => c.activa); return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><select class="fs" id="${id}" data-k="${f.k}" data-cat="1">${cs.map(c => `<option value="${esc(c.nombre)}" data-id="${c.id}" ${c.nombre === v ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></div>`; }
    case 'img': case 'imgauto': {
      const url = disFotoUrl(v);
      return `<div class="fg"><label class="fl">${esc(f.l)}</label>${url ? `<img class="dis-thumb" src="${esc(url)}" alt="">` : v === 'auto' ? '<div class="ss">Foto automática: el producto destacado de la categoría.</div>' : '<div class="ss">Sin imagen</div>'}
        <div class="flex gap2 fw"><label class="btn btn-sm btn-s" style="cursor:pointer"><i class="fas fa-upload"></i> Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp" data-img="${f.k}" style="display:none"></label>
        ${f.t === 'imgauto' ? `<button type="button" class="btn btn-sm btn-s" data-fija="${f.k}" data-v="auto">Foto automática</button><button type="button" class="btn btn-sm btn-s" data-fija="${f.k}" data-v="local">Foto del local</button>` : ''}
        ${v ? `<button type="button" class="btn btn-sm btn-s" data-fija="${f.k}" data-v="">Quitar</button>` : ''}</div></div>`;
    }
    default: return `<div class="fg"><label class="fl" for="${id}">${esc(f.l)}</label><input class="fi" id="${id}" data-k="${f.k}" maxlength="${f.max || 200}" value="${esc(v ?? '')}"></div>`;
  }
}
function ligar(cont, obj, alCambiar) {
  cont.querySelectorAll('[data-k]').forEach(el => {
    const ev = el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'color' || el.type === 'date' ? 'change' : 'input';
    el.addEventListener(ev, () => {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.dataset.num && v !== '') v = Number(v);
      if (el.type === 'color') el.nextElementSibling.textContent = v;
      obj[el.dataset.k] = v;
      if (el.dataset.cat) obj.category_id = Number(el.selectedOptions[0].dataset.id), obj.cats_ids = [Number(el.selectedOptions[0].dataset.id)], obj.cats = v;
      alCambiar(el.tagName === 'SELECT' || el.type === 'checkbox');
    });
  });
  cont.querySelectorAll('[data-img]').forEach(el => el.onchange = async () => { const f = el.files[0]; el.value = ''; if (!f) return; try { const r = await disSubir(f); obj[el.dataset.img] = r; alCambiar(true); } catch (x) { toast(x.message, 'r', 6000); } });
  cont.querySelectorAll('[data-fija]').forEach(el => el.onclick = () => { obj[el.dataset.fija] = el.dataset.v; if (el.dataset.fija === 'photo' && !el.dataset.v) obj.mobile = ''; alCambiar(true); });
}
function disSeccion() {
  const s = SECCIONES.find(x => x.id === DISP.sec) || SECCIONES[0], box = $('dis_form');
  document.querySelectorAll('[data-sec]').forEach(b => b.setAttribute('aria-current', String(b.dataset.sec === s.id)));
  let h = `<h3 style="margin:0 0 4px">${s.n}. ${esc(s.t)}</h3><p class="ss mb3">${esc(s.d)}</p>` + disSoloLectura(s.solo);
  if (s.enlace) { box.innerHTML = h + `<button class="btn btn-p" id="dis_ir"><i class="fas fa-arrow-right"></i> Ir a ${esc(s.t)}</button><p class="ss mt3">Las sucursales ya tienen su editor con fotos y mapa. Lo que se guarde ahí aparece en la tienda enseguida.</p>`; $('dis_ir').onclick = () => disSalir(s.enlace); return; }
  if (s.id === 'banners') h += '<h4>Carrusel</h4><div id="dis_car"></div><h4 class="mt3">Banners</h4>';
  if (s.grupo && s.campos) h += '<div id="dis_campos"></div>';
  if (s.id === 'cats') h += '<div id="dis_cats"></div>';
  if (s.lista && s.id !== 'cats') h += `<div id="dis_lista"></div><button type="button" class="btn btn-s mt2" id="dis_mas"><i class="fas fa-plus"></i> Agregar</button>`;
  box.innerHTML = h;
  if (s.id === 'banners') { const c = DISP.doc.carousel || (DISP.doc.carousel = {}); $('dis_car').innerHTML = CARRUSEL.map(f => campoHtml(f, c[f.k], 'car_')).join(''); ligar($('dis_car'), c, () => disMarcar()); }
  if (s.grupo && s.campos) { const o = DISP.doc[s.grupo] || (DISP.doc[s.grupo] = {}); $('dis_campos').innerHTML = s.campos.map(f => campoHtml(f, o[f.k], s.grupo + '_')).join(''); ligar($('dis_campos'), o, () => disMarcar()); }
  if (s.id === 'cats') disCategorias();
  if (s.lista && s.id !== 'cats') { disLista(s.lista); $('dis_mas').onclick = () => { const L = LISTAS[s.lista], arr = disArr(L); arr.push(L.nuevo()); disMarcar(); disLista(s.lista, arr.length - 1); }; }
}
function disSoloLectura(cual) {
  const t = DISP.datos || {};
  if (cual === 'pedido') return `<div class="dis-ro"><b>Datos del sistema (no se cambian desde acá)</b><div class="ss">Mínimo mayorista: ${fmt(t.minimo_mayorista)} · Mínimo minorista: ${fmt(t.minimo_minorista)} · Reserva de precio: ${esc(t.plazo_pedido_horas || '')} horas. Los descuentos y el registro del pedido salen del sistema.</div><button class="btn btn-sm btn-s mt2" data-ir="empresa">Datos de la empresa</button></div>`;
  if (cual === 'contacto') return `<div class="dis-ro"><b>Datos del sistema (no se cambian desde acá)</b><div class="ss">WhatsApp de pedidos: ${esc(t.whatsapp || '')} · Dirección: ${esc(t.direccion || '')} · Instagram: ${esc(t.instagram || 'sin cargar')}</div><button class="btn btn-sm btn-s mt2" data-ir="empresa">Datos de la empresa</button></div>`;
  return '';
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b && PAG.id === 'diseno') { e.preventDefault(); disSalir(b.dataset.ir); } });
async function disSalir(p) { if (DISP.sucio && !(await confirmar('Hay cambios sin guardar en el diseño. ¿Salir igual? Se pierden.', { ok: 'Salir sin guardar', peligro: true }))) return; DISP.sucio = false; ir(p); }
const disArr = L => { let a = dget(DISP.doc, L.ruta); if (!Array.isArray(a)) { a = []; dset(DISP.doc, L.ruta, a); } return a; };
function disLista(cual, abrir = -1) {
  const L = LISTAS[cual], arr = disArr(L), box = $('dis_lista');
  box.innerHTML = arr.map((x, i) => `<details class="dis-item" data-i="${i}" ${i === abrir ? 'open' : ''}><summary><b>${esc(L.titulo(x))}</b><span class="tools">
    <button type="button" class="btn btn-sm btn-s" data-mov="-1" title="Subir" ${i ? '' : 'disabled'}><i class="fas fa-arrow-up"></i></button><button type="button" class="btn btn-sm btn-s" data-mov="1" title="Bajar" ${i < arr.length - 1 ? '' : 'disabled'}><i class="fas fa-arrow-down"></i></button>
    ${x.kind === 'logo' ? '' : '<button type="button" class="btn btn-sm btn-d" data-del="1" title="Quitar"><i class="fas fa-trash"></i></button>'}</span></summary><div class="cuerpo"></div></details>`).join('') || '<p class="ss">No hay elementos.</p>';
  box.querySelectorAll('.dis-item').forEach(d => {
    const i = Number(d.dataset.i), x = arr[i], cuerpo = d.querySelector('.cuerpo');
    const pintar = () => { cuerpo.innerHTML = L.campos.filter(f => !f.si || f.si(x)).map(f => campoHtml(f, x[f.k], cual + i + '_')).join(''); ligar(cuerpo, x, re => { disMarcar(); d.querySelector('summary b').textContent = L.titulo(x); if (re) pintar(); }); };
    pintar();
    d.querySelector('[data-mov="-1"]').onclick = ev => { ev.preventDefault(); [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; disMarcar(); disLista(cual, i - 1); };
    d.querySelector('[data-mov="1"]').onclick = ev => { ev.preventDefault(); [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; disMarcar(); disLista(cual, i + 1); };
    const del = d.querySelector('[data-del]'); if (del) del.onclick = async ev => { ev.preventDefault(); if (await confirmar('¿Quitar «' + esc(L.titulo(x)) + '»? Se puede recuperar con «Descartar cambios» si todavía no guardaste.', { ok: 'Quitar', peligro: true })) { arr.splice(i, 1); disMarcar(); disLista(cual); } };
  });
}
function disCategorias() {
  const actuales = DISP.estado.categorias.filter(c => c.activa);
  let cfg = Array.isArray(DISP.doc.cats) ? DISP.doc.cats : (DISP.doc.cats = []);
  const ids = new Set(cfg.map(c => Number(c.id)));
  const lista = [...cfg.filter(c => actuales.some(a => a.id === Number(c.id))), ...actuales.filter(a => !ids.has(a.id)).map(a => ({ id: a.id, key: a.nombre, label: '', active: true }))];
  const box = $('dis_cats');
  box.innerHTML = '<p class="ss">El orden y los nombres afectan solo cómo se ven las categorías en la tienda. Ocultar una categoría no borra sus productos.</p>' + lista.map((c, i) => `<div class="flex aic gap2" style="padding:6px 0;border-bottom:1px solid #eee" data-i="${i}">
    <button type="button" class="btn btn-sm btn-s" data-mov="-1" ${i ? '' : 'disabled'}><i class="fas fa-arrow-up"></i></button><button type="button" class="btn btn-sm btn-s" data-mov="1" ${i < lista.length - 1 ? '' : 'disabled'}><i class="fas fa-arrow-down"></i></button>
    <span style="min-width:150px">${esc(actuales.find(a => a.id === Number(c.id))?.nombre || c.key)}</span><input class="fi" style="max-width:200px" maxlength="40" placeholder="Nombre visible (opcional)" value="${esc(c.label || '')}" data-lab="1">
    <label class="flex aic gap2"><input type="checkbox" ${c.active !== false ? 'checked' : ''} data-vis="1"> Visible</label></div>`).join('');
  const guardar = () => { DISP.doc.cats = lista.map(c => ({ id: Number(c.id), key: actuales.find(a => a.id === Number(c.id))?.nombre || c.key, label: c.label || '', active: c.active !== false })); disMarcar(); };
  box.querySelectorAll('[data-i]').forEach(r => { const i = Number(r.dataset.i);
    r.querySelector('[data-lab]').oninput = e => { lista[i].label = e.target.value; guardar(); };
    r.querySelector('[data-vis]').onchange = e => { lista[i].active = e.target.checked; guardar(); };
    r.querySelector('[data-mov="-1"]').onclick = () => { [lista[i - 1], lista[i]] = [lista[i], lista[i - 1]]; guardar(); disCategorias(); };
    r.querySelector('[data-mov="1"]').onclick = () => { [lista[i + 1], lista[i]] = [lista[i], lista[i + 1]]; guardar(); disCategorias(); }; });
}

/* ---------- Imágenes: se convierten a WebP (máx. 2400 px), se suben y el servidor las registra ---------- */
async function disSubir(file) {
  if (file.size > 25 * 1024 * 1024) throw new Error('Elegí una imagen de hasta 25 MB.');
  const url = URL.createObjectURL(file), img = new Image();
  let blob, w, h;
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)); w = Math.max(1, Math.round(img.naturalWidth * k)); h = Math.max(1, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    for (const q of [0.86, 0.78, 0.7]) { blob = await new Promise(r => c.toBlob(r, 'image/webp', q)); if (blob && blob.size <= 5242880) break; }
    if (!blob || blob.size > 5242880) throw new Error();
  } catch (e) { throw new Error('No pudimos procesar la imagen. Probá con JPG, PNG o WebP.'); }
  finally { URL.revokeObjectURL(url); }
  const ruta = 'd/' + crypto.randomUUID() + '.webp';
  cargando(true);
  try {
    const { error } = await sb.storage.from(DIS_BUCKET).upload(ruta, blob, { contentType: 'image/webp', upsert: false });
    if (error) throw new Error('No se pudo subir la imagen: ' + traducirError(error));
  } finally { cargando(false); }
  await rpc('diseno_imagen_registrar', { p_ruta: ruta, p_ancho: w, p_alto: h });
  toast('Imagen subida. Guardá el borrador para no perderla.', 'g');
  return ruta;
}

/* ---------- Vista previa aislada (la tienda en modo vista previa no registra pedidos ni opiniones) ---------- */
function disMarco() {
  const m = $('dis_marco'); if (!m) return;
  document.querySelectorAll('[data-vista]').forEach(b => b.classList.toggle('btn-p', b.dataset.vista === DISP.vista));
  const ancho = DISP.vista === 'cel' ? 390 : 1280, alto = DISP.vista === 'cel' ? 844 : 900;
  DISP.listo = false;
  m.innerHTML = `<iframe id="dis_if" title="Vista previa de la tienda" src="${DIS_TIENDA}?vista=diseno&t=${Date.now()}" style="width:${ancho}px;height:${alto}px"></iframe>`;
  const f = $('dis_if'); DISP.frame = f;
  const escalar = () => { const k = Math.max(0.1, Math.min(1, (m.clientWidth - 8) / ancho, (m.clientHeight - 8) / alto)); f.style.transform = 'translateX(-50%) scale(' + k + ')'; };
  escalar(); new ResizeObserver(escalar).observe(m);
}
window.addEventListener('message', e => { if (e.origin === new URL(DIS_TIENDA).origin && e.data && e.data.tipo === 'diseno-listo') { DISP.listo = true; disEnviarPrevia(); } });
function disEnviarPrevia() { const f = DISP.frame; if (!f || !f.contentWindow || !DISP.doc) return; try { f.contentWindow.postMessage({ tipo: 'diseno', contenido: DISP.doc }, new URL(DIS_TIENDA).origin); } catch (e) { } }

/* ---------- Guardar, publicar, descartar, historial ---------- */
function disControlar() {
  const d = DISP.doc, err = [];
  const https = u => { try { return new URL(u).protocol === 'https:'; } catch (e) { return false; } };
  (d.banners || []).forEach((b, i) => { if (b.kind !== 'logo' && b.active !== false) { if (!b.title) err.push('El banner ' + (i + 1) + ' no tiene título.'); if (b.act === 'link' && !https(b.url)) err.push('El banner «' + (b.label || i + 1) + '» necesita un enlace https.'); } if (!(b.seconds >= 2 && b.seconds <= 120)) err.push('Los segundos del banner ' + (i + 1) + ' van de 2 a 120.'); });
  (d.menu || []).forEach(m => { if (!m.label) err.push('Hay un acceso del menú sin texto.'); if (m.dest === 'link' && !https(m.url)) err.push('El acceso «' + m.label + '» necesita un enlace https.'); });
  (d.social || []).forEach(r => { if (!r.label || !https(r.url)) err.push('Revisá la red «' + (r.label || 'sin nombre') + '»: necesita nombre y enlace https.'); });
  ((d.footer || {}).links || []).forEach(l => { if (!l.label) err.push('Hay un enlace del pie sin texto.'); if (l.dest === 'link' && !https(l.url)) err.push('El enlace del pie «' + l.label + '» necesita https.'); });
  (d.faq || []).forEach((f, i) => { if (!String(f.q || '').trim() || !String(f.a || '').trim()) err.push('La pregunta ' + (i + 1) + ' está incompleta.'); });
  (d.notices || []).forEach(n => { if (n.from && n.to && n.from > n.to) err.push('El aviso «' + n.title + '» termina antes de empezar.'); });
  ((d.hours || {}).rows || []).forEach(h => { if (!String(h.days || '').trim()) err.push('Hay un horario sin días.'); });
  (d.gallery || []).forEach((g, i) => { if (!g.photo) err.push('La foto ' + (i + 1) + ' de Nosotros no tiene imagen.'); });
  if (!(d.banners || []).some(b => b.active !== false) && (d.carousel || {}).active !== false) err.push('No hay ningún banner visible: ocultá el carrusel o activá un banner.');
  return err;
}
async function disGuardar(silencio = false) {
  if (DISP.guardando) return false;
  const err = disControlar(); if (err.length) { toast(err.slice(0, 3).join(' '), 'r', 8000); return false; }
  DISP.guardando = true;
  try {
    const r = await rpc('diseno_guardar', { p: DISP.doc, p_rev: DISP.rev });
    DISP.rev = r.rev; DISP.sucio = false; DISP.base = JSON.stringify(DISP.doc);
    DISP.estado.borrador = { ...(DISP.estado.borrador || {}), rev: r.rev, actualizado: r.actualizado, autor: (M.usuario || {}).nombre };
    if (!silencio) toast('Borrador guardado. La tienda todavía no cambió.', 'g');
    disBarra(); return true;
  } catch (e) { return false; } finally { DISP.guardando = false; }
}
async function disPublicar() {
  if (DISP.sucio && !(await disGuardar(true))) return;
  const nota = await pedirTexto('Publicar el diseño', 'Nota de esta versión (opcional)', { obligatorio: false, ayuda: 'Al publicar, la tienda cambia para todos los clientes. La versión actual queda en el historial y se puede restaurar.' });
  if (nota === null) return;
  try {
    await rpc('diseno_publicar', { p_rev: DISP.rev, p_nota: nota || null });
    toast('Diseño publicado. La tienda ya muestra los cambios (recargá la tienda para verlos).', 'g', 7000);
    await PAGINAS.diseno();
  } catch (e) { }
}
async function disDescartar() {
  if (!DISP.sucio) { toast('No hay cambios sin guardar.', 'g'); return; }
  if (!(await confirmar('¿Descartar los cambios que no guardaste? El borrador guardado queda igual.', { ok: 'Descartar', peligro: true }))) return;
  DISP.doc = JSON.parse(DISP.base); DISP.sucio = false; disSeccion(); disBarra(); disEnviarPrevia();
}
function disHistorial() {
  const h = DISP.estado.historial || [];
  const o = showModal(modalHdr('Historial del diseño') + `<div class="mb2">
    <p class="ss">Restaurar una versión la copia al borrador: la tienda no cambia hasta que publiques.</p>
    <div class="tw"><table><thead><tr><th>Fecha</th><th>Estado</th><th>Por</th><th>Nota</th><th></th></tr></thead><tbody>
    ${h.map(v => `<tr><td>${fmtDT(v.publicado_at || v.creado)}</td><td>${v.estado === 'publicado' ? '<span class="badge bg">publicada</span>' : 'anterior'}</td><td>${esc(v.autor || '')}</td><td>${esc(v.nota || '')}</td>
      <td><button class="btn btn-sm btn-s" data-rest="${v.id}"><i class="fas fa-rotate-left"></i> Restaurar al borrador</button></td></tr>`).join('') || '<tr><td colspan="5">Sin versiones.</td></tr>'}</tbody></table></div>
    ${DISP.estado.publicado ? '<hr><p class="ss">Emergencia: volver la tienda al diseño original del código (lo publicado pasa al historial).</p><button class="btn btn-d btn-sm" id="dis_orig"><i class="fas fa-triangle-exclamation"></i> Volver la tienda al diseño original</button>' : ''}
    </div>`, 'md-lg');
  o.querySelectorAll('[data-rest]').forEach(b => b.onclick = async () => {
    if (DISP.sucio && !(await confirmar('Hay cambios sin guardar. Si restaurás, se pierden. ¿Seguir?', { ok: 'Restaurar igual', peligro: true }))) return;
    try { await rpc('diseno_restaurar', { p_version: Number(b.dataset.rest), p_rev: DISP.rev }); o.remove(); toast('Versión restaurada en el borrador. Revisala y publicá si está bien.', 'g', 6000); DISP.sucio = false; await PAGINAS.diseno(); } catch (e) { }
  });
  const og = o.querySelector('#dis_orig'); if (og) og.onclick = async () => {
    if (!(await confirmar('La tienda va a volver al diseño original del código para todos los clientes. ¿Seguir?', { ok: 'Volver al original', peligro: true }))) return;
    try { await rpc('diseno_despublicar'); o.remove(); toast('La tienda volvió al diseño original.', 'g', 6000); await PAGINAS.diseno(); } catch (e) { }
  };
}
