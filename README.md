# TavataanX

Sovellus spontaaneihin tapaamisiin. Luo ilmoitus aktiviteetista jonka haluat tehdä nyt tai lähipäivinä, ja löydä kaveri mukaan.

## Mistä on kyse

TavataanX on aikasidonnainen tapaamissovellus. Et selaa profiileja loputtomasti – luot ilmoituksen "haluaisin tehdä tämän, tänään klo 18", ja kiinnostuneet voivat pyytää mukaan. Nopea, anonyymi, oikeaan elämään tähtäävä.

- Julkiset paikat ainoastaan (turvallisuus)
- Kaikki profiilitiedot valinnaisia
- Ei pitkiä chattailuja ennen tapaamista
- Sopii myös alaikäisille

## Teknologia

- **Backend:** Node.js + Express + TypeScript
- **Templating:** EJS + ejs-mate
- **Tietokanta:** SQLite (better-sqlite3)
- **Frontend:** TailwindCSS + Vite
- **Kartat:** Leaflet.js + CartoDB Positron tiles
- **Paikannushaku:** Photon API (OpenStreetMap)
- **Auth:** bcrypt + express-session

## Asennus ja käynnistys

```bash
# Asenna riippuvuudet
npm install

# Aja migraatiot (luo tietokannan)
npm run db:migrate

# Käynnistä kehityspalvelin
npm run dev
```

Sovellus käynnistyy osoitteessa http://localhost:3000

### Testidatan lisääminen

```bash
npm run db:seed
```

### Tuotantobuildi

```bash
npm run build
npm run start
```

## Ympäristömuuttujat

Luo `.env` tiedosto projektin juureen:

```env
SESSION_SECRET=joku-salainen-avain
NODE_ENV=development
PORT=3000
```

## Toiminnallisuus

- **Rekisteröityminen / kirjautuminen** – käyttäjätunnus ja salasana
- **Ilmoitusten luonti** – kategoria, paikka (automaattinen haku), päivämäärä ja aika
- **Selaus** – lista- tai karttanäkymä, suodatus kategorian mukaan
- **Liittymispyyntö** – pyydä mukaan, järjestäjä hyväksyy tai hylkää
- **Viestintä** – hyväksynnän jälkeen yksinkertainen viestiketju käytännön sopimiseen
- **Profiili** – nimimerkki, ikä, sukupuoli ja kuvaus (kaikki valinnaisia)

## Deployment

Sovellus on deployattu [Fly.io](https://fly.io):lle:

```bash
fly deploy
```
