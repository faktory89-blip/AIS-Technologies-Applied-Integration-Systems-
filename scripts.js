/**
 * AIS Technologies - site logic (UEOC module, Forge demo, nav, form)
 */

// 1. Lightbox Open / Close Logic
window.openLightbox = function(src, title) {
  var modal = document.getElementById('schematic-lightbox');
  var img = document.getElementById('lightbox-img');
  var titleElem = document.getElementById('lightbox-title');
  if (modal && img) {
    img.src = src;
    if (titleElem) titleElem.textContent = title;
    modal.style.display = 'flex';
  }
};

window.closeLightbox = function() {
  var modal = document.getElementById('schematic-lightbox');
  if (modal) modal.style.display = 'none';
};

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeLightbox();
});

// 2. Deliverables Station Tabs
window.openUeocTab = function(evt, panelId) {
  var panels = document.querySelectorAll('.ueoc-panel');
  for (var i = 0; i < panels.length; i++) {
    panels[i].classList.remove('active');
    panels[i].style.display = 'none';
  }

  var tabBtns = document.querySelectorAll('.ueoc-tab-btn');
  for (var j = 0; j < tabBtns.length; j++) {
    tabBtns[j].classList.remove('active');
  }

  var targetPanel = document.getElementById(panelId);
  if (targetPanel) {
    targetPanel.classList.add('active');
    targetPanel.style.display = 'block';
  }

  if (evt && evt.currentTarget) {
    evt.currentTarget.classList.add('active');
  }
};

// 3. Sub-Toggle (Matrix vs Calc)
window.switchSubView = function(view) {
  var table = document.getElementById('ueoc-sub-table');
  var calc = document.getElementById('ueoc-sub-calc');
  var btnT = document.getElementById('sub-btn-table');
  var btnC = document.getElementById('sub-btn-calc');

  if (view === 'table') {
    if (table) table.style.display = 'block';
    if (calc) calc.style.display = 'none';
    if (btnT) btnT.classList.add('active');
    if (btnC) btnC.classList.remove('active');
  } else {
    if (table) table.style.display = 'none';
    if (calc) calc.style.display = 'block';
    if (btnC) btnC.classList.add('active');
    if (btnT) btnT.classList.remove('active');
    runStorageMath();
  }
};

// 4. Storage Math Calculation
window.runStorageMath = function() {
  var camsInput = document.getElementById('cams-range');
  var bitInput = document.getElementById('bitrate-range');
  var daysInput = document.getElementById('days-range');

  if (!camsInput || !bitInput || !daysInput) return;

  var cams = parseInt(camsInput.value, 10);
  var mbps = parseFloat(bitInput.value);
  var days = parseInt(daysInput.value, 10);

  var camsLabel = document.getElementById('cams-num');
  var bitrateLabel = document.getElementById('bitrate-num');
  var daysLabel = document.getElementById('days-num');

  if (camsLabel) camsLabel.textContent = cams + ' Channel' + (cams > 1 ? 's' : '');
  if (bitrateLabel) bitrateLabel.textContent = mbps + ' Mbps';
  if (daysLabel) daysLabel.textContent = days + ' Days';

  var ratePerHour = ((mbps * 3600) / 8000) * cams;
  var totalGB = Math.round(ratePerHour * 24 * days);

  var outRate = document.getElementById('out-rate-hr');
  var outTotal = document.getElementById('out-total-gb');

  if (outRate) outRate.textContent = ratePerHour.toFixed(2) + ' GB/hr';
  if (outTotal) outTotal.textContent = totalGB.toLocaleString() + ' GB';
};

document.addEventListener('DOMContentLoaded', function() {
  runStorageMath();
});

