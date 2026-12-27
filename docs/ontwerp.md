# Ontwerp en technische keuzes

## Beslissingen
- **Webgame (HTML, Canvas, JavaScript) in plaats van Godot** (gekozen door de opdrachtgever). Eén codebasis voor Android, iOS en computer via GitHub Pages; geen build-stap en geen externe bibliotheken.
- **2.5D zijaanzicht** met parallaxlagen; camera volgt vloeiend.
- **Drie diertjes** (vosje, katje, konijntje) met dezelfde mogelijkheden.
- Beelden en geluid worden door de code gemaakt. Voorlezen gebruikt de stem van het toestel (of die offline werkt verschilt per toestel).

## Structuur
| Bestand | Taak |
|---|---|
| js/level.js | inhoud van het gebied en alle teksten (data) |
| js/world.js | beweging, interacties, puzzel, voortgang |
| js/render.js, characters.js | tekenen |
| js/input.js | toetsenbord, controller, touch |
| js/ui.js, main.js | menu's, gesprekken, hoofdlus |
| js/save.js | 3 vakken, versienummer, reservekopie |
| js/audio.js | muziek, effecten, voorlezen |

## Bediening
| Actie | Touch | Controller | Toetsen |
|---|---|---|---|
| Lopen/rennen | stick | linkerstick, D-pad | pijltjes, A/D (Shift = wandelen) |
| Springen | ⤒ | A | spatie |
| Doe iets | ✋ | X of Y | E, Enter |
| Terug | knop | B | Esc |
| Pauze | ❚❚ | Start | Esc, P |

## Nog te doen
- Testen door een kind, op echte toestellen en met echte Bluetooth-controllers.
- Uit de MVP: nog minstens 2 puzzels, 1 geheim, een kleine vijand, een finale-uitdaging, een ontgrendelbare vaardigheid, een groter dorp.
- Controllerknoppen staan in gesprekken en bedieningsscherm, nog niet als icoon boven voorwerpen.
- Muziek is eenvoudig; per gebied komt een eigen thema.
- Taal staat nog niet in een apart vertaalbestand (menuteksten zitten in main.js).

## Risico's
- iOS kan browseropslag wissen als het spel niet op het beginscherm staat.
- Beeldkwaliteit is begrensd door getekende vormen; een illustrator of assetpakket kan later de tekeningen vervangen.

## Bij een nieuwe versie
Verhoog `CACHE` in sw.js als bestanden hernoemd of verwijderd worden.
