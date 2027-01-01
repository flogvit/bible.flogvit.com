// Sharing what the reader has written: the link (#15, part 1) and the open catalogue
// (part 2). For a manuscript and for a reading plan (#570, #571).

import { readStrings, localeHref } from './locale.js';
import { el } from './dom.js';
import { markSaved } from './saved-fields.js';

const t = readStrings(document.body);

// ---- deling: skjult lenke (#15, del 1) ----------------------------------
//
// Lenken ER tilgangen, så UI-et må gjøre to ting tydelig: hvem som kan lese
// (alle med lenken, uten konto), og at «trekk tilbake» virker med en gang.
//
// Tokenet lages på SERVEREN (crypto) og lagres i devotional_shares — ikke i
// localStorage. En delt lenke må virke for en mottaker uten konto, altså kan
// den ikke bo hos avsenderen.
export function shareBlock(itemId, hint) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('u.share')));
  wrap.appendChild(el('p', 'user-note', hint));

  const status = el('p', 'share-status');
  const linkRow = el('div', 'share-row');
  const linkInput = document.createElement('input');
  linkInput.type = 'text';
  linkInput.readOnly = true;
  linkInput.className = 'user-input share-link';
  linkInput.setAttribute('aria-label', t('u.shareCopy'));

  const createBtn = el('button', 'user-btn', t('u.shareCreate'));
  createBtn.type = 'button';
  const copyBtn = el('button', 'user-btn', t('u.shareCopy'));
  copyBtn.type = 'button';
  const newBtn = el('button', 'user-btn-ghost', t('u.shareNew'));
  newBtn.type = 'button';
  const revokeBtn = el('button', 'user-btn-ghost', t('u.shareRevoke'));
  revokeBtn.type = 'button';

  const shown = (token) => {
    const has = !!token;
    linkInput.value = has ? `${location.origin}${localeHref(`/delt/${token}`)}` : '';
    markSaved([linkInput]);
    linkRow.hidden = !has;
    createBtn.hidden = has;
    copyBtn.hidden = !has;
    newBtn.hidden = !has;
    revokeBtn.hidden = !has;
  };

  const api = async (method, path, body) => {
    const res = await fetch(`/api/shares${path}`, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  createBtn.addEventListener('click', async () => {
    if (!window.fvPlus?.gate(t('u.share'))) return;
    try {
      const { share } = await api('POST', '', { itemId });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  newBtn.addEventListener('click', async () => {
    try {
      const { share } = await api('POST', '', { itemId, regenerate: true });
      status.textContent = '';
      shown(share?.token);
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  revokeBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(itemId)}`);
      shown(null);
      status.textContent = t('u.shareRevoked');
    } catch {
      status.textContent = t('u.shareError');
    }
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(linkInput.value);
      status.textContent = t('u.shareCopied');
    } catch {
      // Utklippstavlen kan være avslått. Da er markering nest beste vei —
      // lenken står synlig i feltet uansett.
      linkInput.select();
    }
  });

  linkRow.appendChild(linkInput);
  linkRow.appendChild(copyBtn);
  wrap.appendChild(createBtn);
  wrap.appendChild(linkRow);
  wrap.appendChild(newBtn);
  wrap.appendChild(revokeBtn);
  wrap.appendChild(status);
  shown(null);

  // Finnes lenken alt, skal den vises framfor «Lag lenke» — ellers ville et
  // nytt klikk sett ut som en ny lenke hver gang.
  api('GET', '')
    .then(({ shares }) => shown((shares || []).find((x) => x.itemId === itemId)?.token))
    .catch(() => {});

  return wrap;
}

// ---- åpen katalog (#15, del 2) ------------------------------------------
//
// Motstykket til delingsblokka over: her er alt listbart og offentlig, og
// derfor reviewet. To ting UI-et må si tydelig, fordi de overrasker ellers:
//
//   1. Teksten som publiseres er et ØYEBLIKKSBILDE. Redigerer du manuskriptet
//      etterpå, endres ikke katalogkopien — du må publisere på nytt, og da går
//      den til ny vurdering. (Uten det kunne en godkjent tekst byttes ut.) Den
//      godkjente står til den nye er godkjent.
//   2. «Trekk tilbake» virker med en gang, som for delingslenken.
export function publishBlock(itemId, hint, catalog) {
  const wrap = el('section', 'share-block');
  wrap.appendChild(el('h2', 'share-title', t('pub.publish')));
  wrap.appendChild(el('p', 'user-note', hint));

  const status = el('p', 'share-status');
  const publishBtn = el('button', 'user-btn', t('pub.publish'));
  publishBtn.type = 'button';
  const republishBtn = el('button', 'user-btn-ghost', t('pub.republish'));
  republishBtn.type = 'button';
  const withdrawBtn = el('button', 'user-btn-ghost', t('pub.withdraw'));
  withdrawBtn.type = 'button';
  const link = el('a', 'user-btn-ghost', t('pub.viewInCatalog'));

  const STATUS_LABEL = {
    pending: 'pub.statusPending',
    approved: 'pub.statusApproved',
    rejected: 'pub.statusRejected',
  };

  const shown = (pub) => {
    const has = !!pub;
    publishBtn.hidden = has;
    republishBtn.hidden = !has;
    withdrawBtn.hidden = !has;
    // Lenken gir bare mening når en tekst faktisk er ute. Den kan være en annen enn den som venter (#658).
    link.hidden = !pub?.isOut;
    if (pub) {
      link.href = localeHref(`${catalog}/${pub.slug}`);
      const label = t(STATUS_LABEL[pub.status] || 'pub.statusPending');
      // Begrunnelsen fra reviewen er det eneste svaret forfatteren får på
      // «hvorfor kom den ikke ut», så den skal stå her når den finnes.
      const said = pub.reviewNote ? `${label} — ${pub.reviewNote}` : label;
      status.textContent = pub.isOut && pub.status !== 'approved' ? `${said}. ${t('pub.stillOut')}`.replace(/([.!?])\./, '$1') : said;
    } else {
      status.textContent = '';
    }
  };

  const api = async (method, path) => {
    const res = await fetch(`/api/publications${path}`, {
      method,
      headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({ itemId }) : undefined,
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };

  const submit = async () => {
    if (!window.fvPlus?.gate(t('pub.publish'))) return;
    try {
      const { publication } = await api('POST', '');
      shown(publication);
    } catch {
      status.textContent = t('pub.error');
    }
  };

  publishBtn.addEventListener('click', submit);
  republishBtn.addEventListener('click', submit);

  withdrawBtn.addEventListener('click', async () => {
    try {
      await api('DELETE', `/${encodeURIComponent(itemId)}`);
      shown(null);
      status.textContent = t('pub.withdrawn');
    } catch {
      status.textContent = t('pub.error');
    }
  });

  wrap.appendChild(publishBtn);
  wrap.appendChild(republishBtn);
  wrap.appendChild(withdrawBtn);
  wrap.appendChild(link);
  wrap.appendChild(status);
  shown(null);

  // Finnes oppføringen alt, skal statusen vises framfor «Publiser» — ellers
  // ser hvert besøk ut som en ny publisering.
  api('GET', '')
    .then(({ publications }) => shown((publications || []).find((x) => x.itemId === itemId)))
    .catch(() => {});

  return wrap;
}
