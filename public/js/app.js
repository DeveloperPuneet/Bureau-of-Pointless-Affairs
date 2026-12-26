(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const preloader = $('#page-preloader');
  if (preloader) {
    let dismissed = false;
    const dismissPreloader = () => {
      if (dismissed) return;
      dismissed = true;
      preloader.classList.add('is-leaving');
      window.setTimeout(() => preloader.remove(), 500);
    };
    if (document.readyState === 'complete') {
      window.setTimeout(dismissPreloader, 350);
    } else {
      window.addEventListener('load', () => window.setTimeout(dismissPreloader, 350), { once: true });
    }
    // Never leave the page covered if a slow asset or connection delays the load event.
    window.setTimeout(dismissPreloader, 2200);
  }

  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = $('.menu-toggle');
  const nav = $('#main-nav');
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('open', open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const form = $('#permit-form');
  const details = $('#details');
  const count = $('#char-count');
  details?.addEventListener('input', () => { if (count) count.textContent = String(details.value.length); });
  const dialog = $('#permit-dialog');
  const result = $('#permit-result');
  const message = $('#form-message');
  let currentPermit = null;

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  }
  function renderPermit(permit) {
    result.innerHTML = `<article class="generated-permit" id="permit-artifact">
      <div class="doc-top"><span>BPA / FORM 001</span><span>SPECIMEN</span></div>
      <div class="doc-emblem">B<span>✳</span></div><div class="doc-kicker">BUREAU OF POINTLESS AFFAIRS</div>
      <h2>Certificate of<br>Unnecessary Activity</h2>
      <p>This entirely fictional certificate recognises that <strong>${escapeHTML(permit.applicant)}</strong> has applied to undertake the following harmless affair:</p>
      <h3>${escapeHTML(permit.category)}</h3>
      <p>${escapeHTML(permit.details || 'No further explanation was considered necessary.')}</p>
      <div class="permit-meta"><div><span>REFERENCE</span><strong>${escapeHTML(permit.reference)}</strong></div><div><span>REQUESTED DURATION</span><strong>${escapeHTML(permit.duration)}</strong></div><div><span>PROCESSING OFFICE</span><strong>${escapeHTML(permit.authority)}</strong></div><div><span>IMAGINARY FEE</span><strong>${escapeHTML(permit.fee)}</strong></div></div>
      <div class="not-official">NOT AN OFFICIAL DOCUMENT</div><p><strong>NO LEGAL EFFECT WHATSOEVER.</strong><br>This novelty certificate grants no rights, permission, exemption or authorization.</p>
      <div class="doc-bottom">ISSUED FOR ENTERTAINMENT · ${new Date(permit.issuedAt).toLocaleDateString()}</div>
    </article>`;
  }

  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const button = $('.submit-button', form);
    button.disabled = true; button.textContent = 'Processing paperwork…';
    if (message) message.textContent = '';
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      const response = await fetch('/api/permit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The application could not be processed.');
      currentPermit = data.permit;
      renderPermit(currentPermit);
      dialog?.showModal();
    } catch (error) {
      if (message) message.textContent = error.message || 'Please try again.';
    } finally {
      button.disabled = false; button.innerHTML = 'Submit application <span>→</span>';
    }
  });

  $('#close-dialog')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  $('#download-permit')?.addEventListener('click', () => {
    if (!currentPermit) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200; canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = 3; ctx.strokeRect(34, 34, 1132, 1432);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#315b50'; ctx.font = '600 24px Arial'; ctx.fillText('BUREAU OF POINTLESS AFFAIRS', 600, 112);
    ctx.fillStyle = '#b38a4a'; ctx.font = '54px Georgia'; ctx.fillText('✳', 600, 190);
    ctx.fillStyle = '#202c2a'; ctx.font = 'bold 52px Georgia'; ctx.fillText('Certificate of', 600, 300); ctx.fillText('Unnecessary Activity', 600, 365);
    ctx.fillStyle = '#687571'; ctx.font = '25px Georgia'; ctx.fillText('This entirely fictional certificate recognises that', 600, 450);
    ctx.fillStyle = '#315b50'; ctx.font = 'bold 36px Arial'; ctx.fillText(currentPermit.applicant.slice(0, 36), 600, 515);
    ctx.fillStyle = '#687571'; ctx.font = '24px Arial'; ctx.fillText('has applied to undertake this harmless affair:', 600, 570);
    ctx.fillStyle = '#202c2a'; ctx.font = 'bold 34px Georgia'; ctx.fillText(currentPermit.category, 600, 650);
    const wrap = (text, maxWidth, lineHeight, y) => {
      const words = text.split(/\\s+/); let line = ''; let lineY = y;
      for (const word of words) {
        const test = line ? line + ' ' + word : word;
        if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, 600, lineY); line = word; lineY += lineHeight; }
        else line = test;
      }
      if (line) ctx.fillText(line, 600, lineY);
    };
    ctx.fillStyle = '#687571'; ctx.font = '23px Arial';
    wrap((currentPermit.details || 'No further explanation was considered necessary.').slice(0, 150), 900, 36, 720);
    ctx.strokeStyle = '#ded9cc'; ctx.beginPath(); ctx.moveTo(130, 830); ctx.lineTo(1070, 830); ctx.stroke();
    const fields = [['REFERENCE', currentPermit.reference], ['DURATION', currentPermit.duration], ['PROCESSING OFFICE', currentPermit.authority], ['IMAGINARY FEE', currentPermit.fee]];
    ctx.textAlign = 'left';
    fields.forEach((field, i) => {
      const x = 150 + (i % 2) * 490, y = 900 + Math.floor(i / 2) * 125;
      ctx.fillStyle = '#89938c'; ctx.font = '18px Arial'; ctx.fillText(field[0], x, y);
      ctx.fillStyle = '#40574b'; ctx.font = 'bold 22px Arial'; ctx.fillText(String(field[1]).slice(0, 35), x, y + 38);
    });
    ctx.save(); ctx.translate(600, 1200); ctx.rotate(-.06); ctx.strokeStyle = '#b76c5f'; ctx.lineWidth = 6; ctx.strokeRect(-190, -45, 380, 90);
    ctx.fillStyle = '#b76c5f'; ctx.textAlign = 'center'; ctx.font = 'bold 31px Arial'; ctx.fillText('NOT AN OFFICIAL DOCUMENT', 0, 11); ctx.restore();
    ctx.fillStyle = '#202c2a'; ctx.textAlign = 'center'; ctx.font = 'bold 19px Arial'; ctx.fillText('NO LEGAL EFFECT WHATSOEVER', 600, 1340);
    ctx.fillStyle = '#687571'; ctx.font = '16px Arial'; ctx.fillText('A fictional novelty certificate for entertainment only.', 600, 1380);
    ctx.fillText('ISSUED ' + new Date(currentPermit.issuedAt).toLocaleDateString(), 600, 1430);
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob), link = document.createElement('a');
      link.href = url; link.download = 'BPA-' + currentPermit.reference + '.png'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  });

  function permitText(p) {
    return `BUREAU OF POINTLESS AFFAIRS\nCERTIFICATE OF UNNECESSARY ACTIVITY\n\nApplicant: ${p.applicant}\nMatter: ${p.category}\nDescription: ${p.details || 'None'}\nDuration: ${p.duration}\nReference: ${p.reference}\n\nNOT AN OFFICIAL DOCUMENT. NO LEGAL EFFECT WHATSOEVER.\nThis is a fictional novelty certificate for entertainment only.\n`;
  }
  function downloadBlob(content, name, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }
  $('#appeal-permit')?.addEventListener('click', () => {
    if (!currentPermit) return;
    const existing = $('#appeal-notice');
    if (existing) { existing.remove(); $('#appeal-permit').textContent = 'Appeal already reviewed'; return; }
    const notice = document.createElement('section');
    notice.id = 'appeal-notice';
    notice.className = 'generated-permit';
    notice.innerHTML = '<div class="doc-kicker">OFFICE OF APPEALS & UNNECESSARY REVIEWS</div><h2>Appeal declined.</h2><p>Your request for reconsideration has been reviewed by a committee that was not available at the time of writing.</p><p><strong>Reason:</strong> The original decision was already sufficiently pointless.</p><p><strong>Further action:</strong> Please submit no further paperwork. Or do. We cannot stop you.</p><div class="not-official">NOT AN OFFICIAL DECISION</div>';
    result.appendChild(notice);
    $('#appeal-permit').textContent = 'Appeal reviewed ✓';
  });

  function makeShareUrl(permit) {
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(permit))));
    const url = new URL('/', window.location.origin);
    url.searchParams.set('permit', encoded);
    return url.toString();
  }
  $('#share-permit')?.addEventListener('click', async () => {
    if (!currentPermit) return;
    const url = makeShareUrl(currentPermit);
    try {
      if (navigator.share) await navigator.share({ title: 'My pointless permit', text: 'A novelty permit from the Bureau of Pointless Affairs.', url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        $('#share-permit').textContent = 'Link copied ✓';
      } else downloadBlob(url, 'pointless-permit-link.txt', 'text/plain;charset=utf-8');
    } catch (error) { if (error.name !== 'AbortError') $('#share-permit').textContent = 'Sharing unavailable'; }
  });

  const shared = new URLSearchParams(window.location.search).get('permit');
  if (shared) {
    try {
      const p = JSON.parse(decodeURIComponent(escape(atob(shared))));
      if (p && typeof p === 'object' && typeof p.reference === 'string' &&
          typeof p.category === 'string' && typeof p.applicant === 'string' &&
          typeof p.authority === 'string' && typeof p.duration === 'string') {
        currentPermit = {
          reference: p.reference.slice(0, 40), applicant: p.applicant.slice(0, 48),
          category: p.category.slice(0, 80), details: String(p.details || '').slice(0, 160),
          authority: p.authority.slice(0, 100), duration: p.duration.slice(0, 40),
          fee: String(p.fee || 'No fee').slice(0, 80), issuedAt: p.issuedAt || new Date().toISOString()
        };
        renderPermit(currentPermit);
        dialog?.showModal();
      }
    } catch { if (message) message.textContent = 'This shared permit link could not be read.'; }
  }
})();