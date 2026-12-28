# Ontwerp en technische keuzes

## Beslissingen
- **Webgame (HTML, Canvas, JavaScript) in plaats van Godot** (gekozen door de opdrachtgever). Eén codebasis voor Android, iOS en computer via GitHub Pages; geen build-stap en geen externe bibliotheken.
- **2.5D zijaanzicht** met parallaxlagen; camera volgt vloeiend.
- **Drie diertjes** (vosje, katje, konijntje) met dezelfde mogelijkheden.
- **Tekenstijl (gekozen door de opdrachtgever):** zacht prentenboek. Pastel, ronde bladvormen, lila schemering, eenvoudige ogen, rustmomenten, dorpsleven, vogels die opvliegen. Sfeer geïnspireerd door Bluey, het boek Wens en De Smurfen; eigen figuren en vormen, niets nagetekend.
- **Beekjes:** steen op de landingsplek van een sprong vanaf de rand. Zonder springen val je; elke sprong heeft ruim 0,5 s speling, bij kort én lang drukken. De brede vijver kan ook met één vlindersprong.
- **Kleur als beloning:** het diertje draagt een kring van kleur mee die groeit met elk lichtje. Bij de Hartboom rolt de kleur als een golf over het hele beeld.
- Vereist WebGL2 (iOS 15+, gangbare Android-browsers). De resolutie zakt vanzelf als het toestel het niet bijhoudt; *Zuinige beelden* zet gloed en mist uit.
- Beelden en geluid worden door de code gemaakt. Figuren spreken standaard een zachte fantasietaal; de toestelstem is een keuze bij Instellingen. Echte Nederlandse stemmen vragen opnames of een spraakdienst.

- **Vlindersprong (dubbele sprong):** gekregen bij de windbloem, meteen te oefenen op een muur en een vijver zonder gevaar. Opent ook een hoge tak in het begingebied.
- **Schaduwbolletje:** huppelt, kondigt aan (trilt), rolt, is dan duizelig. Drie keer kietelen (tik op 😆 of erop springen) maakt het je vriend. Botsen duwt je opzij, je verliest niets; na vier botsingen rolt het trager. Je mag er ook overheen springen.
- **Opslag versie 2:** oude spellen worden omgezet; wie al voorbij de oefenmuur was, krijgt de vleugels.

- **Ruime sprongen:** 155 hoog (was 128), landen met een teen op de rand, 0,18 s speling, kort tikken geeft bijna een volle sprong. In het water vallen brengt je terug naar de oever waar je sprong.

- **Lichtpuzzel:** drie spiegels met twee standen sturen een straal naar een bloemknop; de juiste spiegel licht op na 25 s.
- **Waterrad:** duw de eikel in de kuil, de goot kantelt, het rad laat de bloemlift varen. De eikel kan nooit vast komen te zitten.
- **Mopperwolk (finale):** roze cirkel = hier valt iets. Na 2 tot 3 keer vallen is hij moe en kun je hem kietelen of op hem springen (3x). Botsen kost niets; na vier botsingen krijg je meer tijd.
- **Moe Muis:** knuffel op de hoge tak bij het begin; beloning is een lampjesslinger in het dorp.

## Prestaties
- Tekenlijst per beeld: 1 upload, atlassen voor kleine sprites, drie wisselende buffers.
- Verre lagen op halve resolutie; dynamische resolutie met verscherping (CAS-principe) naar een vast, scherp scherm.
- Vaste rekenstap van 1/120 s met tussenstand; menu's op 30 beelden per seconde.
- Meet bij elke wijziging; *Snelheid tonen* bij Instellingen geeft beelden per seconde op het toestel.

## Speelgoedvallei (tweede gebied)
- Bereikbaar met de trein zodra het bos hersteld is (station rechts van de Hartboom, eindscherm of pauzemenu) en terug.
- **Verloop:** blokken, opwindkever, wagentjes boven de knikkerzee, tandwielen op maat, zweefparasol en ventilatoren, spoor met wissels, Kapitein Blik, de Grote Speeldoos. Geheim: feestmuts op de hoge plank.
- **Nieuwe vaardigheid zweven:** springknop vasthouden. Werkt daarna ook in het bos en maakt sprongen makkelijker.
- Fout tandwiel of verkeerd spoor kost niets; na een paar pogingen licht de juiste plek op.
- **Kapitein Blik:** roze cirkels tonen waar hij rent; op de planken sta je veilig. Drie keer kietelen terwijl hij duizelig is.

