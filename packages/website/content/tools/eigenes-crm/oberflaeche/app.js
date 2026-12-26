/** Kleine Helfer im Browser. Ohne sie geht alles außer Einlesen und Kopieren auch, nur mit mehr Klicks. */
document.documentElement.classList.add('mit-skript');
const englisch = document.documentElement.lang === 'en';
const bewegt = document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Bricht der Browser das Gleiten zwischen zwei Seiten ab, ist das kein Fehler.
for (const art of ['pageswap', 'pagereveal']) addEventListener(art, ({ viewTransition }) => {
  viewTransition?.ready.catch(() => {});
  viewTransition?.finished.catch(() => {});
});

function melde(text) {
  document.getElementById('meldung').textContent = text;
}

/** Holt eine Seite und tauscht nur einen Teil aus. Zeilen und Karten gleiten an ihren neuen Platz. */
async function tausche(id, adresse, optionen) {
  const antwort = await fetch(adresse, optionen);
  const neu = new DOMParser().parseFromString(await antwort.text(), 'text/html');
  const ziel = neu.getElementById(id) ? id : 'inhalt'; // eine Fehlerseite hat nur den ganzen Inhalt
  const setze = () => document.getElementById(ziel).replaceWith(neu.getElementById(ziel));
  if (bewegt) await document.startViewTransition(setze).updateCallbackDone;
  else setze();
  return antwort;
}

document.querySelector('.menue').addEventListener('click', ({ currentTarget }) => {
  currentTarget.setAttribute('aria-expanded', currentTarget.getAttribute('aria-expanded') !== 'true');
});

// Suche und Filter: das Ergebnis erscheint beim Tippen.
let warten;
let letzte = 0;
function suche(formular) {
  const adresse = `?${new URLSearchParams(new FormData(formular))}`;
  const nummer = (letzte += 1);
  clearTimeout(warten);
  warten = setTimeout(async () => {
    if (nummer !== letzte) return;
    await tausche('treffer', adresse);
    history.replaceState(null, '', adresse);
  }, 150);
}
document.addEventListener('input', ({ target }) => target.closest('[data-suche]') && suche(target.closest('form')));
document.addEventListener('submit', (ereignis) => {
  if (!ereignis.target.matches('[data-suche]')) return;
  ereignis.preventDefault();
  suche(ereignis.target);
});

// Angebote verschieben: mit der Maus oder mit den Pfeiltasten.
const STAENDE = ['draft', 'sent', 'followed', 'won', 'lost'];
async function verschiebe(id, stage) {
  await tausche('treffer', '/angebote/verschieben', { method: 'POST', body: new URLSearchParams({ id, stage }) });
  const karte = document.getElementById(`angebot-${id}`);
  karte?.focus();
  const spalte = document.getElementById(`stand-${stage}`)?.firstChild.textContent;
  if (karte && spalte) melde(`${karte.querySelector('.name').textContent}: ${spalte}`);
}
document.addEventListener('keydown', (ereignis) => {
  const schritt = { ArrowLeft: -1, ArrowRight: 1 }[ereignis.key];
  if (!schritt || !ereignis.target.matches('.karte')) return;
  const ziel = STAENDE[STAENDE.indexOf(ereignis.target.dataset.stand) + schritt];
  ereignis.preventDefault();
  if (ziel) verschiebe(ereignis.target.dataset.id, ziel);
});
document.addEventListener('dragstart', (ereignis) => {
  if (ereignis.target.matches?.('.karte')) ereignis.dataTransfer.setData('text/x-angebot', ereignis.target.dataset.id);
});
document.addEventListener('dragover', (ereignis) => {
  const spalte = ereignis.target.closest?.('.stand');
  document.querySelectorAll('.stand.ziel').forEach((s) => s !== spalte && s.classList.remove('ziel'));
  if (!spalte || !ereignis.dataTransfer.types.includes('text/x-angebot')) return;
  ereignis.preventDefault();
  spalte.classList.add('ziel');
});
document.addEventListener('dragend', () => document.querySelectorAll('.stand.ziel').forEach((s) => s.classList.remove('ziel')));
document.addEventListener('drop', (ereignis) => {
  const spalte = ereignis.target.closest?.('.stand');
  const id = ereignis.dataTransfer.getData('text/x-angebot');
  if (!spalte || !id) return;
  ereignis.preventDefault();
  if (document.getElementById(`angebot-${id}`)?.dataset.stand !== spalte.dataset.stand) verschiebe(id, spalte.dataset.stand);
});

// Das offene Menü schließt sich mit Escape und bei einem Klick daneben.
for (const art of ['click', 'keyup']) {
  document.addEventListener(art, ({ key, target }) => {
    const menue = document.querySelector('.karte details[open]');
    if (menue && (key ? key === 'Escape' : !menue.contains(target))) menue.open = false;
  });
}

// Mail-Entwurf: der Link nimmt den Text mit, wie er gerade im Feld steht. Verschickt wird im Mailprogramm.
document.addEventListener('click', ({ target }) => {
  const link = target.closest('[data-mailto]');
  if (!link) return;
  const formular = link.closest('form');
  const teil = (name) => encodeURIComponent(formular.elements[name].value.replace(/\r?\n/g, '\r\n'));
  link.href = `mailto:${encodeURIComponent(formular.dataset.mail).replace('%40', '@')}?subject=${teil('betreff')}&body=${teil('text')}`;
});

document.addEventListener('click', async ({ target }) => {
  const knopf = target.closest('[data-kopiere]');
  if (!knopf) return;
  await navigator.clipboard.writeText(document.getElementById(knopf.dataset.kopiere).textContent);
  melde(englisch ? 'Copied' : 'Kopiert');
});

// Einlesen: die Datei geht unverändert an die App auf diesem Computer.
document.querySelector('[data-hochladen]')?.addEventListener('submit', async (ereignis) => {
  ereignis.preventDefault();
  const { liste, datei } = ereignis.target.elements;
  const antwort = await tausche('inhalt', `/eigene-daten/hochladen?${new URLSearchParams({ liste: liste.value, name: datei.files[0].name })}`, { method: 'POST', body: datei.files[0] });
  if (antwort.ok) history.pushState(null, '', antwort.url);
  window.scrollTo(0, 0);
});
addEventListener('popstate', () => location.reload());

// Ändert Claude gerade eine Seite, zeigt der Browser sie von selbst neu. Angefangene Eingaben bleiben stehen.
let getippt = false;
document.addEventListener('input', () => (getippt = true));
setInterval(async () => {
  if (document.hidden || getippt || document.querySelector('details[open]')) return;
  const stand = await fetch('/stand').then((r) => r.text(), () => null);
  if (stand && stand !== document.documentElement.dataset.stand) location.replace(location.href);
}, 2000);