// ==========================================================================
// ASYNCHRONOUS FORMSPREE RFQ HANDLER (AJAX)
// ==========================================================================
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('rfq-form');
  const status = document.getElementById('form-status');
  const submitBtn = document.getElementById('rfq-submit-btn');

  if (!form) return;

  form.addEventListener('submit', async function(event) {
    event.preventDefault(); // Prevents redirecting to Formspree page

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerText = 'Sending…';
    }

    if (status) {
      status.style.color = '#38bdf8';
      status.innerText = 'Sending your inquiry…';
    }

    const formData = new FormData(form);

    try {
      const response = await fetch('https://formspree.io/f/myekvlyw', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        if (status) {
          status.style.color = '#34d399';
          status.innerHTML = '✓ Thanks — your inquiry was sent. We\'ll reply by email.';
        }
        form.reset();
      } else {
        const errorData = await response.json();
        console.error('Formspree Server Error:', errorData);
        if (status) {
          status.style.color = '#ef4444';
          status.innerHTML = 'Something went wrong. Email us directly: <a href="mailto:rfq@appliedintegrationsystems.com" style="color: #38bdf8;">rfq@appliedintegrationsystems.com</a>';
        }
      }
    } catch (err) {
      console.error('Network Error:', err);
      if (status) {
        status.style.color = '#ef4444';
        status.innerHTML = 'Network error. Email us directly: <a href="mailto:rfq@appliedintegrationsystems.com" style="color: #38bdf8;">rfq@appliedintegrationsystems.com</a>';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Send inquiry';
      }
    }
  });
});

// === LIGHTBOX HIGH-RES PAN & ZOOM ENGINE (UP TO 5X) ===
(function initLightboxZoom() {
  let scale = 1, panX = 0, panY = 0, isDragging = false, startX = 0, startY = 0, initialPinchDist = 0, initialScale = 1;
  const getImg = () => document.getElementById('lightbox-img');

  const applyTransform = () => {
    const img = getImg();
    if (!img) return;
    img.style.transform = 'translate(' + panX + 'px, ' + panY + 'px) scale(' + scale + ')';
    img.style.cursor = scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in';
  };

  window.resetLightboxZoom = function() {
    scale = 1; panX = 0; panY = 0;
    applyTransform();
  };

  const origOpen = window.openLightbox;
  window.openLightbox = function(src, title) {
    if (origOpen) origOpen(src, title);
    window.resetLightboxZoom();
  };

  document.addEventListener('DOMContentLoaded', () => {
    const img = getImg();
    if (!img) return;
    img.style.transition = 'transform 0.08s ease-out';
    img.style.transformOrigin = 'center center';
    img.style.userSelect = 'none';
    img.draggable = false;

    img.addEventListener('dblclick', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (scale > 1) {
        window.resetLightboxZoom();
      } else {
        scale = 2.5;
        applyTransform();
      }
    });

    img.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      scale = Math.min(5, Math.max(1, +(scale + delta).toFixed(2)));
      if (scale === 1) { panX = 0; panY = 0; }
      applyTransform();
    }, { passive: false });

    img.addEventListener('mousedown', (e) => {
      if (scale <= 1) return;
      e.preventDefault();
      isDragging = true;
      startX = e.clientX - panX;
      startY = e.clientY - panY;
      applyTransform();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      applyTransform();
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      applyTransform();
    });

    img.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        initialPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        initialScale = scale;
      } else if (e.touches.length === 1 && scale > 1) {
        isDragging = true;
        startX = e.touches[0].clientX - panX;
        startY = e.touches[0].clientY - panY;
      }
    }, { passive: true });

    img.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && initialPinchDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        scale = Math.min(5, Math.max(1, +(initialScale * (dist / initialPinchDist)).toFixed(2)));
        if (scale === 1) { panX = 0; panY = 0; }
        applyTransform();
      } else if (e.touches.length === 1 && isDragging && scale > 1) {
        e.preventDefault();
        panX = e.touches[0].clientX - startX;
        panY = e.touches[0].clientY - startY;
        applyTransform();
      }
    }, { passive: false });

    img.addEventListener('touchend', () => {
      isDragging = false;
      initialPinchDist = 0;
    });
  });
})();

