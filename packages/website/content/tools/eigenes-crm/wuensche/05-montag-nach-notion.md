# Montagsseite nach Notion
> Leg die Montagsseite in Notion ab, sobald ich sie freigegeben habe.

## Worauf es ankommt
- Den Text liefert `alsText` in `seiten/montag.mjs`. Ein Knopf auf der Seite legt ihn in Notion ab, von allein passiert nichts.
- Leg in Notion eine interne Verbindung an, die nur Inhalte einfügen darf, und gib ihr genau eine Seite frei. Ohne diese Freigabe sieht sie nichts.
- Der Schlüssel kommt als `NOTION_TOKEN` in `.env`. Er kann ablaufen, Notion warnt die Inhaber der Verbindung vorher.
- Zweimal gedrückt darf nicht zwei Seiten ergeben: Die App merkt sich, welche Woche schon abgelegt ist.

## So siehst du, dass es geht
- Du drückst den Knopf, und in Notion liegt eine Seite mit denselben Sätzen und Zahlen. Beim zweiten Mal führt der Knopf dorthin.

## Nachlesen
- [Seite anlegen](https://developers.notion.com/reference/post-page) und [Interne Verbindungen](https://developers.notion.com/guides/connections-and-tokens/internal-connections), geprüft am 26. Dezember 2026
---
# Monday page to Notion
> Put the Monday page into Notion once I have approved it.

## What matters
- `alsText` in `seiten/montag.mjs` supplies the text. A button on the page puts it into Notion, nothing happens by itself.
- Create an internal connection in Notion that may only insert content, and give it access to exactly one page. Without that access it sees nothing.
- The key goes into `.env` as `NOTION_TOKEN`. It can expire, and Notion warns the owners of the connection first.
- Pressing twice must not create two pages: the app remembers which week is already there.

## How to see that it works
- You press the button and Notion has a page with the same sentences and numbers. The second time, the button leads there.

## Read more
- [Create a page](https://developers.notion.com/reference/post-page) and [Internal connections](https://developers.notion.com/guides/connections-and-tokens/internal-connections), checked on 26 December 2026
