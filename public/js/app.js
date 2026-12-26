(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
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

  $('#download-permit')?.addEventListener('click', async () => {
    if (!currentPermit) return;
    const card = $('#permit-artifact');
    if (!card) return;
    const { toPng } = await import('https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/+esm');
    try {
      const dataUrl = await toPng(card, { pixelRatio: 2, backgroundColor: '#fffdf7' });
      const link = document.createElement('a');
      link.download = `BPA-${currentPermit.reference}.png`;
      link.href = dataUrl; link.click();
    } catch {
      const text = permitText(currentPermit);
      downloadBlob(text, `BPA-${currentPermit.reference}.txt`, 'text/plain;charset=utf-8');
    }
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
  $('#share-permit')?.addEventListener('click', async () => {
    if (!currentPermit) return;
    const shareData = { title: 'My pointless permit', text: permitText(currentPermit) };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareData.text);
        $('#share-permit').textContent = 'Copied ✓';
      } else downloadBlob(shareData.text, 'my-pointless-permit.txt', 'text/plain;charset=utf-8');
    } catch (error) { if (error.name !== 'AbortError') $('#share-permit').textContent = 'Sharing unavailable'; }
  });
})();