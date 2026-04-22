# Desktop Task Sticker (Outlook Drop-in)

Minimalistična namizna aplikacija (Electron), ki je vedno odprta na namizju kot “nalepka” za opravila.

## Funkcionalnosti

- Vedno na vrhu (`always on top`) in prisotna na vseh delovnih površinah.
- Moderen, minimalističen videz.
- Dodajanje opravila:
  - ročno,
  - z **drag & drop** e-pošte (besedilo ali datoteka).
- Ko spustiš Outlook mail v aplikacijo, se samodejno ustvari opravilo (naslov + kratek povzetek).
- Označevanje opravila kot narejeno in brisanje.
- Lokalna hramba (ostane po ponovnem zagonu aplikacije).

## Hiter zagon

1. Namesti Node.js (18+ priporočeno).
2. V mapi projekta zaženi:

```bash
npm install
npm start
```

## Gradnja namestitvenega paketa (Windows)

```bash
npm run dist
```

To ustvari `.exe` installer v mapi `dist/`.

## Opomba za Outlook drag&drop

Outlook lahko ob povleci-spusti posreduje različne formate (tekst, datoteka `.msg`, ipd.).
Aplikacija poskusi izluščiti uporabni naslov iz:
- zadeve (`Subject:`),
- prve vrstice,
- imena datoteke.

Če format ni podprt, bo vseeno ustvarila opravilo iz razpoložljivega besedila.
