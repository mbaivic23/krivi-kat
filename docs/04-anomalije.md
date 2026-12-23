# Katalog anomalija

Težina: 1 je očito, 3 je sitno.

## U igri

| Vrsta | Anomalija | Težina | Ime u kodu |
| --- | --- | --- | --- |
| Predmet | Jedna su vrata ugrađena naopako: broj, špijunka i kvaka stoje naglavce | 1 | `upsideDoor` |
| Predmet | Bicikl stoji na stropu | 1 | `ceilingBike` |
| Predmet | Bicikl ima tri kotača | 2 | `threeWheels` |
| Predmet | Kotač bicikla sam se vrti | 3 | `spinningWheel` |
| Predmet | Dva stana imaju isti broj | 2 | `sameNumber` |
| Predmet | Biljka je viša od tebe, a inače je do koljena | 2 | `bigPlant` |
| Predmet | Jedan otirač stoji poprečno | 3 | `turnedMat` |
| Prostor | Hodnik ima jedna vrata viška | 2 | `extraDoor` |
| Prostor | Hodnik je dvostruko dulji | 1 | `longCorridor` |
| Prostor | Oba kraka stubišta idu gore, nijedan dolje | 2 | `stairsUp` |
| Prostor | Kroz prozor se vidi dan, a smjena je noćna | 1 | `daylight` |
| Stanar | U svakom prozoru susjednog nebodera netko stoji i gleda prema tebi | 2 | `watchers` |
| Stanar | Iza svake špijunke gori svjetlo. Kad priđeš, netko ga zakloni | 2 | `litPeepholes` |
| Stanar | Kvaka se sama spusti dok prolaziš | 2 | `movingHandle` |
| Stanar | Netko hoda iza tebe. Čuju se koraci, a na podu ostaju mokri tragovi. Kad staneš, napravi još koji korak | 2 | `followingSteps` |
| Stanar | Iza vrata netko kuca prema van, vrata se tresu | 1 | `knocking` |
| Smisao | Slika prikazuje ovaj hodnik i tebe u njemu, uživo | 3 | `livePicture` |
| Smisao | Na jednom otiraču piše "Ne okreći se" | 2 | `speakingMat` |
| Smisao | Obavijest kaže da noćni čuvar više neće izlaziti iz zgrade | 2 | `guardNotice` |
| Smisao | Obavijest nosi datum 31. rujna | 2 | `badDate` |
| Smisao | Sva zvona imaju isto prezime | 2 | `sameSurname` |
| Smisao | Na zadnjem zvonu piše tvoje ime | 2 | `yourName` |
| Smisao | Televizor u stanu 2 opisuje što radiš. Titl svijetli na podu ispred vrata | 2 | `subtitles` |
| Opasnost | U drugom liftu stojiš ti. Kad kreneš, krene i on prema tebi | 1 | `otherYou` |
| Opasnost | Svjetla se gase redom prema tebi | 1 | `lightsOut` |

## Izbačeno

- Zelena vrata, niska špijunka i otirač okrenut prema hodniku. Bile su samo razlike u izgledu, bez nelagode.
- Žarulja koja zuji melodiju. U igri nema glazbe.
- Susjedi u hodniku i osmrtnica. U hodniku nema likova koji samo stoje.

## Normalne stvari koje izgledaju sumnjivo

Bez njih se igrač vraća zbog svega što mu je čudno. Sve su prisutne od prvog kata:

- jedna žarulja uvijek treperi, a njezino zujanje se prekida s njom
- slika na zidu uvijek visi krivo
- svaki stan ima otirač s drugim uzorkom
- stubište je zatvoreno crvenim užetom
