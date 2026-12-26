/** Liest und schreibt CSV, so wie Tabellenprogramme es wirklich speichern. */

/** Ein Fehler, den die Person am Bildschirm lesen soll, in beiden Sprachen. */
export class Hinweis extends Error {
  constructor(de, en) {
    super(de);
    this.texte = [de, en];
  }
}

/** Erkennt UTF-8, UTF-16 und Windows-1252, dazu Semikolon, Komma oder Tabulator. */
export function liesCsv(bytes) {
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    throw new Hinweis('Das ist eine Excel-Datei. Speichere sie in Excel als CSV und wähle dann die CSV-Datei.', 'This is an Excel file. Save it as CSV in Excel, then choose the CSV file.');
  }
  let text;
  if (bytes[0] === 0xff && bytes[1] === 0xfe) text = new TextDecoder('utf-16le').decode(bytes);
  else {
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      text = new TextDecoder('windows-1252').decode(bytes);
    }
  }
  if (text.includes('\0')) throw new Hinweis('Das ist keine CSV-Datei.', 'This is not a CSV file.');
  text = text.replace(/^sep=.\r?\n/i, '');
  const anfang = text.split(/\r?\n/, 20).join('\n').replace(/"[^"]*"/g, '');
  const trenner = [';', ',', '\t'].map((z) => [anfang.split(z).length, z]).sort((a, b) => b[0] - a[0])[0][1];
  const zeilen = zerlege(text, trenner).map((zeile) => zeile.map((zelle) => zelle.replace(/^'(?=[=+\-@])/, '').trim()));
  // Über der Tabelle steht oft noch ein Titel: der Kopf ist die erste Zeile mit mindestens zwei Zellen.
  const kopfzeile = zeilen.findIndex((zeile) => zeile.filter(Boolean).length > 1);
  if (kopfzeile < 0) throw new Hinweis('In der Datei stehen keine Spalten.', 'There are no columns in this file.');
  const gefuellt = zeilen.map((zeile, i) => ({ zeile, nummer: i + 1 })).slice(kopfzeile + 1).filter(({ zeile }) => zeile.some(Boolean));
  // `nummern` sind die Zeilennummern, wie sie links in der Tabelle stehen.
  return { kopf: zeilen[kopfzeile], zeilen: gefuellt.map((z) => z.zeile), nummern: gefuellt.map((z) => z.nummer) };
}

function zerlege(text, trenner) {
  const zeilen = [];
  let zeile = [];
  let zelle = '';
  let inText = false;
  for (let i = 0; i < text.length; i++) {
    const z = text[i];
    if (inText) {
      if (z !== '"') zelle += z;
      else if (text[i + 1] === '"') zelle += text[++i];
      else inText = false;
    } else if (z === '"' && zelle.trim() === '') {
      zelle = '';
      inText = true;
    } else if (z === trenner) {
      zeile.push(zelle);
      zelle = '';
    } else if (z === '\n') {
      zeilen.push([...zeile, zelle]);
      zeile = [];
      zelle = '';
    } else if (z !== '\r') zelle += z;
  }
  if (zelle || zeile.length) zeilen.push([...zeile, zelle]);
  return zeilen;
}

/** Schreibt CSV für Excel. Ein Apostroph davor verhindert, dass Excel eine Zelle als Formel ausführt. */
export function schreibeCsv(kopf, zeilen) {
  const zelle = (wert) => {
    let text = wert == null ? '' : String(wert);
    if (typeof wert === 'string' && /^[=+\-@\t]/.test(text)) text = `'${text}`;
    return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return `\ufeff${[kopf, ...zeilen].map((zeile) => zeile.map(zelle).join(';')).join('\r\n')}\r\n`;
}

/** "1.234,50 €", "1,234.50" und "1234.5" ergeben dieselbe Zahl. Genau drei Ziffern nach dem Zeichen sind Tausender. */
export function liesZahl(text) {
  let zahl = text.replace(/[^\d.,\-]/g, '').replace(/^(.+)-$/, '-$1');
  const letztes = Math.max(zahl.lastIndexOf('.'), zahl.lastIndexOf(','));
  const nachkomma = letztes < 0 ? 0 : zahl.length - letztes - 1;
  const gemischt = zahl.includes('.') && zahl.includes(',');
  if (letztes >= 0 && (nachkomma !== 3 || gemischt) && zahl.split(zahl[letztes]).length === 2) {
    zahl = `${zahl.slice(0, letztes).replace(/[.,]/g, '')}.${zahl.slice(letztes + 1)}`;
  } else zahl = zahl.replace(/[.,]/g, '');
  return /^-?\d+(\.\d*)?$/.test(zahl) ? Number(zahl) : null;
}

/** "7.6.2027", "07/06/27" und "2027-06-07" ergeben "2027-06-07". Der Tag steht vor dem Monat. */
export function liesDatum(text) {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(text);
  const lokal = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})\b/.exec(text);
  if (!iso && !lokal) return null;
  let [jahr, monat, tag] = iso ? iso.slice(1).map(Number) : [lokal[3], lokal[2], lokal[1]].map(Number);
  if (jahr < 100) jahr += 2000;
  if (monat > 12 && tag <= 12) [monat, tag] = [tag, monat];
  const datum = new Date(Date.UTC(jahr, monat - 1, tag));
  return datum.getUTCMonth() === monat - 1 && datum.getUTCDate() === tag ? datum.toISOString().slice(0, 10) : null;
}