## Onderwaterwereld (derde gebied)

Heenreis: de duikboot in de badkuip rechts van de Speeldoos, zodra die weer speelt, of via Pauze > Reizen.

1. Sil Schildpad legt het zwemmen uit: stick of pijltjes in alle richtingen, de springknop is een slag omhoog. Loslaten is stil zweven. Er is geen zuurstof of tijd.
2. Vijf verdwaalde visjes volgen je naar Mama Vis; dan gaat het zeewier open.
3. Twee stroomwielen keren de stroming om. Tegen een omgekeerde stroom in zwemmen kan altijd, dus je zit nooit vast.
4. Het lichtkwalletje is de nieuwe vaardigheid: het geeft licht en opent de diepere, donkere grot met drie lampplanten.
5. Inktje de octopus: zijn bellen worden eerst met stippen aangekondigd; drie keer kietelen en hij wordt een vriend.
6. De Maanparel terug in de oester brengt de kleur terug. Geheim: de duikbril in het scheepswrak.

## Kristalbergen (vierde gebied)

Heenreis: de walvis in de Onderwaterwereld, zodra de Maanparel straalt, of via Pauze > Reizen.

1. **Glijden:** op een ijsbaan gaat je diertje vanzelf op de slee; één sprong over het gat. Teruglopen tegen de helling op kan altijd. Na een val sta je weer bovenaan.
2. **Klimwantjes (nieuwe vaardigheid):** tegen een muur met kristalgrepen duwen is omhoog, loslaten is blijven hangen, wegduwen is loslaten.
3. **Lichtpuzzel:** elk draaikristal schiet het licht weg in de richting van zijn punt (vier standen). Eerst één kristal, dan vier op twee hoogtes. Na 45 s licht het juiste kristal op. Licht smelt de ijsdeuren.
4. **Toren:** planken, een zwevend kristal en een klimpilaar. Ben je eenmaal boven, dan rijdt de kabelbaan.
5. **Yoep de yeti:** een sneeuwballengevecht, geen strijd. Een roze cirkel toont waar zijn bal valt; pak zelf een bal (tik op ⚪) en gooi (tik op 🎯). Drie keer raak. Na vier keer geraakt worden gooit hij trager.
6. De Noordster terug op de top brengt het noorderlicht. Geheim: drie pinguïnkuikens op hoge plekjes geven oorwarmers.

## Wolkenrijk (vijfde gebied, finale)

Heenreis: de luchtballon op de top van de Kristalbergen, zodra het noorderlicht danst, of via Pauze > Reizen.

**Het verhaal rond:** kleine Nevel stopte alle kleuren weg, uit angst dat ze zouden opraken. Hij gluurt al drie keer om een hoekje voor je hem ontmoet. Hij wordt niet verslagen: de vrienden uit de vorige gebieden geven hem elk een kleur, en hij leert dat kleuren méér worden als je ze deelt.

1. Springwolk (veert je omhoog) en oploswolken (lossen op na 1,3 s, komen vanzelf terug).
2. Zaadje: breng een regenwolkje en een zonnetje, in elke volgorde. De klimplant groeit en je klimt omhoog.
3. Zweven op opwaartse wind met zijwind. Rustwolkjes onderweg.
4. Vijf sterren aanraken, in elke volgorde; dan wordt de Sterrenwalvis wakker en draagt hij je naar de overkant.
5. **Finale:** vier vrienden, vier vaardigheden, vrije volgorde: Mopperwolk (dubbele sprong), Kapitein Blik (zweven), Inktje (waterbel), Yoep (klimmen). Nevel niest mistballen; roze cirkels tonen de richting. Na vier keer geraakt worden gaat het trager.
6. De Regenboogbron wekken: regenboog, feest en slot. Geheim: de regenboogcape op het verborgen eiland onder de sterren.

Vallen brengt je terug op het laatste eiland. `js/klim.js` bevat het klimmen, gedeeld met de Kristalbergen.

## De doe-ballon

