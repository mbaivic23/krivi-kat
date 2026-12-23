# Prototip

## Pitanje na koje odgovara

Je li napeto hodati istim hodnikom kad ti nitko ne kaže što si propustio?

## Opseg

U prototipu:

- jedan hodnik s dva jednaka lifta
- realistična grafika: modeli, materijali, sjene, odsjaj poda
- 25 anomalija iz [kataloga](04-anomalije.md)
- zapis odluka za voditelja testa, skriven od igrača

Nije u prototipu: kućni red koji mijenja pravila, co-op, priča, glasovi, mobitel, spremanje napretka.

## Alat

Prijedlog: Three.js, TypeScript i Vite.

- Igra se otvara linkom, pa je testiranje s ljudima lako.
- Node i pnpm su već instalirani, kao i Blender za modele.
- Anomalije su mali komadi koda, što je lako pregledati i testirati.

Mana: rasvjeta traži više ručnog rada i nikad neće doseći Unreal Engine. Ako prototip uspije, a cilj je Steam i realističan izgled, tada treba usporediti s Godotom i Unrealom. Pravila igre držimo odvojena od prikaza da prelazak bude jeftiniji.

## Test

Osam ljudi koji ne znaju pravila. Ne objašnjavamo ništa dok igraju.

Nastavljamo ako:

- barem 6 od 8 shvati pravilo bez pomoći nakon prve greške
- barem 5 od 8 stigne do krova ili sami žele pokušati ponovno
- nakon igre barem 5 od 8 zna navesti tri anomalije
- najviše dvoje kaže da ih je frustriralo što igra ne objašnjava

Zadnja točka je najveći rizik ove verzije. Ako padne, prvo pojačavamo najteže anomalije, a tek onda razmišljamo o tragovima.

Osam ljudi daje smjer, ne dokaz.
