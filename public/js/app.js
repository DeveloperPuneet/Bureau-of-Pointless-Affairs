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
      <div class="issuer-signature"><span>Issued by</span><strong>Puneet Kumar Mishra</strong><small>Head of Department · Bureau of Pointless Affairs</small></div>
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
    // High-resolution A4-style certificate with measured text wrapping.
    const canvas = document.createElement('canvas');
    canvas.width = 1600; canvas.height = 2260;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width, H = canvas.height, center = W / 2;
    const ink = '#202c2a', green = '#315b50', muted = '#687571';
    const gold = '#b38a4a', line = '#d8d2c4', red = '#ad665b';
    ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.strokeRect(42, 42, W - 84, H - 84);
    ctx.strokeStyle = '#eee9dc'; ctx.lineWidth = 1; ctx.strokeRect(58, 58, W - 116, H - 116);

    const text = (value, y, font, color = ink, align = 'center') => {
      ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.font = font;
      ctx.fillStyle = color; ctx.fillText(String(value), align === 'center' ? center : 150, y);
    };
    const wrap = (value, maxWidth, lineHeight, y, font, color = muted, maxLines = 3) => {
      ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
      const words = String(value || '').trim().split(/\s+/);
      let line = '', lines = [];
      for (const word of words) {
        const candidate = line ? line + ' ' + word : word;
        if (ctx.measureText(candidate).width > maxWidth && line) {
          lines.push(line); line = word;
        } else line = candidate;
      }
      if (line) lines.push(line);
      if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);
        let last = lines[maxLines - 1];
        while (ctx.measureText(last + '…').width > maxWidth && last.length) last = last.slice(0, -1);
        lines[maxLines - 1] = last.trimEnd() + '…';
      }
      lines.forEach((item, i) => ctx.fillText(item, center, y + i * lineHeight));
      return lines.length * lineHeight;
    };

    // Bureau heading and decorative seal.
    text('BUREAU OF POINTLESS AFFAIRS', 170, '700 25px Arial', green);
    text('INDEPENDENT FICTIONAL OFFICE', 210, '16px Arial', muted);
    ctx.strokeStyle = gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(center, 300, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '42px Georgia'; ctx.fillStyle = green; ctx.textAlign = 'center';
    ctx.fillText('B', center, 315);
    ctx.font = '19px Arial'; ctx.fillStyle = gold; ctx.fillText('✳', center + 25, 275);

    text('CERTIFICATE OF', 470, 'bold 60px Georgia');
    text('UNNECESSARY ACTIVITY', 545, 'bold 60px Georgia');
    ctx.strokeStyle = gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(590, 600); ctx.lineTo(1010, 600); ctx.stroke();

    text('This entirely fictional certificate recognises that', 690, '28px Georgia', muted);
    const applicant = String(currentPermit.applicant || 'A Concerned Citizen').slice(0, 48);
    text(applicant, 770, 'bold 43px Arial', green);
    text('has applied to undertake the following harmless affair:', 830, '25px Arial', muted);
    const categoryHeight = wrap(currentPermit.category, 1180, 54, 925, 'bold 42px Georgia', ink, 2);
    const detailY = 925 + categoryHeight + 28;
    const detailHeight = wrap(currentPermit.details || 'No further explanation was considered necessary.',
      1120, 38, detailY, '25px Georgia', muted, 3);

    const ruleY = Math.max(1160, detailY + detailHeight + 55);
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(170, ruleY); ctx.lineTo(1430, ruleY); ctx.stroke();

    const fields = [
      ['REFERENCE', currentPermit.reference],
      ['DURATION', currentPermit.duration],
      ['PROCESSING OFFICE', currentPermit.authority],
      ['IMAGINARY FEE', currentPermit.fee]
    ];
    const fieldTop = ruleY + 100;
    fields.forEach((field, i) => {
      const x = 190 + (i % 2) * 650;
      const y = fieldTop + Math.floor(i / 2) * 145;
      ctx.textAlign = 'left'; ctx.fillStyle = '#89938c'; ctx.font = '18px Arial';
      ctx.fillText(field[0], x, y);
      ctx.fillStyle = green; ctx.font = 'bold 27px Arial';
      const value = String(field[1] ?? '');
      ctx.fillText(value.length > 42 ? value.slice(0, 39) + '…' : value, x, y + 43);
    });

    // Clearly fictional status stamp.
    const stampY = Math.min(fieldTop + 390, 1785);
    ctx.save(); ctx.translate(center, stampY); ctx.rotate(-.045);
    ctx.strokeStyle = red; ctx.lineWidth = 6; ctx.strokeRect(-290, -52, 580, 104);
    ctx.fillStyle = red; ctx.textAlign = 'center'; ctx.font = 'bold 39px Arial';
    ctx.fillText('NOT AN OFFICIAL DOCUMENT', 0, 13); ctx.restore();

    // Fictional issuing authority.
    const signY = stampY + 190;
    ctx.textAlign = 'center'; ctx.fillStyle = muted; ctx.font = 'italic 22px Georgia';
    ctx.fillText('Issued by', center, signY);
    ctx.fillStyle = ink; ctx.font = 'bold 34px Arial';
    ctx.fillText('Puneet Kumar Mishra', center, signY + 52);
    ctx.fillStyle = green; ctx.font = '22px Arial';
    ctx.fillText('Head of Department', center, signY + 91);
    ctx.fillStyle = muted; ctx.font = '17px Arial';
    ctx.fillText('Bureau of Pointless Affairs · Fictional Office', center, signY + 125);

    ctx.strokeStyle = line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(170, 2070); ctx.lineTo(1430, 2070); ctx.stroke();
    text('NO LEGAL EFFECT WHATSOEVER', 2120, 'bold 22px Arial', ink);
    text('A fictional novelty certificate for entertainment only. It grants no rights or authorization.', 2160, '17px Arial', muted);
    text('ISSUED ' + new Date(currentPermit.issuedAt).toLocaleDateString(), 2200, '16px Arial', muted);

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