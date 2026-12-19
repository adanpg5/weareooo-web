// Página privada de Adan para aprobar o rechazar los sitios que propone la gente en el mapa.
// Usa MAPA_API de ../mapa.js y la clave MAPA_CLAVE del Worker (ver docs/mapa.md).
(() => {
  const formClave = document.querySelector('[data-clave]');
  const panel = document.querySelector('[data-panel]');
  const lista = document.querySelector('[data-lista]');
  const resumen = document.querySelector('[data-resumen]');
  const estadoClave = document.querySelector('[data-clave-estado]');
  const botones = [...document.querySelectorAll('[data-estado]')];
  const CATS = { ver: 'Qué ver', naturaleza: 'Naturaleza', playa: 'Playa o charco', comer: 'Comer' };
  let clave = sessionStorage.getItem('mapa-clave') || '';
  let estado = 'pendiente';
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const pedir = async (ruta, opciones = {}) => {
    const r = await fetch(`${MAPA_API}/mapa/${ruta}`, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${clave}` }
    });
    if (r.status === 401) throw new Error('clave');
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  };

  const pintar = (propuestas) => {
    lista.innerHTML = propuestas.map((p) => `
      <li class="revisar-item" data-id="${p.id}">
        <p class="revisar-meta">#${p.id} · <a href="../${esc(p.isla)}/">${esc(p.isla)}</a> · ${esc(p.fecha)} UTC${p.firma ? ` · de ${esc(p.firma)}` : ''}</p>
        <label>Nombre <input name="nombre" value="${esc(p.nombre)}" maxlength="80" /></label>
        <label>Pueblo o zona <input name="lugar" value="${esc(p.lugar)}" maxlength="80" /></label>
        <label>Tipo <select name="cat">${Object.entries(CATS).map(([k, v]) => `<option value="${k}"${k === p.cat ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Qué es <textarea name="texto" rows="3" maxlength="400">${esc(p.texto)}</textarea></label>
        <label>Consejo <textarea name="nota" rows="2" maxlength="300">${esc(p.nota)}</textarea></label>
        <p>Dónde está: <a href="https://www.openstreetmap.org/?mlat=${p.lat}&amp;mlon=${p.lon}#map=17/${p.lat}/${p.lon}" target="_blank" rel="noopener">OpenStreetMap</a> · <a href="https://www.google.com/maps/search/?api=1&amp;query=${p.lat},${p.lon}" target="_blank" rel="noopener">Google Maps</a></p>
        <div class="mapa-ficha-botones">
          ${p.estado !== 'aprobada' ? '<button type="button" class="mapa-boton mapa-boton--principal" data-accion="aprobar">Aprobar</button>' : '<button type="button" class="mapa-boton" data-accion="aprobar">Guardar cambios</button>'}
          ${p.estado !== 'rechazada' ? '<button type="button" class="mapa-boton" data-accion="rechazar">Rechazar</button>' : ''}
          ${p.estado !== 'pendiente' ? '<button type="button" class="mapa-boton" data-accion="pendiente">Volver a pendientes</button>' : ''}
        </div>
      </li>`).join('') || '<li>No hay nada aquí.</li>';
  };

  const cargar = async () => {
    resumen.textContent = 'Cargando…';
    try {
      const datos = await pedir(`propuestas?estado=${estado}`);
      formClave.hidden = true;
      panel.hidden = false;
      resumen.textContent = `${datos.pendientes} pendientes en total.`;
      pintar(datos.propuestas);
    } catch (e) {
      panel.hidden = true;
      formClave.hidden = false;
      estadoClave.textContent = e.message === 'clave' ? 'Esa clave no vale.' : 'No se ha podido conectar con el Worker.';
      if (e.message === 'clave') { clave = ''; sessionStorage.removeItem('mapa-clave'); }
    }
  };

  formClave.addEventListener('submit', (e) => {
    e.preventDefault();
    clave = formClave.elements.clave.value.trim();
    sessionStorage.setItem('mapa-clave', clave);
    cargar();
  });
  botones.forEach((b) => b.addEventListener('click', () => {
    estado = b.dataset.estado;
    botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    cargar();
  }));
  document.querySelector('[data-salir]').addEventListener('click', () => {
    clave = '';
    sessionStorage.removeItem('mapa-clave');
    panel.hidden = true;
    formClave.hidden = false;
  });
  lista.addEventListener('click', async (e) => {
    const boton = e.target.closest('[data-accion]');
    if (!boton) return;
    const item = boton.closest('[data-id]');
    const campo = (n) => item.querySelector(`[name="${n}"]`).value;
    boton.disabled = true;
    try {
      await pedir('moderar', {
        method: 'POST',
        body: JSON.stringify({ id: Number(item.dataset.id), accion: boton.dataset.accion, cambios: { nombre: campo('nombre'), lugar: campo('lugar'), cat: campo('cat'), texto: campo('texto'), nota: campo('nota') } })
      });
      cargar();
    } catch {
      boton.disabled = false;
      resumen.textContent = 'No se ha podido guardar. Prueba otra vez.';
    }
  });

  if (!MAPA_API) {
    estadoClave.textContent = 'El mapa todavía no tiene Worker (falta la variable PRICES_API al publicar).';
    formClave.querySelector('button').disabled = true;
  } else if (clave) {
    cargar();
  }
})();
