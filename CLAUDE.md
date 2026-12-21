# Markus portfolio – hemsida

Personlig portfolio för foto och film (Markus Fredriksson). Markus skriver på svenska, kort och slarvigt – svara på svenska, enkelt.

## Struktur
- `template.html` – själva sidan (HTML, CSS, JS). **Redigera här**, aldrig i `index.html`.
- `layout.json` – styr innehållet: omslagsbild, kategorier (stor bild, två små, rader), filmer, bildtexter och `visas_inte`.
- `build.py` – bygger `index.html` (lätt, ca 0,1 MB) från `template.html` + `layout.json`. Bilderna laddas som egna filer: `img/p/t` (små) och `img/p/f` (stora).
- `update.py` – läser bildmapparna i `../` (Markus hemsida), gör webbversioner av nya bilder till `img/p/`, skriver `active.json` och kör `build.py`.
- `img/me.jpg` – profilbilden (Kyoto).
- `../katalog-forslag/` – gamla designförslag, inte publicerade. Den tidigare mörka sidan finns i git (commit `f4dbf38`).

## När Markus skriver "uppdatera"
Kör `pip install pillow` en gång, sedan `python3 update.py`. Den läser:
- `../Portraits` → People (prefix inget)
- `../Action sports` → Action sports (prefix `a_`)
- `../Alla` → Lifestyle (prefix `x_`)
Raderade bilder försvinner. Nya bilder läggs automatiskt i rader sist i sin kategori; flytta dem till en rad i `layout.json` för en snyggare plats.
Lägg till nya filer i `img/p/` i git, annars saknas bilderna på den riktiga sidan.

## Innehåll på sidan ("Fotoboken", dec 2026)
- Vit fotobokskänsla: Cormorant Garamond, tajta rader med obeskurna bilder, svag skugga, inga avancerade effekter.
- Fast meny (Lifestyle, Action sports, People, Films, Contact me), omslag med rubrik och knappar, 8 kundlogotyper.
- Lifestyle, Action sports, People: uppslag med stor bild + rubrik + två små, sedan rader. Klick öppnar bilden stort (zoom får aldrig byta bild).
- Films: 6 kort med bild + 2 textrader. `baddaInte: true` öppnar YouTube direkt när inbäddning är avstängd. Titeln på `GYmlskunkAk` är okänd ("Rezdar" som platshållare). Showreel: `_z1ZGzL__C8`.
- Sist: "Hey, I'm Markus", siffror och "Let's work together" med mejl direkt under siffrorna.
- Mobil: samma uppslag och rader som på datorn, bara mindre.

## YouTube
Inbäddade spelare fungerar bara på en riktig webbadress (http/https, inte claude.ai och inte file://).

## Publicering
Live på https://markusfson.com via GitHub Pages: repo `markusfson97/portfolio`, `main` / root. Push till `main` publicerar. Fråga Markus innan något publiceras.
