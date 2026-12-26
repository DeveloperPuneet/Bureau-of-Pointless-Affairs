'use strict';

const CATEGORIES = [
  { id: 'procrastination', name: 'Strategic Procrastination', authority: 'Department of Later', fee: 'One (1) imaginary biscuit' },
  { id: 'snacking', name: 'Unscheduled Snacking', authority: 'Office of Snacktime Affairs', fee: 'A solemn nod' },
  { id: 'napping', name: 'Extended Napping', authority: 'Sleep & Related Delays Division', fee: 'Seven minutes of silence' },
  { id: 'overthinking', name: 'Excessive Overthinking', authority: 'Committee for Unnecessary Analysis', fee: 'One deep, entirely optional sigh' },
  { id: 'daydreaming', name: 'Professional Daydreaming', authority: 'Bureau of Clouds & What-Ifs', fee: 'Three imaginary clouds' },
  { id: 'doing-nothing', name: 'Doing Absolutely Nothing', authority: 'Office of Productive Idleness', fee: 'Nothing whatsoever' },
  { id: 'playlist', name: 'Rearranging a Playlist', authority: 'Ministry of Musical Administration', fee: 'One strongly held music opinion' },
  { id: 'other', name: 'Other Minor Nonsense', authority: 'General Department of Pointless Matters', fee: 'A ceremonial paperclip' }
];

function cleanText(value, max) {
  return typeof value === 'string' ? value.trim().replace(/[<>\u0000-\u001f]/g, '').slice(0, max) : '';
}

function validatePermit(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'Please provide a valid application.' };
  let category = CATEGORIES.find(item => item.id === input.category);
  if (!category) return { ok: false, error: 'Please choose one of the listed matters.' };
  if (category.id === 'other') {
    const customName = cleanText(input.customActivity, 70);
    if (!customName) return { ok: false, error: 'Please describe your own pointless activity.' };
    category = { ...category, name: customName };
  }
  const applicant = cleanText(input.applicant, 48) || 'A Concerned Citizen';
  const details = cleanText(input.details, 160);
  const duration = ['A moment', 'One afternoon', 'One full day', 'Until further notice'].includes(input.duration) ? input.duration : 'A moment';
  const reference = `BPA-${new Date().getUTCFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  return {
    ok: true,
    permit: {
      reference, applicant, category: category.name, categoryId: category.id,
      authority: category.authority, fee: category.fee, details, duration,
      issuedAt: new Date().toISOString(),
      status: 'APPROVED (IN A COMPLETELY FICTIONAL SENSE)'
    }
  };
}

module.exports = { CATEGORIES, validatePermit };