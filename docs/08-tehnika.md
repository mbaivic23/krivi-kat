# Tehničke bilješke

Kod nema komentara. Ovdje piše ono što se iz njega ne vidi: zašto je nešto napravljeno baš tako.

## Raspored koda

| Mjesto | Što radi |
| --- | --- |
| `src/main.ts` | Petlja igre, faze noći, tipke i ekrani |
| `src/rules.ts` | Pravila i izbor anomalija, bez grafike |
| `src/anomalies.ts` | Popis anomalija i njihova težina. 1 je očito, 3 se lako previdi |
| `src/player.ts` | Kretanje i sudari |
| `src/sound.ts` | Zvuk. Zujanje lampe je snimka, ostalo nastaje u kodu |
| `src/world/` | Hodnik, liftovi, stubište, predmeti i lik čuvara |
| `src/textures/` | Natpisi, otirači, slika i pogled kroz prozor, nacrtani u kodu |
| `src/surfaces.ts`, `src/assets.ts` | Materijali i učitavanje datoteka |
| `src/shell-material.ts` | Osvjetljenje zidova, poda i stropa iz zapečene slike |
| `src/post.ts`, `src/reflection.ts` | Efekti kamere i odsjaj na podu |
| `tools/` | Skripta za Blender koja radi modele, teksture i svjetlo |

## Koordinate

Hodnik počinje na `z = 0` i ide prema `-z`. Na bočnom zidu (`onWall`) `x` ide uz zid, a `+z` u hodnik. U Blenderu `x` ide uz zid, `-y` u hodnik, a `z` prema gore. Sve mjere su u metrima.

## Raspored postoji na dva mjesta

`src/world/` i `tools/corridor/light.py` opisuju isti hodnik. Kad se pomakne nešto što baca sjenu na zid, treba promijeniti oba i ponovno ispeći svjetlo.

Ove vrijednosti moraju biti jednake: redovi u `ATLAS_ROW` i `ATLAS_ROWS`, `ATLAS_HEIGHT` i `LIGHT_RANGE`.

## Svjetlo

- Zidovi, pod i strop uzimaju svjetlo iz zapečene slike. Žive lampe im dodaju samo odsjaj, a ostale predmete osvjetljavaju normalno.
- Postoje tri slike svjetla: obični hodnik, dvostruko duži hodnik i hodnik s biciklom na stropu.
- Broj lampi i broj sjena nikad se ne mijenja. Inače preglednik usred igre ponovno prevodi shadere i slika zastane.
- U dugom hodniku sjene imaju lampe uz oba lifta. Bez toga svjetlo prolazi kroz zidove kabina.
- Blender sprema zračenje bijele površine, a Three.js očekuje osvijetljenost. Zato skripta množi s pi.
- Pod i strop kabina u skripti su malo odmaknuti od zida. Inače se na zidu ispeče crna crta.

## Liftovi

Igrač iz dalekog lifta prelazi u bliži dok su vrata zatvorena. Zato oba moraju izgledati isto, pa dalji lift ima kopije materijala s okrenutim odrazima. Kamera se okreće zadnja u kadru, inače prijelaz bljesne.

Vrata lifta šira su od pola otvora da se sa strane ne vidi rupa.

## Glasnoća lampi

Jačinu zujanja određuje `LAMP_VOLUME` u `src/sound.ts`. Snimka se ponavlja kao petlja, zato je WAV. MP3 na početak dodaje kratku tišinu, pa bi se čuo prekid.

## Zamke

- Dvije daske u istoj ravnini ne smiju se preklapati. Na tom mjestu slika treperi. Zato se u `models.py` samo dodiruju.
- Pogled kroz prozor zamućuje se jednom, na kraju. Zamućivanje svakog prozora posebno zaustavi grafičku karticu na nekoliko sekundi.
- FXAA dolazi poslije prilagodbe tonova, jer rubovi uz svijetli metal inače i dalje trepere.
- Ogledalo na podu i živa slika ne mogu se crtati u sliku koja ih sadrži, pa se tada sakriju.
- Chrome odbija ponovno zaključati miš odmah nakon tipke Esc. Zato se ta greška namjerno zanemaruje, a pogled se tada okreće povlačenjem miša.
- `FloorKit` pri promjeni kata briše samo geometriju napravljenu za taj kat. Geometrija učitanih modela je zajednička i ostaje.

## Pomoć pri razvoju

- `?look=upsideDoor,watchers` prikazuje odabrane anomalije na svakom katu.
- `?zapis` dodaje gumb za preuzimanje odluka.
- U načinu za razvoj konzola preglednika ima objekt `krivi` s igračem, svijetom i stanjem igre.

Dio modela gradi se ovako:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/build_assets.py -- door lamp
```

Imena dijelova su u `tools/build_assets.py`. Bez imena gradi se sve.