// === MOBILE NAV ===
window.toggleNav = function(btn) {
  var links = document.getElementById('nav-links');
  var open = links.classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
};
document.addEventListener('click', function(e) {
  if (e.target.closest && e.target.closest('#nav-links a')) {
    var links = document.getElementById('nav-links');
    var btn = document.querySelector('.nav-toggle');
    if (links) links.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
});

// === REVEAL ON SCROLL ===
document.addEventListener('DOMContentLoaded', function() {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function(el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function(el) { io.observe(el); });
});

// === FORGE STEP-SEQUENCER DEMO (Web Audio, synthesized drums) ===
(function initForgeDemo() {
  var ROWS = [
    { name: 'KICK',  steps: [0, 3, 8, 10] },
    { name: 'SNARE', steps: [4, 12] },
    { name: 'HAT',   steps: [0, 2, 4, 6, 7, 8, 10, 12, 14, 15] },
    { name: '808',   steps: [0, 6, 11] }
  ];
  var BPM = 140, step = 0, timer = null, ctx = null, pads = [];

  function build() {
    var grid = document.getElementById('forge-grid');
    if (!grid) return;
    ROWS.forEach(function(row, r) {
      var rowEl = document.createElement('div');
      rowEl.className = 'forge-row';
      var label = document.createElement('span');
      label.className = 'forge-row-label';
      label.textContent = row.name;
      rowEl.appendChild(label);
      pads[r] = [];
      for (var i = 0; i < 16; i++) {
        var pad = document.createElement('button');
        pad.type = 'button';
        pad.className = 'pad row-' + r + (row.steps.indexOf(i) > -1 ? ' on' : '');
        pad.setAttribute('aria-label', row.name + ' step ' + (i + 1));
        pad.addEventListener('click', function() { this.classList.toggle('on'); });
        rowEl.appendChild(pad);
        pads[r].push(pad);
      }
      grid.appendChild(rowEl);
    });
  }

  function noise(dur) {
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource();
    src.buffer = buf;
    return src;
  }

  function play(r, t) {
    var g = ctx.createGain();
    g.connect(ctx.destination);
    if (r === 0) { // kick
      var o = ctx.createOscillator();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); o.start(t); o.stop(t + 0.3);
    } else if (r === 1) { // snare
      var n = noise(0.2), f = ctx.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = 1200;
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      n.connect(f); f.connect(g); n.start(t); n.stop(t + 0.2);
    } else if (r === 2) { // hat
      var h = noise(0.05), hf = ctx.createBiquadFilter();
      hf.type = 'highpass'; hf.frequency.value = 7000;
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      h.connect(hf); hf.connect(g); h.start(t); h.stop(t + 0.05);
    } else { // 808
      var b = ctx.createOscillator();
      b.type = 'sine';
      b.frequency.setValueAtTime(55, t);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      b.connect(g); b.start(t); b.stop(t + 0.5);
    }
  }

  function tick() {
    var t = ctx.currentTime + 0.02;
    pads.forEach(function(row, r) {
      row.forEach(function(p, i) { p.classList.toggle('cursor', i === step); });
      if (row[step].classList.contains('on')) play(r, t);
    });
    step = (step + 1) % 16;
  }

  window.toggleForgePlay = function() {
    var btn = document.getElementById('forge-play');
    if (timer) {
      clearInterval(timer); timer = null; step = 0;
      pads.forEach(function(row) { row.forEach(function(p) { p.classList.remove('cursor'); }); });
      btn.classList.remove('playing'); btn.innerHTML = '&#9654;';
      btn.setAttribute('aria-label', 'Play pattern');
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume();
    tick();
    timer = setInterval(tick, (60 / BPM / 4) * 1000);
    btn.classList.add('playing'); btn.innerHTML = '&#9632;';
    btn.setAttribute('aria-label', 'Stop pattern');
  };

  document.addEventListener('DOMContentLoaded', build);
})();


// === CTA BUTTONS: preselect the contact topic (e.g. "Try Forge") ===
document.addEventListener('click', function(e) {
  var btn = e.target.closest && e.target.closest('[data-topic]');
  if (!btn) return;
  var select = document.getElementById('subject');
  if (!select) return;
  select.value = btn.getAttribute('data-topic');
  select.classList.add('flash');
  setTimeout(function() { select.classList.remove('flash'); }, 1800);
  var msg = document.getElementById('message');
  if (msg && !msg.value) msg.placeholder = "Tell us a little about how you make music — DAW you use now, audio interface, what you'd want from Forge…";
});
