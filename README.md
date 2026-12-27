# Whiskers & Wonders

Een warm avontuur in een bos dat zijn kleur kwijt is, voor spelers van ongeveer 6 jaar.
Geen reclame, geen aankopen, geen tracking, geen account. Werkt offline.

**Status: drie gebieden speelbaar (Fluisterbos, Speelgoedvallei en Onderwaterwereld). Nog in ontwikkeling.**

## Online zetten met GitHub Pages
Repo → **Settings** → **Pages** → *Deploy from a branch* → `main` en `/ (root)` → **Save**.
Na een paar minuten: https://mojo185.github.io/whiskers-and-wonders/

## Op een toestel installeren
- **Android:** open de link in Chrome → menu ⋮ → *Toevoegen aan startscherm* / *App installeren*.
- **iPhone/iPad:** open in Safari → deelknop → *Zet op beginscherm*.
- **Computer:** open de link in de browser.

Open het spel één keer met internet; daarna werkt het offline.

## Lokaal testen
    python3 -m http.server 8000      # open http://localhost:8000
    node tests/play.mjs              # speelt het Fluisterbos uit (heeft Playwright nodig)
    node tests/vallei.mjs            # speelt de Speelgoedvallei uit
    node tests/zee.mjs               # speelt de Onderwaterwereld uit
