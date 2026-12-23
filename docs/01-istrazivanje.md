# Istraživanje

Stanje na dan 22. 12. 2026. Igre nismo sami igrali. Sve dolazi iz javnih stranica navedenih na dnu.

## Na koju igru mislimo

Ime "Exit 7" vodi na tri različite stvari:

| Igra | Što je |
| --- | --- |
| Escape from exit 7 of the theater | Mala igra studija PlayBear iz srpnja 2024. Dvije recenzije na Steamu. [1] |
| Exit7 | Besplatan prototip za preglednik, nadahnut igrom The Exit 8. [2] |
| The Exit 8 | Igra koja je proslavila žanr. Kotake Create, studeni 2023. [3] |

Pretpostavka: zanima nas taj tip igre općenito. Zato je The Exit 8 glavna referenca.

## Pravila

**Escape from exit 7 of the theater.** Brojač kreće od 0. Točan odgovor na OX problem ga diže, pogrešan ga vraća na nulu. Na 7 se otvaraju skrivena vrata. Stranica ne objašnjava kako OX problem točno izgleda. Traje 10 do 50 minuta. [1]

**Exit7 za preglednik.** Hodaš hodnikom i na kraju biraš naprijed ili natrag. Ima 15 vrsta anomalija. Na višim razinama su češće. Napravljen je u običnom JavaScriptu i Canvasu. [2]

**The Exit 8.** Hodaš istim prolazom. Ako je sve normalno, ideš dalje. Ako nešto nije, vraćaš se. Treba osam točnih odluka zaredom. Greška te vraća na nulu. Neke anomalije te kazne ako se ne okreneš dovoljno brzo. [3]

## Zašto radi

- **Pravilo stane u jednu rečenicu.** Nema uvoda ni izbornika. Pravila pišu na zidu. [4]
- **Igrač sam sebe plaši.** Kad zna da nešto možda nije u redu, sumnja u svaku pločicu.
- **Suzdržanost.** Većina anomalija je sitna. Pravi strah je rijedak, pa ga očekuješ iza svakog ugla. [4]
- **Uredan, stvaran prostor.** Na čistoj podlozi odstupanje se jače osjeti. [4]
- **Jedan prostor, puno sadržaja.** Jedna je osoba igru napravila za otprilike devet mjeseci. [3]

Drugi razlog s popisa je naš zaključak, ne tvrdnja iz izvora.

## Što smeta

| Problem | Izvor | Naš odgovor |
| --- | --- | --- |
| Kratko je i nema razloga za ponovno igranje | Kritike za The Exit 8 [3] | Anomalije se biraju nasumce i ne ponavljaju dok se ne potroše ostale iste težine |
| Ponavlja se | Sažetak kritika [5] | Više anomalija nakon prvog testa |
| Igrač ne zna je li nešto anomalija ili bug | Prijave igrača za Anomaly Exit [6] | Stabilna slika bez grešaka. Igra namjerno ne objašnjava odluke |
| Co-op se ruši ili ne spaja | Prijave igrača za Anomaly Exit [6] | Co-op ne ulazi u prvu verziju |

Prijave za Anomaly Exit su pojedinačni komentari. Ne govore koliko je problem čest.

## Brojke

- The Exit 8 ima 93 % pozitivnih recenzija na Steamu. Kritičari su hladniji: 67/100 na OpenCriticu, iz samo devet recenzija. [3][7]
- Wikipedija navodi više od 3 milijuna preuzimanja. [3]
- Cijena je 3,99 EUR, a trajanje 15 do 60 minuta. [7]
- Anomaly Exit ima 89 % pozitivnih od 895 recenzija i nudi co-op. [6]

Dakle, igrači prihvaćaju kratku i jeftinu igru. Uspjeh prve igre ne znači da će uspjeti još jedna slična. Klonova ima mnogo, pa nam treba fora koja se objasni u jednoj rečenici.

## Koliko košta povratak na nulu

Simulirali smo 20 000 rundi po pravilu. Broj je ukupan broj odluka do kraja. "Najgorih 10 %" je prag koji prelazi svaki deseti igrač.

| Točnost igrača | Osam zaredom: prosjek | Osam zaredom: najgorih 10 % | 10 katova, greška vraća 2: prosjek | 10 katova, greška vraća 2: najgorih 10 % |
| --- | --- | --- | --- | --- |
| 70 % | 54 | 118 | 42 | 81 |
| 80 % | 25 | 50 | 21 | 35 |
| 90 % | 13 | 23 | 14 | 19 |
| 95 % | 10 | 16 | 12 | 15 |

Prototip koristi povratak na nulu sa 7 katova, što je malo blaže od osam zaredom. Dobar igrač prolazi slično u oba slučaja. Blaža kazna uglavnom skraćuje loše runde. Simulacija pretpostavlja istu točnost na svakom katu, što u stvarnoj igri neće vrijediti.

## Što nismo provjerili

- Mehanike igara Platform 8 i Shinkansen 0.
- Koliko sličnih igara danas postoji i kako se prodaju.
- Kako igre izgledaju u ruci. Prije prototipa treba odigrati The Exit 8 i Anomaly Exit i zapisati bilješke.

## Izvori

1. [Escape from exit 7 of the theater, Steam](https://store.steampowered.com/app/3088160/Escape_from_exit_7_of_the_theater/)
2. [Exit7, itch.io](https://d1373rgamedev.itch.io/exit7-1-hour-vibed-browsergame)
3. [The Exit 8, Wikipedia](https://en.wikipedia.org/wiki/The_Exit_8). Stranicu smo pročitali djelomično.
4. [Adrian Hon o igri The Exit 8](https://adrianhon.substack.com/p/the-exit-8)
5. [The Exit 8, Gamepressure](https://gamepressure.com/games/the-exit-8/z569ae). Samo iz sažetka pretrage.
6. [Anomaly Exit, Steam](https://store.steampowered.com/app/2232600/) i [recenzije](https://steamcommunity.com/app/2232600/reviews/?browsefilter=toprated). Samo iz sažetka pretrage.
7. [The Exit 8, Steam](https://store.steampowered.com/app/2653790/The_Exit_8/)
