/**
 * The look of the kit's pages: the site's colours on A4. The same rules style
 * the files (from a <style> element) and the previews on the page (inside a
 * shadow root), so every rule starts at `.sheet` and widths are container
 * queries. System fonts stand in where Figtree is not installed.
 */
export const PAGE_CSS = `
.sheet{--ground:#ffb38a;box-sizing:border-box;container-type:inline-size;width:100%;max-width:62rem;margin:0 auto;padding:clamp(1rem,4vw,3rem);background:#fff;color:#121212;font:400 17px/1.5 Figtree,"Segoe UI",system-ui,-apple-system,Arial,sans-serif;text-align:left;overflow-wrap:break-word;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet *{box-sizing:border-box}
.sheet[data-ground=sky]{--ground:#a9ddfc}
.sheet[data-ground=pink]{--ground:#ffb8c8}
.sheet[data-ground=acid]{--ground:#ddf45a}
.sheet header{background:var(--ground);padding:1.75em 1.6em 1.5em;margin:0 0 1.8em}
.sheet h1,.sheet h2,.sheet h3{font-family:"Familjen Grotesk",Figtree,"Segoe UI",system-ui,-apple-system,Arial,sans-serif;font-weight:600;text-wrap:balance;margin:0;break-after:avoid}
.sheet h1{font-size:2.35em;line-height:1.05;letter-spacing:-.018em;max-width:22ch}
.sheet h2{font-size:1.5em;line-height:1.15;letter-spacing:-.01em;margin:1.7em 0 .6em}
.sheet h3{font-size:1.15em;line-height:1.25}
.sheet p{margin:0 0 .75em;max-width:68ch;text-wrap:pretty}
.sheet header p{margin:.8em 0 0;font-size:1.06em}
.sheet a{color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
.sheet a:hover{text-decoration-thickness:3px}
.sheet a:focus-visible{outline:3px solid #121212;outline-offset:2px}
.sheet ol,.sheet ul{margin:0 0 .75em;padding:0 0 0 1.4em;max-width:68ch}
.sheet li{margin:0 0 .4em;padding-left:.2em;break-inside:avoid}
.sheet table{width:100%;border-collapse:collapse;margin:0 0 .9em;font-size:.94em;line-height:1.38;font-variant-numeric:tabular-nums}
.sheet th,.sheet td{text-align:left;vertical-align:top;padding:.5em .8em .5em 0;border-bottom:1px solid #121212;font-weight:400}
.sheet th:last-child,.sheet td:last-child{padding-right:0}
.sheet thead th,.sheet tbody th{font-weight:700}
.sheet tr{break-inside:avoid}
.sheet small{display:block;font-size:.94em;color:#4f4640}
.sheet .blanks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4em 1.4em;margin:0 0 .4em}
.sheet .blank{display:flex;align-items:flex-end;gap:.6em;min-height:2.5em}
.sheet .blank::after{content:"";flex:1;min-width:3em;border-bottom:1px solid #121212;margin-bottom:.25em}
.sheet .block{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.1fr);gap:.3em 1.6em;padding:.9em 0 .95em;border-top:1px solid #121212;break-inside:avoid}
.sheet .blocks{border-bottom:1px solid #121212;margin:0 0 1em}
.sheet .block>:last-child>:last-child{margin-bottom:0}
.sheet .block>h3{break-after:auto}
.sheet .block p{margin-bottom:.45em}
.sheet dl{display:grid;grid-template-columns:8.6em minmax(0,1fr);gap:.3em 1em;margin:0}
.sheet dt{font-weight:700}
.sheet dd{margin:0}
.sheet .note{background:#ffb8c8;padding:.75em 1em;margin:0 0 .9em}
.sheet .note p{max-width:none;margin:0}
.sheet .note p+p{margin-top:.4em}
.sheet .row{height:2.6em}
.sheet .num,.sheet .file{white-space:nowrap}
.sheet td,.sheet dd{overflow-wrap:anywhere}
.sheet .aside{color:#4f4640}
.sheet .foot{margin:2em 0 0;color:#4f4640;font-size:.92em;max-width:none}
.sheet .keep{break-inside:avoid}
.sheet pre{margin:0;font:400 .88em/1.55 "Geist Mono",ui-monospace,Consolas,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.sheet .grid{font-size:.8em;line-height:1.35;min-width:60em}
.sheet .grid th,.sheet .grid td{border:1px solid #b9b3a8;padding:.45em .55em;overflow-wrap:break-word}
.sheet .grid th{background:#f3f2ee}
.sheet .scroll{overflow-x:auto}
@container (max-width:38rem){
.sheet h1{font-size:2em}
.sheet header{padding:1.3em 1.1em}
.sheet .blanks,.sheet .block{grid-template-columns:minmax(0,1fr)}
.sheet .stack,.sheet .stack tbody,.sheet .stack tr,.sheet .stack td,.sheet .stack tbody th{display:block}
.sheet .stack thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
.sheet .stack tr{border-bottom:1px solid #121212;padding:.6em 0}
.sheet .stack td,.sheet .stack tbody th{border:0;padding:.1em 0}
.sheet .stack td[data-label]::before{content:attr(data-label) ": ";color:#4f4640}
.sheet .stack td:empty{display:none}
}
@container (max-width:26rem){
.sheet dl{grid-template-columns:minmax(0,1fr);gap:0}
.sheet dd{margin:0 0 .5em}
}
`;

/**
 * Sizes on A4, for the printed file and for the small preview. The plan has to
 * fit on one sheet, so it is set smaller, and smaller again with many steps.
 */
const paper = (sheet: string) => `
${sheet}{font-size:13.6px;max-width:none}
${sheet} p,${sheet} ol,${sheet} ul{max-width:82ch}
${sheet} header{margin-bottom:1.5em}
${sheet} h2{margin:1.4em 0 .5em}
${sheet}[data-fit]{font-size:12.2px;line-height:1.4}
${sheet}[data-fit=many]{font-size:10.9px}
${sheet}[data-fit] header{padding:1.3em 1.6em 1.2em;margin-bottom:1em}
${sheet}[data-fit] h2{margin:1.15em 0 .3em}
${sheet}[data-fit] td,${sheet}[data-fit] th{padding-top:.36em;padding-bottom:.36em}
${sheet}[data-fit] p,${sheet}[data-fit] ul{max-width:none;margin-bottom:.5em}
${sheet}[data-fit] li{margin-bottom:.15em}
${sheet}[data-fit] .note p{margin:0}
${sheet}[data-fit] .foot{margin-top:1em}
`;

export const PRINT_CSS = `
@page{size:A4;margin:13mm 14mm}
@media print{${paper(".sheet")}.sheet{padding:0}.sheet a{font-weight:400}}
`;

export const PREVIEW_CSS = `:host{display:block}${paper(".sheet")}.sheet{padding:13mm 14mm}`;
export const READING_CSS = `:host{display:block}.sheet{margin:0}`;

export const FILE_CSS = `body{margin:0;background:#fff}${PAGE_CSS}${PRINT_CSS}`;
