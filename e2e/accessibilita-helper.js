'use strict';

/* Controlli DOM equivalenti ad axe-core per le regole critical/serious usate
 * nell'audit QA: nomi accessibili, etichette dei campi, alt delle immagini,
 * id duplicati, riferimenti ARIA, focus dentro contenuti aria-hidden, lang,
 * titolo, intestazioni vuote, contrasto WCAG AA, overflow orizzontale,
 * elementi interattivi coperti o fuori schermo e dialoghi fuori viewport.
 * Niente dipendenze esterne: girano nel browser con page.evaluate. */

const { expect } = require('@playwright/test');

function controlliPagina() {
  const violazioni = [];
  const layout = [];
  const aggiungi = (lista, regola, elemento, dettaglio) => {
    if (lista.length >= 40) return;
    const id = elemento && elemento.id ? '#' + elemento.id : '';
    const classe = elemento && typeof elemento.className === 'string' && elemento.className.trim()
      ? '.' + elemento.className.trim().split(/\s+/).slice(0, 2).join('.')
      : '';
    const tag = elemento && elemento.tagName ? elemento.tagName.toLowerCase() : '';
    lista.push({ regola, elemento: tag + id + classe, dettaglio: String(dettaglio || '') });
  };

  const inDettagliChiusi = (el) => {
    let nodo = el.parentElement;
    while (nodo) {
      if (nodo.tagName === 'DETAILS' && !nodo.open) {
        const summary = nodo.querySelector(':scope > summary');
        if (!(summary && summary.contains(el))) return true;
      }
      nodo = nodo.parentElement;
    }
    return false;
  };
  const visibile = (el) => {
    if (!el || !el.getBoundingClientRect) return false;
    if (inDettagliChiusi(el)) return false;
    const stile = getComputedStyle(el);
    if (stile.display === 'none' || stile.visibility === 'hidden' || Number(stile.opacity) < 0.05) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const nascostoAccessibilita = (el) => !!(el.closest && el.closest('[hidden],[inert],[aria-hidden="true"]'));
  const disabilitato = (el) => !!(el.closest && el.closest(':disabled,[aria-disabled="true"]'));
  const pulisci = (testo) => String(testo || '').replace(/\s+/g, ' ').trim();

  const nomeAccessibile = (el) => {
    const aria = pulisci(el.getAttribute('aria-label'));
    if (aria) return aria;
    const rif = pulisci(el.getAttribute('aria-labelledby'));
    if (rif) {
      const testo = rif.split(/\s+/).map((id) => document.getElementById(id))
        .filter(Boolean).map((n) => pulisci(n.textContent)).join(' ').trim();
      if (testo) return testo;
    }
    if (el.tagName === 'IMG') return pulisci(el.getAttribute('alt'));
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      if (tag === 'INPUT' && ['submit', 'button', 'reset'].includes(el.type) && pulisci(el.value)) return pulisci(el.value);
      if (el.id) {
        const etichetta = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
        if (etichetta && pulisci(etichetta.textContent)) return pulisci(etichetta.textContent);
      }
      const contenitore = el.closest('label');
      if (contenitore && pulisci(contenitore.textContent)) return pulisci(contenitore.textContent);
    }
    let alternativi = '';
    el.querySelectorAll('img[alt]').forEach((img) => { alternativi += ' ' + pulisci(img.getAttribute('alt')); });
    const testo = pulisci(el.textContent);
    if (testo || pulisci(alternativi)) return pulisci(testo + ' ' + alternativi);
    const titolo = pulisci(el.getAttribute('title'));
    if (titolo) return titolo;
    return '';
  };

  // html-has-lang, document-title
  const lingua = document.documentElement.getAttribute('lang');
  if (!lingua || !lingua.trim()) aggiungi(violazioni, 'html-has-lang', document.documentElement, 'lang mancante');
  if (!document.title || !document.title.trim()) aggiungi(violazioni, 'document-title', document.documentElement, 'titolo mancante');

  // duplicate-id
  const contaId = new Map();
  document.querySelectorAll('[id]').forEach((el) => {
    const id = el.id;
    contaId.set(id, (contaId.get(id) || 0) + 1);
  });
  contaId.forEach((conta, id) => {
    if (conta > 1) aggiungi(violazioni, 'duplicate-id', document.getElementById(id), id + ' compare ' + conta + ' volte');
  });

  // aria-valid-attr-value: riferimenti a id esistenti
  ['aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns', 'aria-activedescendant'].forEach((attr) => {
    document.querySelectorAll('[' + attr + ']').forEach((el) => {
      if (nascostoAccessibilita(el) || !visibile(el)) return;
      const valore = pulisci(el.getAttribute(attr));
      if (!valore) return;
      valore.split(/\s+/).forEach((id) => {
        if (!document.getElementById(id)) {
          aggiungi(violazioni, 'aria-valid-attr-value', el, attr + '="' + valore + '" non trova #' + id);
        }
      });
    });
  });

  // tabindex positivo
  document.querySelectorAll('[tabindex]').forEach((el) => {
    const tabindex = Number(el.getAttribute('tabindex'));
    if (Number.isFinite(tabindex) && tabindex > 0) {
      aggiungi(violazioni, 'tabindex', el, 'tabindex=' + tabindex);
    }
  });

  // image-alt
  document.querySelectorAll('img').forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    if (!el.hasAttribute('alt')) aggiungi(violazioni, 'image-alt', el, el.getAttribute('src') || '');
  });
  document.querySelectorAll('[role="img"]').forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    if (!nomeAccessibile(el)) aggiungi(violazioni, 'image-alt', el, 'role=img senza nome');
  });

  // button-name / link-name / role interattivi
  const interattivi = 'a[href],button,summary,[role="button"],[role="link"],[role="tab"],[role="checkbox"],[role="switch"],[role="menuitem"],[role="option"],[role="radio"]';
  document.querySelectorAll(interattivi).forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    const nome = nomeAccessibile(el);
    if (!nome) {
      const regola = el.tagName === 'A' ? 'link-name' : (el.tagName === 'BUTTON' || el.tagName === 'SUMMARY') ? 'button-name' : 'button-name';
      aggiungi(violazioni, regola, el, 'nome accessibile vuoto');
    }
  });

  // label: campi modulo con etichetta
  const campi = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]),select,textarea';
  document.querySelectorAll(campi).forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    if (!nomeAccessibile(el)) aggiungi(violazioni, 'label', el, 'campo senza etichetta');
  });

  // dialoghi: nome accessibile
  document.querySelectorAll('[role="dialog"],[role="alertdialog"]').forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    if (!nomeAccessibile(el)) aggiungi(violazioni, 'aria-dialog-name', el, 'dialogo senza nome');
  });

  // intestazioni vuote
  document.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]').forEach((el) => {
    if (nascostoAccessibilita(el) || !visibile(el)) return;
    if (!nomeAccessibile(el)) aggiungi(violazioni, 'empty-heading', el, 'intestazione vuota');
  });

  // aria-hidden-focus: discendenti focalizzabili dentro aria-hidden non inerte
  document.querySelectorAll('[aria-hidden="true"]').forEach((contenitore) => {
    if (contenitore.closest('[inert]')) return;
    const focalizzabili = contenitore.querySelectorAll(
      'a[href],button,input:not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"]),[contenteditable="true"]'
    );
    focalizzabili.forEach((el) => {
      if (disabilitato(el) || el.closest('[inert]') || el.closest('[hidden]')) return;
      if (Number(el.getAttribute('tabindex')) < 0) return;
      if (!visibile(el)) return;
      aggiungi(violazioni, 'aria-hidden-focus', el, 'focalizzabile dentro aria-hidden="true"');
    });
  });

  // colore: calcolo contrasto WCAG
  const colore = (testo) => {
    const match = String(testo || '').match(/rgba?\(([^)]+)\)/);
    if (!match) return null;
    const parti = match[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    if (parti.length < 3 || parti.some((n) => !Number.isFinite(n))) return null;
    return [parti[0], parti[1], parti[2], parti.length >= 4 ? parti[3] : 1];
  };
  const mescola = (sopra, sotto) => {
    const a = sopra[3];
    return [
      sopra[0] * a + sotto[0] * (1 - a),
      sopra[1] * a + sotto[1] * (1 - a),
      sopra[2] * a + sotto[2] * (1 - a),
      1
    ];
  };
  const luminanza = (c) => {
    const v = c.slice(0, 3).map((n) => {
      const s = n / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const contrasto = (a, b) => {
    const l1 = luminanza(a), l2 = luminanza(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  const sfondoDi = (el) => {
    const strati = [];
    let nodo = el;
    while (nodo && nodo.nodeType === 1) {
      const stile = getComputedStyle(nodo);
      if (stile.backgroundImage && stile.backgroundImage !== 'none') return null;
      const c = colore(stile.backgroundColor);
      if (c && c[3] > 0) strati.push(c);
      nodo = nodo.parentElement;
    }
    let base = [255, 255, 255, 1];
    strati.reverse().forEach((s) => { base = mescola(s, base); });
    return base;
  };

  if (document.body) {
    const tutti = document.body.querySelectorAll('*');
    tutti.forEach((el) => {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'svg', 'SVG', 'canvas', 'CANVAS', 'OPTION', 'HEAD'].includes(el.tagName)) return;
      if (!el.childNodes || !el.childNodes.length) return;
      let testoDiretto = '';
      el.childNodes.forEach((nodo) => {
        if (nodo.nodeType === 3) testoDiretto += nodo.nodeValue;
      });
      if (!pulisci(testoDiretto)) return;
      if (nascostoAccessibilita(el) || disabilitato(el)) return;
      if (el.closest('[hidden]')) return;
      const stile = getComputedStyle(el);
      if (stile.display === 'none' || stile.visibility === 'hidden' || stile.visibility === 'collapse') return;
      if (Number(stile.opacity) < 0.9) return;
      let opacita = 1;
      let antenato = el;
      while (antenato && antenato.nodeType === 1) {
        opacita *= Number(getComputedStyle(antenato).opacity);
        antenato = antenato.parentElement;
      }
      if (opacita < 0.5) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return;
      // Nascondere visivamente ma non ai lettori di schermo: non serve il contrasto.
      if (stile.clip === 'rect(0px, 0px, 0px, 0px)' || stile.clipPath === 'inset(50%)') return;
      const testo = colore(stile.color);
      if (!testo || testo[3] <= 0.05) return;
      const sfondo = sfondoDi(el);
      if (!sfondo) return;
      const primoPiano = testo[3] < 1 ? mescola(testo, sfondo) : testo;
      const rapporto = contrasto(primoPiano, sfondo);
      const peso = Number(stile.fontWeight) || (stile.fontWeight === 'bold' ? 700 : 400);
      const px = parseFloat(stile.fontSize) || 16;
      const grande = px >= 24 || (px >= 18.66 && peso >= 700);
      const minimo = grande ? 3 : 4.5;
      if (rapporto + 0.01 < minimo) {
        aggiungi(violazioni, 'color-contrast', el,
          'rapporto ' + rapporto.toFixed(2) + ' < ' + minimo + ' per «' + pulisci(testoDiretto).slice(0, 40) + '»');
      }
    });
  }

  // layout: overflow orizzontale del documento
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 1) {
    layout.push({ regola: 'overflow-documento', elemento: 'html', dettaglio: doc.scrollWidth + ' > ' + doc.clientWidth });
  }

  // contenitori principali senza scroll orizzontale
  const contenitori = ['#sheet-corpo', '.drawer.aperto .drawer-corpo', '.impostazioni:not([hidden]) .impostazioni-corpo', 'main'];
  contenitori.forEach((selettore) => {
    document.querySelectorAll(selettore).forEach((el) => {
      if (!visibile(el) || nascostoAccessibilita(el)) return;
      const stile = getComputedStyle(el);
      if (stile.overflowX === 'auto' || stile.overflowX === 'scroll') return;
      if (el.scrollWidth > el.clientWidth + 1) {
        layout.push({ regola: 'overflow-contenitore', elemento: selettore, dettaglio: el.scrollWidth + ' > ' + el.clientWidth });
      }
    });
  });

  // dialoghi visibili dentro il viewport
  document.querySelectorAll('[role="dialog"],[role="alertdialog"]').forEach((el) => {
    if (!visibile(el) || nascostoAccessibilita(el)) return;
    const r = el.getBoundingClientRect();
    if (r.left < -2 || r.top < -2 || r.right > window.innerWidth + 2 || (r.bottom > window.innerHeight + 2 && getComputedStyle(el).position !== 'fixed' && r.height <= window.innerHeight + 2)) {
      const fuori = r.left < -2 || r.top < -2 || r.right > window.innerWidth + 2 || r.bottom > window.innerHeight + 2;
      if (fuori && (r.left < -2 || r.right > window.innerWidth + 2 || r.top < -2)) {
        layout.push({ regola: 'dialogo-fuori-viewport', elemento: '#' + (el.id || el.getAttribute('role')), dettaglio: JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), vw: window.innerWidth, vh: window.innerHeight }) });
      }
    }
  });

  // elementi interattivi: fuori schermo o coperti (solo quelli visibili e non inerti)
  const haScrollOrizzontale = (el) => {
    let nodo = el.parentElement;
    while (nodo && nodo !== document.body) {
      const s = getComputedStyle(nodo);
      if (s.overflowX === 'auto' || s.overflowX === 'scroll') return true;
      nodo = nodo.parentElement;
    }
    return false;
  };
  const selettoreInterattivi = 'a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"],[role="tab"],[tabindex]:not([tabindex="-1"])';
  document.querySelectorAll(selettoreInterattivi).forEach((el) => {
    if (el.tagName === 'CANVAS') return;
    // I marker della mappa sono contenuto della mappa come il canvas: si
    // spostano con mappa e zoom e possono stare sotto la scheda o i comandi
    // flottanti (per esempio mentre la mappa è in attesa).
    if (el.closest('.maplibregl-marker')) return;
    if (nascostoAccessibilita(el) || !visibile(el) || disabilitato(el)) return;
    if (el.closest('[hidden]')) return;
    const stile = getComputedStyle(el);
    if (stile.pointerEvents === 'none') return;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    if (haScrollOrizzontale(el)) return;
    if (r.right <= 1 || r.left >= window.innerWidth - 1) {
      layout.push({ regola: 'interattivo-fuori-viewport', elemento: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '.' + String(el.className || '').split(/\s+/)[0]), dettaglio: 'x=' + Math.round(r.left) + '..' + Math.round(r.right) });
      return;
    }
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) return;
    const colpito = document.elementFromPoint(cx, cy);
    if (!colpito) return;
    const stessaEtichetta = el.closest('label') && colpito.closest('label') === el.closest('label');
    if (colpito === el || el.contains(colpito) || colpito.contains(el) || stessaEtichetta) return;
    // Un controllo dentro un contenitore cliccabile più ampio (es. riga con
    // data-azione) resta raggiungibile: verifica se il clic lo contiene.
    const azione = el.closest('[data-azione],[data-viaggio],[data-rimuovi-viaggio]');
    if (azione && (azione === colpito || azione.contains(colpito) || colpito.contains(azione))) return;
    layout.push({
      regola: 'interattivo-coperto',
      elemento: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '.' + String(el.className || '').split(/\s+/)[0]),
      dettaglio: 'coperto da ' + colpito.tagName.toLowerCase() + (colpito.id ? '#' + colpito.id : '.' + String(colpito.className || '').split(/\s+/)[0])
    });
  });

  return { violazioni, layout };
}

function riepilogo(problemi, contesto) {
  const righe = [];
  (problemi.violazioni || []).forEach((v) => righe.push(contesto + ' [accessibilita] ' + v.regola + ' ' + v.elemento + ': ' + v.dettaglio));
  (problemi.layout || []).forEach((v) => righe.push(contesto + ' [layout] ' + v.regola + ' ' + v.elemento + ': ' + v.dettaglio));
  return righe.join('\n');
}

async function verificaAccessibilita(page, contesto) {
  const problemi = await page.evaluate(controlliPagina);
  expect(problemi.violazioni, 'Violazioni di accessibilità in ' + contesto + ':\n' + riepilogo(problemi, contesto)).toEqual([]);
  expect(problemi.layout, 'Problemi di layout in ' + contesto + ':\n' + riepilogo(problemi, contesto)).toEqual([]);
  return problemi;
}

module.exports = { controlliPagina, verificaAccessibilita };