Er is geen losse actieknop. Staat je diertje dicht genoeg bij iets, dan verschijnt daar een grote ronde ballon met een plaatje van wat er gebeurt (💬 praten, ⚙️ pakken, 😆 kietelen, 🎯 gooien). Tikken of klikken voert het uit. Het hoekje toont 👆, of bij controller en toetsenbord de juiste knop. De ballon blijft binnen beeld en gaat nooit onder de stick of springknop liggen. Een doel krijgt zijn plaatje via `glyph` in `targets()`.

## Gebieden toevoegen
`js/kern.js` bevat alles wat elk gebied deelt (beweging, zweven, deeltjes, camera). Een gebied bestaat uit: spelregels en leveldata (`vallei.js`), beelden (`art-vallei.js`, pas geladen bij het reizen) en opbouw (`render-vallei.js`). Bij het reizen worden de beelden van het vorige gebied uit het geheugen verwijderd.

## Muziek en geluid
- `tools/muziek.py` componeert en rendert alles (noten en instrumenten staan in dat bestand); daarna staan de bestanden in `audio/` en de tijden in `js/audiodata.js`.
- `python3 tools/muziek.py naam` maakt alleen dat stuk opnieuw.
- Vier thema's: bos (rustig), dorp (huppelend), Mopperwolk (sluipend), hersteld bos (zelfde melodie als het bos, vrolijk). Overvloeien per plek, zachter tijdens gesprekken en menu's.
- Natuur: wind, vogels (meer na het herstel) en water dat luider wordt als je dichtbij komt. Regelbaar met *Geluiden*.
- Hoogstens een muziekthema blijft in het geheugen. Bij nieuwe geluiden: verhoog `CACHE` in sw.js.

## Structuur
| Bestand | Taak |
|---|---|
| js/level.js | inhoud van het gebied en alle teksten (data) |
| js/kern.js | gedeelde beweging, camera, deeltjes |
| js/world.js | het Fluisterbos: interacties, puzzels, voortgang |
| js/vallei.js, art-vallei.js, render-vallei.js | de Speelgoedvallei |
| js/zee.js, art-zee.js, render-zee.js, characters-zee.js | de Onderwaterwereld |
| js/berg.js, art-berg.js, render-berg.js, characters-berg.js | de Kristalbergen |
| js/wolk.js, art-wolk.js, render-wolk.js, characters-wolk.js | het Wolkenrijk en de finale |
| js/render.js | beeldopbouw in lagen, camera, wat waar staat |
| js/gl.js | WebGL2: sprites, spiegelend water, gloed, zonnestralen, kleurgolf |
| js/art.js | schildert alle decorstukken bij het opstarten |
| js/characters.js | figuren: botten, vacht, gezicht, animatie |
| js/input.js | toetsenbord, controller, touch |
| js/ui.js, main.js | menu's, gesprekken, hoofdlus |
| js/save.js | 3 vakken, versienummer, reservekopie |
| js/audio.js | muziek, effecten, voorlezen |

## Bediening
| Actie | Touch | Controller | Toetsen |
|---|---|---|---|
| Lopen/rennen | stick | linkerstick, D-pad | pijltjes, A/D (Shift = wandelen) |
| Springen | ⤒ | A | spatie |
| Doe iets | tik op de ballon bij het ding | X of Y | E, Enter (of klik op de ballon) |
| Terug | knop | B | Esc |
| Pauze | ❚❚ | Start | Esc, P |

## Nog te doen
- Testen door een kind, op echte toestellen en met echte Bluetooth-controllers.
- MVP-inhoud is aanwezig; nog te bevestigen door een kind te laten spelen.
- Controllerknoppen staan in gesprekken en bedieningsscherm, nog niet als icoon boven voorwerpen.
- Taal staat nog niet in een apart vertaalbestand (menuteksten zitten in main.js).

## Risico's
- iOS kan browseropslag wissen als het spel niet op het beginscherm staat.
- Snelheid en batterijverbruik zijn nog niet op echte toestellen gemeten.
- De figuren zijn code-poppetjes; voor echt AAA-niveau is een illustrator/animator nodig.

## Bij een nieuwe versie
Verhoog `CACHE` in sw.js als bestanden hernoemd of verwijderd worden.
