/** Was auf jeder Seite gleich ist: Firma, Seitennamen, Sprache. */
import { html } from './html.mjs';

export function rahmen({ t, sprache, firma, beispiel, heute, wochentag, stand, seiten, name, url, datei }, inhalt) {
  const wechsel = (ziel) => {
    const adresse = new URLSearchParams(url.searchParams);
    adresse.set('sprache', ziel);
    return `?${adresse}`;
  };
  const aktuell = seiten.get(name)?.seite;
  return html`<!doctype html>
<html lang="${sprache}" data-stand="${stand}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${aktuell ? `${t(...aktuell.titel)}, ` : ''}${firma ?? 'CRM'}</title>
<link rel="icon" href="/oberflaeche/zeichen.svg">
<link rel="stylesheet" href="/oberflaeche/app.css">
<script src="/oberflaeche/app.js" type="module"></script>
</head>
<body>
<a class="sprung" href="#inhalt">${t('Zum Inhalt', 'Skip to content')}</a>
<header>
  <div class="kopf">
    <p class="firma">${firma ?? t('Unser CRM', 'Our CRM')}</p>
    <p class="tag">${wochentag(heute)}${beispiel && html`. ${t('Firma und Daten sind erfunden.', 'The company and its data are invented.')}`}${datei.endsWith('beispiel.sqlite') && html` <strong>${t('Probelauf', 'Trial run')}</strong>`}</p>
    <p class="sprachen">
      <a href="${wechsel('de')}" lang="de" hreflang="de"${sprache === 'de' && html` aria-current="true"`} aria-label="Deutsch">DE</a>
      <a href="${wechsel('en')}" lang="en" hreflang="en"${sprache === 'en' && html` aria-current="true"`} aria-label="English">EN</a>
    </p>
    <button class="menue" type="button" aria-expanded="false" aria-controls="seiten">${t('Menü', 'Menu')}</button>
  </div>
  <nav id="seiten" aria-label="${t('Seiten', 'Pages')}">
    ${[...seiten].map(([id, { seite }]) => html`<a href="/${id}"${seite.platz >= 90 && html` class="rechts"`}${id === name && html` aria-current="page"`}>${t(...seite.titel)}</a>`)}
  </nav>
</header>
<main id="inhalt" tabindex="-1">
${inhalt}
</main>
<p id="meldung" role="status"></p>
</body>
</html>`;
}
