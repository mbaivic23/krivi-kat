# Krivi kat

Radno ime. Igra uočavanja nepravilnosti u prvom licu, smještena u stari neboder. Noćni si čuvar. Ako je kat uredan, prođeš do lifta na drugom kraju. Ako nešto ne valja, vratiš se. Greška te vraća u prizemlje, a igra nikad ne kaže što je bilo krivo.

Ovo je originalna igra u žanru koji je proslavio The Exit 8. Ne preuzima njegovo ime, hodnik, likove, znakove, zvuk ni konkretne anomalije.

## Stanje

Prototip s 25 anomalija. Pokretanje:

```bash
pnpm install
```

```bash
pnpm dev
```

Testovi pravila pokreću se s `pnpm test`, a provjera tipova i build s `pnpm build`.

Dodaci na adresu:

- `?look=upsideDoor,watchers` prikazuje odabrane anomalije na svakom katu. Imena su u `src/anomalies.ts`.
- `?zapis` dodaje gumb za preuzimanje odluka na pauzi i na kraju. Samo za onoga tko vodi test.

Modeli, manje teksture i zapečeno svjetlo nastaju skriptom u Blenderu. Raspored hodnika postoji na dva mjesta, u `src/world/` i u skripti. Kad se mijenja, treba promijeniti oba i ponovno ispeći svjetlo:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b -P tools/build_assets.py
```

## Dokumenti

| Dokument | Što odgovara |
| --- | --- |
| [Istraživanje](docs/01-istrazivanje.md) | Kako rade Exit 7 i The Exit 8, što igrači vole, što im smeta |
| [Koncept](docs/02-koncept.md) | Što je Krivi kat i po čemu je drugačiji |
| [Smjernice](docs/03-smjernice.md) | Pravila za dizajn anomalija, straha, humora i težine |
| [Katalog anomalija](docs/04-anomalije.md) | 25 anomalija u igri i što je izbačeno |
| [Prototip](docs/05-prototip.md) | Što gradimo prvo, čime i kako znamo je li zabavno |
| [Odluke](docs/06-odluke.md) | Što je odlučeno, a što je još otvoreno |
| [Izvori](docs/07-izvori.md) | Preuzeti skenovi i njihova licenca |
| [Tehničke bilješke](docs/08-tehnika.md) | Raspored koda i razlozi iza neobičnih rješenja |

## Licenca

Kod i datoteke koje smo sami napravili su pod [MIT licencom](LICENSE). Preuzete datoteke imaju svoje licence, popisane u [izvorima](docs/07-izvori.md).
