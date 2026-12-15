/* ==========================================================================
   DECORATOR WAR ROOM — Pure Vanilla JS Interactive Engine
   Supports: HTML5 Drag & Drop + Touch Pointer Drag + Click-to-Select Fallback
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CATALOG DATA
  ------------------------------------------------------------------------ */
  const ACT1_CHANNELS = [
    { id: 'SMS', label: '+ SMS', bg: 'bg-pastel-pink', desc: 'Envío de alerta vía mensaje de texto.' },
    { id: 'Slack', label: '+ Slack', bg: 'bg-dusty-rose/85', desc: 'Publicación en canal #incidentes.' },
    { id: 'Facebook', label: '+ Facebook', bg: 'bg-lilac/70', desc: 'Notificación por Messenger corporativo.' },
    { id: 'WhatsApp', label: '+ WhatsApp', bg: 'bg-warm-amber/90', desc: 'Mensaje directo prioritario.' },
  ];

  // Shuffled intentionally so the Architect must think about each slot
  const ACT2_CARDS = [
    {
      id: 'base-decorator',
      title: 'Decorador Base',
      className: 'NotificadorDecorator',
      stereotype: '«abstract»',
      bg: 'bg-lilac/55',
      shortDesc: 'Implementa Notificador y envuelve una referencia wrappee: Notificador.',
      attrs: ['- wrappee: Notificador'],
      methods: ['+ NotificadorDecorator(n: Notificador)', '+ enviar(msg: String)'],
    },
    {
      id: 'concrete-component',
      title: 'Componente Concreto',
      className: 'NotificadorEmail',
      stereotype: '«class»',
      bg: 'bg-pastel-pink/80',
      shortDesc: 'Implementación base original e intacta que envía el correo electrónico.',
      attrs: ['- servidorSMTP: String'],
      methods: ['+ enviar(msg: String)'],
    },
    {
      id: 'concrete-decorators',
      title: 'Decoradores Concretos',
      className: 'SMS, Slack, Cifrado',
      stereotype: '«subclasses»',
      bg: 'bg-dusty-rose/75',
      shortDesc: 'Extienden al Decorador Base para añadir responsabilidades antes o después de delegar.',
      attrs: ['- configCanal: Map'],
      methods: ['+ enviar(msg: String)', '+ accionExtra(msg)'],
    },
    {
      id: 'component',
      title: 'Componente',
      className: 'Interfaz Notificador',
      stereotype: '«interface»',
      bg: 'bg-warm-amber/85',
      shortDesc: 'Contrato común que comparten el objeto base y todos los decoradores.',
      attrs: [],
      methods: ['+ enviar(msg: String): void'],
    },
  ];

  const ACT2_SLOT_META = {
    component: {
      hintTitle: 'Ranura 1 · Interfaz Común',
      hintSub: 'Contrato compartido arriba de toda la jerarquía',
    },
    'concrete-component': {
      hintTitle: 'Ranura 2 · Núcleo Original',
      hintSub: 'Clase base existente que envía emails',
    },
    'base-decorator': {
      hintTitle: 'Ranura 3 · Envoltorio Abstracto',
      hintSub: 'Es un Notificador y tiene un wrappee',
    },
    'concrete-decorators': {
      hintTitle: 'Ranura 4 · Extensiones',
      hintSub: 'Capas concretas: SMS, Slack, Cifrado...',
    },
  };

  const ACT3_DECORATORS = [
    {
      id: 'SMSDecorator',
      label: 'SMSDecorator',
      tag: 'Canal Móvil',
      bg: 'bg-pastel-pink',
      ringBg: 'bg-pastel-pink/90',
      textClass: 'text-charcoal',
      desc: 'Envía SMS urgente tras delegar o antes del flujo.',
      traceAction: (msg) => `[SMSDecorator] Despachando SMS al equipo de guardia: "${msg}"`,
    },
    {
      id: 'SlackDecorator',
      label: 'SlackDecorator',
      tag: 'Chat Ops',
      bg: 'bg-dusty-rose/90',
      ringBg: 'bg-dusty-rose/85',
      textClass: 'text-charcoal',
      desc: 'Publica tarjeta de incidente en #war-room.',
      traceAction: (msg) => `[SlackDecorator] Posteando en canal #war-room: "${msg}"`,
    },
    {
      id: 'CompresionDecorator',
      label: 'CompresionDecorator',
      tag: 'Optimización',
      bg: 'bg-warm-amber',
      ringBg: 'bg-warm-amber/90',
      textClass: 'text-charcoal',
      desc: 'Compacta el payload con GZIP antes de enviarlo.',
      traceAction: (msg) => `[CompresionDecorator] GZIP aplicado → payload reducido a 38 bytes ("gz:${msg.slice(0, 12)}...")`,
    },
    {
      id: 'CifradoDecorator',
      label: 'CifradoDecorator',
      tag: 'Seguridad',
      bg: 'bg-lilac/85',
      ringBg: 'bg-lilac/75',
      textClass: 'text-charcoal',
      desc: 'Cifra el mensaje con AES-256 antes de delegar.',
      traceAction: () => `[CifradoDecorator] Cifrando mensaje con AES-256 → "ENC[9f8a2c...e41b]"`,
    },
  ];

  const ACT4_VERDICT_CARDS = [
    {
      id: 'pro-flexibility',
      title: 'Flexibilidad en ejecución',
      detail: 'Puedes añadir o quitar responsabilidades dinámicamente sin recompilar.',
      category: 'pro',
    },
    {
      id: 'con-remove-mid',
      title: 'Difícil quitar capa intermedia',
      detail: 'Desenvolver un decorador específico del centro de la pila es complejo.',
      category: 'con',
    },
    {
      id: 'pro-srp',
      title: 'Responsabilidad Única (SRP)',
      detail: 'Cada decorador encapsula una sola tarea (solo SMS, solo cifrado, solo Slack).',
      category: 'pro',
    },
    {
      id: 'con-order-matters',
      title: 'Importa el orden de apilamiento',
      detail: 'Cifrar antes de comprimir rompe la compresión y degrada el rendimiento.',
      category: 'con',
    },
    {
      id: 'pro-ocp',
      title: 'Abierto/Cerrado (OCP)',
      detail: 'Extiendes el comportamiento sin modificar el código estable de NotificadorEmail.',
      category: 'pro',
    },
    {
      id: 'con-many-classes',
      title: 'Muchas clases pequeñas',
      detail: 'El proyecto acumula decenas de archivos parecidos que pueden abrumar al inicio.',
      category: 'con',
    },
  ];

  /* ------------------------------------------------------------------------
     2. APPLICATION STATE
  ------------------------------------------------------------------------ */
  const state = {
    currentView: 'cover',
    completedActs: { act1: false, act2: false, act3: false, act4: false },

    // Interaction fallback state
    selectedItem: null, // { type, id, label, sourceEl }

    // Act 1
    act1Channels: [], // ['SMS', 'Slack', ...]

    // Act 2
    act2Placed: {
      component: false,
      'concrete-component': false,
      'base-decorator': false,
      'concrete-decorators': false,
    },

    // Act 3
    act3Stack: [], // Ordered inner -> outer: ['SMSDecorator', 'SlackDecorator', ...]
    act3Lang: 'java',
    act3IsExecuting: false,
    act3RunId: 0,

    // Act 4
    act4Order: ['CompresionDecorator', 'CifradoDecorator'], // [outer, inner]
    act4Verdicts: {}, // { [cardId]: 'pro' | 'con' }
  };

  /* ------------------------------------------------------------------------
     3. DOM HELPERS & TOASTS
  ------------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(message, variant = 'info') {
    const container = $('#toast-container');
    const item = document.createElement('div');
    const palette = {
      info: 'bg-cream-soft text-charcoal',
      success: 'bg-emerald text-cream',
      warning: 'bg-warm-amber text-charcoal',
      error: 'bg-danger text-cream',
    };
    item.className = `toast-item ${palette[variant] || palette.info}`;
    item.textContent = message;
    container.appendChild(item);

    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(-6px)';
      item.style.transition = 'all 200ms ease';
      setTimeout(() => item.remove(), 220);
    }, 2800);
  }

  function markActComplete(actId) {
    if (!state.completedActs[actId]) {
      state.completedActs[actId] = true;
      updateNavState();
    }
  }

  /* ------------------------------------------------------------------------
     4. NAVIGATION
  ------------------------------------------------------------------------ */
  function navigateTo(viewId) {
    clearSelection();

    // Cancel any running Act 3 animation if navigating away
    if (state.currentView === 'act3' && viewId !== 'act3') {
      state.act3RunId += 1;
      state.act3IsExecuting = false;
    }

    state.currentView = viewId;

    $$('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewId}`);
    });

    const resetBtn = $('#btn-reset-act');
    if (['act1', 'act2', 'act3', 'act4'].includes(viewId)) {
      resetBtn.classList.remove('hidden');
      resetBtn.classList.add('inline-flex');
    } else {
      resetBtn.classList.add('hidden');
      resetBtn.classList.remove('inline-flex');
    }

    updateNavState();

    if (viewId === 'act2') {
      requestAnimationFrame(() => {
        requestAnimationFrame(drawUMLConnectors);
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateNavState() {
    $$('[data-nav].nav-pill').forEach((pill) => {
      const target = pill.dataset.nav;
      pill.classList.toggle('is-active', target === state.currentView);

      const checkEl = pill.querySelector('.nav-check');
      if (checkEl) {
        const done = Boolean(state.completedActs[target]);
        checkEl.classList.toggle('hidden', !done);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. UNIFIED DRAG & DROP + TOUCH + CLICK-TO-DROP ENGINE
  ------------------------------------------------------------------------ */
  let activeTouchDrag = null;

  function selectToken(payload) {
    // Toggle off if clicking the already selected token
    if (
      state.selectedItem &&
      state.selectedItem.type === payload.type &&
      state.selectedItem.id === payload.id
    ) {
      clearSelection();
      return;
    }

    clearSelection();
    state.selectedItem = payload;
    if (payload.el) {
      payload.el.classList.add('is-selected');
    }

    // Highlight compatible dropzones
    $$('[data-dropzone]').forEach((dz) => {
      if (isDropzoneCompatible(dz, payload)) {
        dz.classList.add('drop-target-ready');
      }
    });

    const banner = $('#selection-banner');
    $('#selection-banner-text').textContent = `Seleccionado: "${payload.label}" — Haz clic en el destino para soltar`;
    banner.classList.remove('hidden');
  }

  function clearSelection() {
    if (state.selectedItem && state.selectedItem.el) {
      state.selectedItem.el.classList.remove('is-selected');
    }
    state.selectedItem = null;
    $$('.is-selected').forEach((el) => el.classList.remove('is-selected'));
    $$('.drop-target-ready').forEach((dz) => dz.classList.remove('drop-target-ready'));
    $('#selection-banner').classList.add('hidden');
  }

  function isDropzoneCompatible(dropzoneEl, payload) {
    const dzType = dropzoneEl.dataset.dropzone;
    if (!payload) return false;
    if (payload.type === 'act1-channel' && dzType === 'act1-tree') return true;
    if (payload.type === 'act2-card' && dzType === 'uml-slot' && !state.act2Placed[dropzoneEl.dataset.slot]) return true;
    if (payload.type === 'act3-decorator' && dzType === 'act3-wrapper') return true;
    if (payload.type === 'act4-order' && dzType === 'act4-order-slot' && Number(dropzoneEl.dataset.orderIndex) !== payload.index) return true;
    if (payload.type === 'act4-verdict' && dzType === 'verdict-col') return true;
    return false;
  }

  function makeDraggable(el, payload) {
    el.setAttribute('draggable', 'true');
    el.setAttribute('tabindex', '0');

    // Native HTML5 Drag & Drop
    el.addEventListener('dragstart', (e) => {
      if (el.classList.contains('is-used')) {
        e.preventDefault();
        return;
      }
      clearSelection();
      el.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/json', JSON.stringify({
        type: payload.type,
        id: payload.id,
        label: payload.label,
        index: payload.index,
      }));
    });

    el.addEventListener('dragend', () => {
      el.classList.remove('is-dragging');
      $$('.drop-zone-over').forEach((dz) => dz.classList.remove('drop-zone-over'));
    });

    // Click-to-Select Fallback (and keyboard Enter/Space)
    el.addEventListener('click', (e) => {
      if (el.classList.contains('is-used')) return;
      // Avoid triggering if an inner action button was clicked
      if (e.target.closest('button[data-no-select]')) return;
      e.stopPropagation();
      selectToken({ ...payload, el });
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (el.classList.contains('is-used')) return;
        e.preventDefault();
        selectToken({ ...payload, el });
      }
    });

    // Touch Drag Support (with 10px threshold so taps still fire click)
    el.addEventListener('touchstart', (e) => {
      if (el.classList.contains('is-used') || e.touches.length !== 1) return;
      const touch = e.touches[0];
      activeTouchDrag = {
        el,
        payload,
        startX: touch.clientX,
        startY: touch.clientY,
        dragging: false,
        ghost: null,
      };
    }, { passive: true });
  }

  // Global touchmove / touchend for mobile & tablet touchscreens
  document.addEventListener('touchmove', (e) => {
    if (!activeTouchDrag || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - activeTouchDrag.startX;
    const dy = touch.clientY - activeTouchDrag.startY;

    if (!activeTouchDrag.dragging && Math.hypot(dx, dy) > 10) {
      activeTouchDrag.dragging = true;
      clearSelection();
      const rect = activeTouchDrag.el.getBoundingClientRect();
      const ghost = activeTouchDrag.el.cloneNode(true);
      ghost.classList.add('touch-drag-ghost');
      ghost.style.width = `${rect.width}px`;
      document.body.appendChild(ghost);
      activeTouchDrag.ghost = ghost;
      activeTouchDrag.el.classList.add('is-dragging');
    }

    if (activeTouchDrag.dragging && activeTouchDrag.ghost) {
      e.preventDefault();
      activeTouchDrag.ghost.style.left = `${touch.clientX}px`;
      activeTouchDrag.ghost.style.top = `${touch.clientY}px`;

      $$('.drop-zone-over').forEach((dz) => dz.classList.remove('drop-zone-over'));
      const under = document.elementFromPoint(touch.clientX, touch.clientY);
      const dz = under && under.closest('[data-dropzone]');
      if (dz && isDropzoneCompatible(dz, activeTouchDrag.payload)) {
        dz.classList.add('drop-zone-over');
      }
    }
  }, { passive: false });

  document.addEventListener('touchend', (e) => {
    if (!activeTouchDrag) return;
    const dragInfo = activeTouchDrag;
    activeTouchDrag = null;

    if (dragInfo.ghost) dragInfo.ghost.remove();
    dragInfo.el.classList.remove('is-dragging');
    $$('.drop-zone-over').forEach((dz) => dz.classList.remove('drop-zone-over'));

    if (dragInfo.dragging && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      const under = document.elementFromPoint(touch.clientX, touch.clientY);
      const dz = under && under.closest('[data-dropzone]');
      if (dz) {
        handleDropPayload(dz, dragInfo.payload);
      }
    }
  });

  function registerDropzone(dzEl, onDropCallback) {
    dzEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      dzEl.classList.add('drop-zone-over');
    });

    dzEl.addEventListener('dragleave', (e) => {
      if (!dzEl.contains(e.relatedTarget)) {
        dzEl.classList.remove('drop-zone-over');
      }
    });

    dzEl.addEventListener('drop', (e) => {
      e.preventDefault();
      dzEl.classList.remove('drop-zone-over');
      try {
        const raw = e.dataTransfer.getData('application/json');
        if (!raw) return;
        const payload = JSON.parse(raw);
        onDropCallback(payload, dzEl);
      } catch (_) {
        // Ignore malformed external drags
      }
    });

    // Click-to-Drop Fallback
    dzEl.addEventListener('click', () => {
      if (!state.selectedItem) return;
      if (!isDropzoneCompatible(dzEl, state.selectedItem)) return;
      const payload = state.selectedItem;
      clearSelection();
      onDropCallback(payload, dzEl);
    });

    dzEl.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && state.selectedItem) {
        if (isDropzoneCompatible(dzEl, state.selectedItem)) {
          e.preventDefault();
          const payload = state.selectedItem;
          clearSelection();
          onDropCallback(payload, dzEl);
        }
      }
    });
  }

  function handleDropPayload(dzEl, payload) {
    const type = dzEl.dataset.dropzone;
    if (type === 'act1-tree') handleAct1Drop(payload);
    else if (type === 'uml-slot') handleAct2Drop(payload, dzEl);
    else if (type === 'act3-wrapper') handleAct3Drop(payload);
    else if (type === 'act4-order-slot') handleAct4OrderDrop(payload, dzEl);
    else if (type === 'verdict-col') handleAct4VerdictDrop(payload, dzEl);
  }

  /* ------------------------------------------------------------------------
     6. ACTO 1: DEVELOPER JR. — EXPONENTIAL INHERITANCE COLLAPSE
  ------------------------------------------------------------------------ */
  function renderAct1() {
    const tray = $('#act1-tray');
    tray.innerHTML = '';

    ACT1_CHANNELS.forEach((ch) => {
      const added = state.act1Channels.includes(ch.id);
      const card = document.createElement('div');
      card.className = `draggable-token rounded-2xl p-3.5 ${ch.bg} ${added ? 'is-used' : ''}`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-extrabold text-sm">${ch.label}</span>
          <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-cream-soft border border-charcoal">
            ${added ? '✓ Heredado' : 'Arrastrar'}
          </span>
        </div>
        <p class="text-[11px] text-charcoal/80 mt-1">${ch.desc}</p>
      `;

      if (!added) {
        makeDraggable(card, { type: 'act1-channel', id: ch.id, label: ch.label });
      }
      tray.appendChild(card);
    });

    const n = state.act1Channels.length;
    const totalClasses = Math.pow(2, n);
    $('#act1-channel-count').textContent = `${n} / ${ACT1_CHANNELS.length}`;
    $('#act1-formula-badge').textContent = `2^${n} = ${totalClasses} ${totalClasses === 1 ? 'clase' : 'clases'}`;

    // Danger Meter Update
    const bar = $('#act1-danger-bar');
    const label = $('#act1-danger-label');
    const dangerCard = $('#act1-danger-card');
    const pctMap = [8, 22, 48, 84, 100];
    bar.style.width = `${pctMap[n] || 100}%`;

    bar.classList.remove('bg-emerald', 'bg-warm-amber', 'bg-danger', 'animate-pulse');
    label.className = 'px-2.5 py-1 rounded-xl font-mono text-xs font-bold border';
    dangerCard.classList.remove('bg-pastel-pink/25');

    if (n === 0) {
      bar.classList.add('bg-emerald');
      label.classList.add('bg-emerald/20', 'text-emerald', 'border-emerald/40');
      label.textContent = 'ESTABLE';
    } else if (n === 1) {
      bar.classList.add('bg-emerald');
      label.classList.add('bg-warm-amber/40', 'text-charcoal', 'border-charcoal/40');
      label.textContent = 'CRECIENDO (2x)';
    } else if (n === 2) {
      bar.classList.add('bg-warm-amber');
      label.classList.add('bg-warm-amber', 'text-charcoal', 'border-charcoal');
      label.textContent = 'ALERTA: DEUDA TÉCNICA';
    } else {
      bar.classList.add('bg-danger', 'animate-pulse');
      label.classList.add('bg-danger', 'text-cream', 'border-charcoal');
      label.textContent = n === 3 ? 'CRÍTICO (8 CLASES)' : 'COLAPSO TOTAL (16 CLASES)';
      dangerCard.classList.add('bg-pastel-pink/25');
    }

    // Collapse Banner when >= 3 channels
    const collapseAlert = $('#act1-collapse-alert');
    if (n >= 3) {
      collapseAlert.classList.remove('hidden');
      $('#act1-collapse-desc').textContent =
        `Con apenas ${n} canales adicionales ya explotamos a ${totalClasses} subclases rígidas. ¡Cada nuevo canal duplica el árbol y rompe el principio Abierto/Cerrado!`;
      markActComplete('act1');
    } else {
      collapseAlert.classList.add('hidden');
    }

    $('#act1-drop-hint').textContent =
      n >= ACT1_CHANNELS.length ? '¡Árbol saturado!' : '+ Suelta un canal aquí';

    // Render Inheritance Tree Levels
    const treeCanvas = $('#act1-tree-canvas');
    treeCanvas.innerHTML = '';

    // Generate all subsets grouped by size (0..n)
    const levels = Array.from({ length: n + 1 }, () => []);
    const totalSubsets = 1 << n;
    for (let mask = 0; mask < totalSubsets; mask++) {
      const picked = [];
      for (let bit = 0; bit < n; bit++) {
        if (mask & (1 << bit)) picked.push(state.act1Channels[bit]);
      }
      const className = picked.length === 0 ? 'NotificadorEmail' : `Email${picked.join('')}`;
      levels[picked.length].push(className);
    }

    const levelBadges = [
      'Nivel 0 · Clase Base',
      'Nivel 1 · 1 Canal Extra',
      'Nivel 2 · Combinaciones dobles',
      'Nivel 3 · Combinaciones triples',
      'Nivel 4 · Pesadilla combinatoria',
    ];
    const levelColors = [
      'bg-charcoal text-cream',
      'bg-pastel-pink text-charcoal',
      'bg-dusty-rose/85 text-charcoal',
      'bg-lilac/70 text-charcoal',
      'bg-danger text-cream',
    ];

    levels.forEach((names, depth) => {
      const section = document.createElement('div');
      section.className = 'w-full flex flex-col items-center gap-2';

      if (depth > 0) {
        const connector = document.createElement('div');
        connector.className = 'text-[11px] font-mono font-bold text-charcoal/55 flex items-center gap-2';
        connector.innerHTML = `<span>↓ hereda ↓</span><span class="px-2 py-0.5 rounded bg-cream border border-charcoal/25">${levelBadges[depth]}</span>`;
        section.appendChild(connector);
      }

      const row = document.createElement('div');
      row.className = 'tree-level-row';

      names.forEach((clsName, idx) => {
        const node = document.createElement('div');
        const tilt = n >= 3 && depth >= 2 ? (idx % 2 === 0 ? 'chaos-tilt-left' : 'chaos-tilt-right') : '';
        node.className = `subclass-node ${levelColors[depth] || levelColors[4]} ${tilt}`;
        node.textContent = clsName;
        row.appendChild(node);
      });

      section.appendChild(row);
      treeCanvas.appendChild(section);
    });
  }

  function handleAct1Drop(payload) {
    if (payload.type !== 'act1-channel') return;
    if (state.act1Channels.includes(payload.id)) return;

    state.act1Channels.push(payload.id);
    renderAct1();

    const count = state.act1Channels.length;
    const total = Math.pow(2, count);
    if (count >= 3) {
      showToast(`¡Explosión a ${total} subclases! Sistema colapsado.`, 'error');
    } else {
      showToast(`Canal ${payload.id} agregado → ${total} clases en herencia.`, 'warning');
    }
  }

  /* ------------------------------------------------------------------------
     7. ACTO 2: SOFTWARE ARCHITECT — UML BLUEPRINT & SVG CONNECTORS
  ------------------------------------------------------------------------ */
  function renderAct2() {
    const tray = $('#act2-tray');
    tray.innerHTML = '';

    ACT2_CARDS.forEach((card) => {
      const placed = Boolean(state.act2Placed[card.id]);
      const el = document.createElement('div');
      el.className = `draggable-token rounded-2xl p-3.5 ${card.bg} ${placed ? 'is-used' : ''}`;
      el.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-extrabold text-sm">${card.title}</span>
          <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg bg-cream-soft border border-charcoal">
            ${placed ? '✓ En plano' : card.stereotype}
          </span>
        </div>
        <div class="font-mono text-xs font-bold text-charcoal mt-0.5">${card.className}</div>
        <p class="text-[11px] text-charcoal/80 mt-1 leading-snug">${card.shortDesc}</p>
      `;

      if (!placed) {
        makeDraggable(el, { type: 'act2-card', id: card.id, label: `${card.title} (${card.className})` });
      }
      tray.appendChild(el);
    });

    // Render UML Slots
    let placedCount = 0;
    Object.keys(ACT2_SLOT_META).forEach((slotKey) => {
      const slotEl = $(`#uml-slot-${slotKey}`);
      const meta = ACT2_SLOT_META[slotKey];
      const isFilled = Boolean(state.act2Placed[slotKey]);
      if (isFilled) placedCount += 1;

      slotEl.classList.toggle('is-filled', isFilled);

      if (!isFilled) {
        slotEl.className = 'drop-zone uml-slot w-full max-w-[300px] text-center';
        slotEl.innerHTML = `
          <div class="font-mono text-[11px] font-bold text-charcoal/70 uppercase">${meta.hintTitle}</div>
          <div class="text-xs text-charcoal/60 mt-1">${meta.hintSub}</div>
          <div class="mt-2 inline-block mx-auto px-2.5 py-0.5 rounded-lg border border-charcoal/35 bg-cream-soft font-mono text-[10px] font-bold text-charcoal/75">
            Suelta aquí la pieza UML
          </div>
        `;
      } else {
        const cardData = ACT2_CARDS.find((c) => c.id === slotKey);
        slotEl.className = `drop-zone uml-slot is-filled w-full max-w-[300px] ${cardData.bg} p-0 overflow-hidden`;
        slotEl.innerHTML = `
          <div class="px-3.5 py-2 border-b-2 border-charcoal bg-cream-soft/60 text-center">
            <div class="font-mono text-[10px] font-bold text-charcoal/75">${cardData.stereotype}</div>
            <div class="font-extrabold text-sm leading-tight">${cardData.className}</div>
          </div>
          ${
            cardData.attrs.length
              ? `<div class="px-3.5 py-1.5 border-b border-charcoal/40 font-mono text-[11px] text-charcoal/90">${cardData.attrs.join('<br>')}</div>`
              : ''
          }
          <div class="px-3.5 py-2 font-mono text-[11px] font-semibold text-charcoal">
            ${cardData.methods.join('<br>')}
          </div>
        `;
      }
    });

    $('#act2-progress-badge').textContent = `${placedCount} / 4 piezas`;

    // Dual Relationship Callout
    const callout = $('#act2-dual-callout');
    const dualText = $('#act2-dual-text');
    if (state.act2Placed['base-decorator']) {
      callout.classList.add('bg-lilac/30');
      callout.classList.remove('bg-cream');
      dualText.innerHTML =
        '<strong>¡Revelada!</strong> <code class="code-inline">NotificadorDecorator</code> <strong>ES UN</strong> <code class="code-inline">Notificador</code> (herencia/interfaz) y al mismo tiempo <strong>TIENE UN</strong> <code class="code-inline">wrappee: Notificador</code> (agregación). Por eso puede envolver tanto al núcleo como a otro decorador.';
    } else {
      callout.classList.remove('bg-lilac/30');
      callout.classList.add('bg-cream');
      dualText.innerHTML =
        'Coloca el <strong>Decorador Base</strong> en el plano UML para revelar cómo logra ser intercambiable y envolver a otros objetos al mismo tiempo.';
    }

    // Complete banner
    const completeBanner = $('#act2-complete-banner');
    if (placedCount === 4) {
      completeBanner.classList.remove('hidden');
      markActComplete('act2');
    } else {
      completeBanner.classList.add('hidden');
    }

    requestAnimationFrame(drawUMLConnectors);
  }

  function handleAct2Drop(payload, dzEl) {
    if (payload.type !== 'act2-card') return;
    const expectedSlot = dzEl.dataset.slot;
    if (state.act2Placed[expectedSlot]) return;

    if (payload.id === expectedSlot) {
      state.act2Placed[expectedSlot] = true;
      renderAct2();
      showToast(`¡Encajó perfecto! ${payload.label}`, 'success');
    } else {
      dzEl.classList.add('animate-shake');
      setTimeout(() => dzEl.classList.remove('animate-shake'), 380);
      const meta = ACT2_SLOT_META[expectedSlot];
      showToast(`Esa ranura espera: ${meta.hintTitle} (${meta.hintSub}).`, 'warning');
    }
  }

  function drawUMLConnectors() {
    const canvas = $('#uml-canvas');
    const svg = $('#uml-svg');
    if (!canvas || !svg) return;

    const cRect = canvas.getBoundingClientRect();
    if (cRect.width === 0 || cRect.height === 0) return;

    const box = (id) => {
      const el = $(`#uml-slot-${id}`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        top: r.top - cRect.top,
        bottom: r.bottom - cRect.top,
        left: r.left - cRect.left,
        right: r.right - cRect.left,
        cx: r.left - cRect.left + r.width / 2,
        cy: r.top - cRect.top + r.height / 2,
      };
    };

    const comp = box('component');
    const concComp = box('concrete-component');
    const baseDec = box('base-decorator');
    const concDec = box('concrete-decorators');
    if (!comp || !concComp || !baseDec || !concDec) return;

    const dualActive = Boolean(state.act2Placed['base-decorator'] && state.act2Placed['component']);
    const implCompActive = Boolean(state.act2Placed['concrete-component'] && state.act2Placed['component']);
    const extDecActive = Boolean(state.act2Placed['concrete-decorators'] && state.act2Placed['base-decorator']);

    const strokeStd = '#2D2A2E';
    const strokeDual = '#8E44AD';

    // Determine if 2-column desktop layout or 1-column mobile layout
    const isTwoCol = Math.abs(concComp.cx - baseDec.cx) > 60;

    let paths = '';

    if (isTwoCol) {
      const midY = comp.bottom + (Math.min(concComp.top, baseDec.top) - comp.bottom) / 2;

      // 1. ConcreteComponent -> Component (implements dashed + hollow triangle)
      const p1 = `M ${concComp.cx} ${concComp.top} L ${concComp.cx} ${midY} L ${comp.cx - 24} ${midY} L ${comp.cx - 24} ${comp.bottom + 2}`;
      paths += `<path d="${p1}" fill="none" stroke="${strokeStd}" stroke-width="2.2" stroke-dasharray="6 4" stroke-opacity="${implCompActive ? '1' : '0.45'}" marker-end="url(#uml-hollow-tri)" />`;

      // 2. BaseDecorator -> Component (ES UN: implements dashed + hollow triangle)
      const p2 = `M ${baseDec.cx - 26} ${baseDec.top} L ${baseDec.cx - 26} ${midY} L ${comp.cx + 24} ${midY} L ${comp.cx + 24} ${comp.bottom + 2}`;
      paths += `<path d="${p2}" fill="none" stroke="${dualActive ? strokeDual : strokeStd}" stroke-width="${dualActive ? '2.8' : '2.2'}" stroke-dasharray="6 4" stroke-opacity="${dualActive ? '1' : '0.45'}" class="${dualActive ? 'uml-arrow-glow' : ''}" marker-end="url(#${dualActive ? 'uml-hollow-tri-lilac' : 'uml-hollow-tri'})" />`;

      // 3. BaseDecorator -> Component (TIENE UN wrappee: solid + hollow diamond at BaseDecorator right side -> Component right side)
      const laneX = Math.min(cRect.width - 14, Math.max(baseDec.right, comp.right) + 28);
      const p3 = `M ${baseDec.right} ${baseDec.cy} L ${laneX} ${baseDec.cy} L ${laneX} ${comp.cy} L ${comp.right + 4} ${comp.cy}`;
      paths += `<path d="${p3}" fill="none" stroke="${dualActive ? strokeDual : strokeStd}" stroke-width="${dualActive ? '2.8' : '2.2'}" stroke-opacity="${dualActive ? '1' : '0.45'}" class="${dualActive ? 'uml-arrow-glow' : ''}" marker-start="url(#${dualActive ? 'uml-diamond-lilac' : 'uml-diamond'})" marker-end="url(#${dualActive ? 'uml-open-arrow-lilac' : 'uml-open-arrow'})" />`;

      // Label for wrappee
      const labelY = (baseDec.cy + comp.cy) / 2;
      paths += `
        <g transform="translate(${laneX - 4}, ${labelY})">
          <rect x="-50" y="-12" width="100" height="22" rx="7" fill="${dualActive ? '#B57EDC' : '#FAF3EB'}" stroke="#2D2A2E" stroke-width="1.5" />
          <text x="0" y="3" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#2D2A2E">wrappee (1)</text>
        </g>
      `;

      // Label for ES UN when dualActive
      if (dualActive) {
        paths += `
          <g transform="translate(${(baseDec.cx - 26 + comp.cx + 24) / 2}, ${midY})">
            <rect x="-32" y="-11" width="64" height="19" rx="6" fill="#F4B8BD" stroke="#2D2A2E" stroke-width="1.5" />
            <text x="0" y="2" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="800" fill="#2D2A2E">ES UN</text>
          </g>
        `;
      }

      // 4. ConcreteDecorators -> BaseDecorator (extends solid + hollow triangle)
      const p4 = `M ${concDec.cx} ${concDec.top} L ${baseDec.cx} ${baseDec.bottom + 2}`;
      paths += `<path d="${p4}" fill="none" stroke="${strokeStd}" stroke-width="2.2" stroke-opacity="${extDecActive ? '1' : '0.45'}" marker-end="url(#uml-hollow-tri)" />`;
    } else {
      // Compact vertical connectors on mobile
      paths += `<path d="M ${concComp.cx} ${concComp.top} L ${comp.cx} ${comp.bottom + 2}" fill="none" stroke="${strokeStd}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#uml-hollow-tri)" />`;
      paths += `<path d="M ${concDec.cx} ${concDec.top} L ${baseDec.cx} ${baseDec.bottom + 2}" fill="none" stroke="${strokeStd}" stroke-width="2" marker-end="url(#uml-hollow-tri)" />`;
    }

    svg.innerHTML = `
      <defs>
        <marker id="uml-hollow-tri" viewBox="0 0 14 14" refX="12" refY="7" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1 L 13 7 L 1 13 z" fill="#FFFBF6" stroke="#2D2A2E" stroke-width="1.8" />
        </marker>
        <marker id="uml-hollow-tri-lilac" viewBox="0 0 14 14" refX="12" refY="7" markerWidth="11" markerHeight="11" orient="auto">
          <path d="M 1 1 L 13 7 L 1 13 z" fill="#F4B8BD" stroke="#8E44AD" stroke-width="1.8" />
        </marker>
        <marker id="uml-diamond" viewBox="0 0 18 12" refX="2" refY="6" markerWidth="14" markerHeight="10" orient="auto">
          <path d="M 1 6 L 8 1 L 16 6 L 8 11 z" fill="#FFFBF6" stroke="#2D2A2E" stroke-width="1.8" />
        </marker>
        <marker id="uml-diamond-lilac" viewBox="0 0 18 12" refX="2" refY="6" markerWidth="14" markerHeight="10" orient="auto">
          <path d="M 1 6 L 8 1 L 16 6 L 8 11 z" fill="#B57EDC" stroke="#2D2A2E" stroke-width="1.8" />
        </marker>
        <marker id="uml-open-arrow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto">
          <path d="M 2 2 L 10 6 L 2 10" fill="none" stroke="#2D2A2E" stroke-width="2" />
        </marker>
        <marker id="uml-open-arrow-lilac" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto">
          <path d="M 2 2 L 10 6 L 2 10" fill="none" stroke="#8E44AD" stroke-width="2.2" />
        </marker>
      </defs>
      ${paths}
    `;
  }

  /* ------------------------------------------------------------------------
     8. ACTO 3: TECH LEAD — CONCENTRIC WRAPPERS & LIVE CODE / TRACE
  ------------------------------------------------------------------------ */
  function renderAct3() {
    // 1. Render Tray
    const tray = $('#act3-tray');
    tray.innerHTML = '';

    ACT3_DECORATORS.forEach((dec) => {
      const isWrapped = state.act3Stack.includes(dec.id);
      const card = document.createElement('div');
      card.className = `draggable-token rounded-2xl p-3 ${dec.bg} ${isWrapped ? 'is-used' : ''}`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono font-extrabold text-xs sm:text-sm">${dec.label}</span>
          <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg bg-cream-soft border border-charcoal">
            ${isWrapped ? 'Envolviendo' : dec.tag}
          </span>
        </div>
        <p class="text-[11px] text-charcoal/85 mt-1 leading-snug">${dec.desc}</p>
      `;

      if (!isWrapped) {
        makeDraggable(card, { type: 'act3-decorator', id: dec.id, label: dec.label });
      }
      tray.appendChild(card);
    });

    // 2. Render Concentric Layers (outermost wraps inward around core)
    $('#act3-layer-count').textContent = String(state.act3Stack.length);
    const stage = $('#act3-concentric-stage');
    stage.innerHTML = '';

    // Core Node
    let currentEl = document.createElement('div');
    currentEl.id = 'act3-node-core';
    currentEl.className = 'core-object w-full text-center';
    currentEl.innerHTML = `
      <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald text-cream font-mono text-[10px] font-bold mb-1.5">
        <span>🔒</span>
        <span>Código Base Protegido</span>
      </div>
      <div class="font-mono font-extrabold text-sm sm:text-base">NotificadorEmail</div>
      <div class="text-[11px] text-cream/75 mt-0.5">Núcleo original intacto (0 líneas modificadas)</div>
    `;

    // Wrap from inner (index 0) to outer (index length - 1)
    state.act3Stack.forEach((decId, idx) => {
      const decMeta = ACT3_DECORATORS.find((d) => d.id === decId);
      const isOutermost = idx === state.act3Stack.length - 1;

      const ring = document.createElement('div');
      ring.id = `act3-node-${decId}`;
      ring.className = `wrapper-ring ${decMeta.ringBg} ${decMeta.textClass}`;

      const header = document.createElement('div');
      header.className = 'flex items-center justify-between gap-2 mb-2 px-1';
      header.innerHTML = `
        <div class="flex items-center gap-1.5">
          <span class="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-charcoal text-cream">Capa ${idx + 1}</span>
          <span class="font-mono font-extrabold text-xs">${decMeta.label}</span>
        </div>
      `;

      if (isOutermost) {
        const peelBtn = document.createElement('button');
        peelBtn.type = 'button';
        peelBtn.dataset.noSelect = 'true';
        peelBtn.title = `Quitar capa exterior (${decMeta.label})`;
        peelBtn.className =
          'w-6 h-6 rounded-lg bg-charcoal text-cream hover:bg-danger font-mono font-bold text-xs flex items-center justify-center transition-colors';
        peelBtn.textContent = '×';
        peelBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (state.act3IsExecuting) {
            state.act3RunId += 1;
            state.act3IsExecuting = false;
          }
          state.act3Stack.pop();
          renderAct3();
          showToast(`Capa ${decMeta.label} desenvuelta.`, 'info');
        });
        header.appendChild(peelBtn);
      }

      ring.appendChild(header);
      ring.appendChild(currentEl);
      currentEl = ring;
    });

    stage.appendChild(currentEl);

    // 3. Render Live Code
    renderAct3Code();
  }

  function renderAct3Code() {
    const codeEl = $('#act3-code-output');
    const stack = state.act3Stack; // inner -> outer
    const isCSharp = state.act3Lang === 'csharp';
    const iface = isCSharp ? 'INotificador' : 'Notificador';
    const method = isCSharp ? 'Enviar' : 'enviar';

    // Build nested instantiation from outermost to innermost
    const orderedOuterToInner = [...stack].reverse();

    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let html = `<span class="tok-type">${iface}</span> <span class="tok-var">app</span> <span class="tok-punc">=</span> `;

    if (orderedOuterToInner.length === 0) {
      html += `<span class="tok-kw">new</span> <span class="tok-type">NotificadorEmail</span><span class="tok-punc">();</span>\n`;
    } else if (orderedOuterToInner.length === 1) {
      html += `<span class="tok-kw">new</span> <span class="tok-type">${orderedOuterToInner[0]}</span><span class="tok-punc">(</span><span class="tok-kw">new</span> <span class="tok-type">NotificadorEmail</span><span class="tok-punc">());</span>\n`;
    } else {
      html += '\n';
      orderedOuterToInner.forEach((cls, idx) => {
        const pad = '  '.repeat(idx + 1);
        html += `${pad}<span class="tok-kw">new</span> <span class="tok-type">${cls}</span><span class="tok-punc">(</span>\n`;
      });
      const corePad = '  '.repeat(orderedOuterToInner.length + 1);
      html += `${corePad}<span class="tok-kw">new</span> <span class="tok-type">NotificadorEmail</span><span class="tok-punc">()</span>\n`;
      for (let i = orderedOuterToInner.length - 1; i >= 0; i--) {
        const pad = '  '.repeat(i + 1);
        html += `${pad}<span class="tok-punc">)${i === 0 ? ';' : ''}</span>\n`;
      }
    }

    html += `\n<span class="tok-var">app</span><span class="tok-punc">.</span><span class="tok-fn">${method}</span><span class="tok-punc">(</span><span class="tok-str">"${esc('Alerta Crítica')}"</span><span class="tok-punc">);</span>`;
    codeEl.innerHTML = html;

    $('#btn-act3-run-label').textContent = `Ejecutar app.${method}('Alerta Crítica')`;
  }

  function handleAct3Drop(payload) {
    if (payload.type !== 'act3-decorator') return;
    if (state.act3Stack.includes(payload.id)) {
      showToast(`${payload.id} ya está envolviendo el objeto.`, 'info');
      return;
    }

    if (state.act3IsExecuting) {
      state.act3RunId += 1;
      state.act3IsExecuting = false;
    }

    state.act3Stack.push(payload.id);
    renderAct3();
    showToast(`+${payload.id} envuelto como capa exterior.`, 'success');
  }

  async function runAct3Execution() {
    const runId = ++state.act3RunId;
    state.act3IsExecuting = true;

    const runBtn = $('#btn-act3-run');
    const statusBadge = $('#act3-trace-status');
    const consoleEl = $('#act3-console');

    runBtn.disabled = true;
    statusBadge.textContent = 'Ejecutando flujo...';
    statusBadge.className = 'font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-lilac text-charcoal border border-charcoal animate-pulse';
    consoleEl.innerHTML = '';

    const appendLine = (text, styleClass = 'text-cream/90') => {
      const line = document.createElement('div');
      line.className = `${styleClass} animate-pop-in`;
      line.textContent = text;
      consoleEl.appendChild(line);
      consoleEl.scrollTop = consoleEl.scrollHeight;
    };

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const clearHighlights = () => $$('.is-executing-active').forEach((el) => el.classList.remove('is-executing-active'));

    const outerToInner = [...state.act3Stack].reverse();
    const message = 'Alerta Crítica';

    appendLine(`> Invocando app.enviar("${message}")...`, 'text-pastel-pink font-bold');
    await sleep(320);
    if (runId !== state.act3RunId) return;

    for (let i = 0; i < outerToInner.length; i++) {
      const decId = outerToInner[i];
      const decMeta = ACT3_DECORATORS.find((d) => d.id === decId);
      const nodeEl = $(`#act3-node-${decId}`);
      clearHighlights();
      if (nodeEl) nodeEl.classList.add('is-executing-active');

      appendLine(`→ ${decMeta.traceAction(message)}`, 'text-warm-amber');
      await sleep(420);
      if (runId !== state.act3RunId) return;

      const nextTarget = i + 1 < outerToInner.length ? outerToInner[i + 1] : 'NotificadorEmail';
      appendLine(`   ↳ delegando wrappee.enviar() → ${nextTarget}`, 'text-cream/65');
      await sleep(360);
      if (runId !== state.act3RunId) return;
    }

    // Highlight Core
    clearHighlights();
    const coreEl = $('#act3-node-core');
    if (coreEl) coreEl.classList.add('is-executing-active');

    appendLine(`★ [NotificadorEmail] Enviando correo SMTP: "${message}"`, 'text-pastel-pink font-bold');
    await sleep(550);
    if (runId !== state.act3RunId) return;

    clearHighlights();
    appendLine(`✓ Flujo completado (${outerToInner.length} decoradores + núcleo intacto).`, 'text-emerald font-bold');

    statusBadge.textContent = 'Completado ✓';
    statusBadge.className = 'font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-emerald text-cream border border-charcoal';
    runBtn.disabled = false;
    state.act3IsExecuting = false;

    if (outerToInner.length >= 1) {
      markActComplete('act3');
    }
  }

  /* ------------------------------------------------------------------------
     9. ACTO 4: QA AUDITOR — ORDER SENSITIVITY & VERDICT BOARD
  ------------------------------------------------------------------------ */
  function renderAct4() {
    renderAct4OrderLab();
    renderAct4VerdictBoard();
  }

  function renderAct4OrderLab() {
    const slotsContainer = $('#act4-order-slots');
    slotsContainer.innerHTML = '';

    const metaMap = {
      CompresionDecorator: {
        label: 'CompresionDecorator',
        badge: 'GZIP',
        bg: 'bg-warm-amber',
        desc: 'Reduce el tamaño del mensaje comprimiendo texto repetitivo.',
      },
      CifradoDecorator: {
        label: 'CifradoDecorator',
        badge: 'AES-256',
        bg: 'bg-lilac/80',
        desc: 'Cifra el payload convirtiéndolo en bytes aleatorios de alta entropía.',
      },
    };

    state.act4Order.forEach((decId, idx) => {
      const m = metaMap[decId];
      const slot = document.createElement('div');
      slot.dataset.dropzone = 'act4-order-slot';
      slot.dataset.orderIndex = String(idx);
      slot.setAttribute('tabindex', '0');
      slot.className = 'drop-zone rounded-2xl border-2 border-dashed border-charcoal/45 bg-cream p-2.5 flex flex-col gap-2';

      slot.innerHTML = `
        <div class="flex items-center justify-between text-[10px] font-mono font-bold text-charcoal/70 px-1">
          <span>${idx === 0 ? '1º CAPA EXTERNA' : '2º CAPA INTERNA'}</span>
          <span>Arrastra para intercambiar</span>
        </div>
      `;

      const card = document.createElement('div');
      card.className = `draggable-token rounded-xl p-3 ${m.bg}`;
      card.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono font-extrabold text-xs sm:text-sm">${m.label}</span>
          <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-cream-soft border border-charcoal">${m.badge}</span>
        </div>
        <p class="text-[11px] text-charcoal/85 mt-1">${m.desc}</p>
      `;

      makeDraggable(card, {
        type: 'act4-order',
        id: decId,
        label: m.label,
        index: idx,
      });

      registerDropzone(slot, handleAct4OrderDrop);
      slot.appendChild(card);
      slotsContainer.appendChild(slot);
    });

    // Update Console & Code Pill based on current order
    const [first, second] = state.act4Order;
    const isOptimal = first === 'CompresionDecorator' && second === 'CifradoDecorator';
    $('#act4-order-code-pill').textContent = `new ${first}(new ${second}(new NotificadorEmail()))`;

    const consoleEl = $('#act4-order-console');
    if (isOptimal) {
      consoleEl.innerHTML = `
        <div class="flex items-center justify-between border-b border-cream/15 pb-2">
          <span class="text-pastel-pink font-bold">ORDEN: Compresión → Cifrado</span>
          <span class="px-2 py-0.5 rounded bg-emerald text-cream font-bold text-[10px]">✓ ÓPTIMO (-62%)</span>
        </div>
        <div class="text-cream/80">Entrada: "Alerta Crítica repetida..." (100 bytes texto plano)</div>
        <div class="text-warm-amber">1. [CompresionDecorator] GZIP reduce texto plano → 38 bytes</div>
        <div class="text-lilac">2. [CifradoDecorator] Cifra bloque compacto → AES256[38 bytes]</div>
        <div class="text-emerald font-bold">✓ Payload final: 44 bytes cifrados y compactos.</div>
      `;
    } else {
      consoleEl.innerHTML = `
        <div class="flex items-center justify-between border-b border-cream/15 pb-2">
          <span class="text-pastel-pink font-bold">ORDEN: Cifrado → Compresión</span>
          <span class="px-2 py-0.5 rounded bg-danger text-cream font-bold text-[10px]">⚠ INEFICIENTE (+8%)</span>
        </div>
        <div class="text-cream/80">Entrada: "Alerta Crítica repetida..." (100 bytes texto plano)</div>
        <div class="text-lilac">1. [CifradoDecorator] Genera bytes pseudoaleatorios → AES256[112 bytes]</div>
        <div class="text-warm-amber">2. [CompresionDecorator] Falla al hallar patrones + añade cabecera GZIP → 121 bytes</div>
        <div class="text-danger font-bold">⚠ Error lógico: ¡Los datos cifrados no se pueden comprimir!</div>
      `;
    }
  }

  function handleAct4OrderDrop(payload, dzEl) {
    if (payload.type !== 'act4-order') return;
    const targetIdx = Number(dzEl.dataset.orderIndex);
    if (payload.index === targetIdx) return;

    state.act4Order = [state.act4Order[1], state.act4Order[0]];
    renderAct4OrderLab();
    showToast('Orden de apilamiento invertido.', 'info');
  }

  function renderAct4VerdictBoard() {
    const tray = $('#act4-verdict-tray');
    const proList = $('#act4-pro-list');
    const conList = $('#act4-con-list');

    tray.innerHTML = '';
    proList.innerHTML = '';
    conList.innerHTML = '';

    let proCount = 0;
    let conCount = 0;

    ACT4_VERDICT_CARDS.forEach((card) => {
      const assigned = state.act4Verdicts[card.id];
      const el = document.createElement('div');

      if (!assigned) {
        el.className = 'draggable-token rounded-2xl p-3 bg-cream-soft';
        el.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="font-extrabold text-xs sm:text-sm">${card.title}</span>
            <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-pastel-pink/50 border border-charcoal">Clasificar</span>
          </div>
          <p class="text-[11px] text-charcoal/75 mt-1 leading-snug">${card.detail}</p>
        `;
        makeDraggable(el, { type: 'act4-verdict', id: card.id, label: card.title });
        tray.appendChild(el);
      } else if (assigned === 'pro') {
        proCount += 1;
        el.className = 'rounded-2xl p-3 bg-cream-soft border-2 border-charcoal shadow-tactile-xs animate-pop-in';
        el.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="font-extrabold text-xs sm:text-sm text-charcoal">${card.title}</span>
            <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-emerald text-cream">✓ Ventaja</span>
          </div>
          <p class="text-[11px] text-charcoal/75 mt-1">${card.detail}</p>
        `;
        proList.appendChild(el);
      } else {
        conCount += 1;
        el.className = 'rounded-2xl p-3 bg-cream-soft border-2 border-charcoal shadow-tactile-xs animate-pop-in';
        el.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <span class="font-extrabold text-xs sm:text-sm text-charcoal">${card.title}</span>
            <span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-danger text-cream">! Riesgo</span>
          </div>
          <p class="text-[11px] text-charcoal/75 mt-1">${card.detail}</p>
        `;
        conList.appendChild(el);
      }
    });

    if (proCount === 0) {
      proList.innerHTML = '<div class="empty-placeholder text-xs font-mono text-charcoal/50 text-center my-auto py-6">Suelta aquí las 3 ventajas clave...</div>';
    }
    if (conCount === 0) {
      conList.innerHTML = '<div class="empty-placeholder text-xs font-mono text-charcoal/50 text-center my-auto py-6">Suelta aquí los 3 riesgos a controlar...</div>';
    }

    const totalClassified = proCount + conCount;
    $('#act4-pro-count').textContent = `${proCount} / 3`;
    $('#act4-con-count').textContent = `${conCount} / 3`;
    $('#act4-verdict-counter').textContent = `Veredicto: ${totalClassified} / 6`;

    if (totalClassified === 6) {
      tray.classList.add('hidden');
      $('#act4-qa-stamp-wrap').classList.remove('hidden');
      markActComplete('act4');
    } else {
      tray.classList.remove('hidden');
      $('#act4-qa-stamp-wrap').classList.add('hidden');
    }
  }

  function handleAct4VerdictDrop(payload, dzEl) {
    if (payload.type !== 'act4-verdict') return;
    const targetCat = dzEl.dataset.verdict; // 'pro' | 'con'
    const card = ACT4_VERDICT_CARDS.find((c) => c.id === payload.id);
    if (!card || state.act4Verdicts[card.id]) return;

    if (card.category === targetCat) {
      state.act4Verdicts[card.id] = targetCat;
      renderAct4VerdictBoard();
      const total = Object.keys(state.act4Verdicts).length;
      if (total === 6) {
        showToast('¡Auditoría completada! Sistema aprobado para producción.', 'success');
      } else {
        showToast(`Correcto: "${card.title}" clasificado.`, 'success');
      }
    } else {
      dzEl.classList.add('animate-shake');
      setTimeout(() => dzEl.classList.remove('animate-shake'), 380);
      const hint =
        card.category === 'pro'
          ? 'Pista QA: ese punto aporta flexibilidad o desacoplamiento (es una ventaja).'
          : 'Pista QA: ese punto representa complejidad o riesgo operativo.';
      showToast(hint, 'warning');
    }
  }

  /* ------------------------------------------------------------------------
     10. RESET CONTROLS
  ------------------------------------------------------------------------ */
  function resetAct(actId) {
    clearSelection();
    if (actId === 'act1') {
      state.act1Channels = [];
      state.completedActs.act1 = false;
      renderAct1();
    } else if (actId === 'act2') {
      state.act2Placed = {
        component: false,
        'concrete-component': false,
        'base-decorator': false,
        'concrete-decorators': false,
      };
      state.completedActs.act2 = false;
      renderAct2();
    } else if (actId === 'act3') {
      state.act3RunId += 1;
      state.act3IsExecuting = false;
      state.act3Stack = [];
      state.completedActs.act3 = false;
      $('#btn-act3-run').disabled = false;
      $('#act3-trace-status').textContent = 'En espera';
      $('#act3-trace-status').className = 'font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-cream border border-charcoal/40 text-charcoal/75';
      $('#act3-console').innerHTML = '<div class="text-cream/55">// Envuelve capas y presiona Ejecutar para ver la delegación paso a paso...</div>';
      renderAct3();
    } else if (actId === 'act4') {
      state.act4Order = ['CompresionDecorator', 'CifradoDecorator'];
      state.act4Verdicts = {};
      state.completedActs.act4 = false;
      renderAct4();
    }
    updateNavState();
    showToast('Escena reiniciada.', 'info');
  }

  function resetAll() {
    resetAct('act1');
    resetAct('act2');
    resetAct('act3');
    resetAct('act4');
    navigateTo('cover');
    showToast('Simulación completa reiniciada.', 'info');
  }

  /* ------------------------------------------------------------------------
     11. INITIALIZATION & EVENT BINDING
  ------------------------------------------------------------------------ */
  function init() {
    // Navigation buttons
    $$('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.dataset.nav);
      });
    });

    // Reset current act / Reset all
    $('#btn-reset-act').addEventListener('click', () => {
      if (['act1', 'act2', 'act3', 'act4'].includes(state.currentView)) {
        resetAct(state.currentView);
      }
    });
    $('#btn-reset-all').addEventListener('click', resetAll);

    // Selection cancel
    $('#btn-cancel-selection').addEventListener('click', clearSelection);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') clearSelection();
    });

    // Register Static Dropzones
    registerDropzone($('#act1-dropzone'), handleAct1Drop);
    $$('[data-dropzone="uml-slot"]').forEach((slot) => registerDropzone(slot, handleAct2Drop));
    registerDropzone($('#act3-dropzone'), handleAct3Drop);
    registerDropzone($('#act4-col-pro'), handleAct4VerdictDrop);
    registerDropzone($('#act4-col-con'), handleAct4VerdictDrop);

    // Act 3 specific controls
    $$('.lang-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.act3Lang = btn.dataset.lang;
        $$('.lang-toggle').forEach((b) => b.classList.toggle('active', b === btn));
        renderAct3Code();
      });
    });

    $('#btn-act3-run').addEventListener('click', runAct3Execution);
    $('#btn-act3-clear').addEventListener('click', () => resetAct('act3'));

    // Act 4 swap button
    $('#btn-act4-swap').addEventListener('click', () => {
      state.act4Order = [state.act4Order[1], state.act4Order[0]];
      renderAct4OrderLab();
      showToast('Capas intercambiadas en el laboratorio QA.', 'info');
    });

    // Keep UML SVG arrows responsive on resize
    const umlCanvas = $('#uml-canvas');
    if (umlCanvas && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        if (state.currentView === 'act2') {
          requestAnimationFrame(drawUMLConnectors);
        }
      });
      ro.observe(umlCanvas);
    }
    window.addEventListener('resize', () => {
      if (state.currentView === 'act2') {
        requestAnimationFrame(drawUMLConnectors);
      }
    });

    // Initial Renders
    renderAct1();
    renderAct2();
    renderAct3();
    renderAct4();
    updateNavState();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
