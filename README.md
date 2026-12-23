# Ritam Studio

Studentski projekat Adnana Fetića za zadaću „Hobi biznis“. Ritam povezuje asistenta za pitanja o malom studiju i demonstracijski kalendar. Termin rezerviši u kalendaru ili kroz chat. Registracija i podaci za kontakt nisu potrebni.

[Javna demonstracija](https://ritam-studio-theta.vercel.app) · [Izvorni kod](https://github.com/Adnan19f/ritam-studio)

## Lokalno pokretanje

Potreban je Node.js 24 s npm-om. U direktoriju projekta pokreni:

```sh
npm ci
npm run dev
```

Otvori lokalnu adresu koju Vite ispiše. Kalendar radi odmah. Rezervacije se čuvaju lokalno u SQLite bazi u `.ritam-data/`. Dugmad s temama i odgovori iz lokalnog vodiča rade i bez vanjskog AI servisa. Za model pri slobodnom unosu postavi `ANTHROPIC_API_KEY` u lokalno okruženje ili privatni `.env.local`. Šablon `.env.example` sadrži samo nazive postavki.

## HTML i CSS

U `index.html` i `en.html` nalazi se kompletan sadržaj na oba jezika. Četiri dodatne HTML stranice sadrže privatnost i uslove. Sve ih možeš direktno uređivati. Stilovi su u `src/style.css`, slike su u `images/`, a favicon u korijenu projekta. Dijeljeni predložak u `scripts/pages.mjs` služi za veće promjene kroz sve jezike. Nakon uređivanja predloška upotrijebi `npm run pages`. Ta komanda ponovo generiše šest HTML stranica.

```sh
npm run build
npm run preview
```

ZIP uključuje i izgrađeni direktorij `dist/`. Za statički pregled možeš dvoklikom otvoriti izvorni ili izgrađeni `index.html`. Za interakciju s kalendarom i asistentom koristi lokalni server ili javnu demonstraciju. Skrolanje kroz sekciju Projekti prikazuje Studio Forma, Autoservis i Vikendice. Svaki LiquidDrag prijelaz prati 250 svh skrolanja (dvije i po visine ekrana), a puni prikaz pojedine slike zauzima dodatnih 25 svh. Skrolanje prema gore vraća prijelaz unazad. Dostupne su i strelice, tastatura i horizontalni potez prstom. Svako dugme za pretplatu otvara isti meme, a Escape zatvara prikaz.

## Rezervacije i asistent

Kalendar nudi radne dane tokom sljedećih 14 kalendarskih dana u zoni Europe/Sarajevo. Svaki termin traje 30 minuta. Server provjerava datum, raspoloživost i jedinstvenost. Potvrda nudi kalendarsku datoteku i šifru za otkazivanje. U novoj kartici možeš otkazati pomoću datuma, vremena i spremljene šifre. Za pravi sastanak koristi kontakt e-mail.

Na Vercelu dva serverska endpointa koriste privatno Blob spremište i uslovne upise. U produkcijskim varijablama postavljaju se `BLOB_READ_WRITE_TOKEN`, `RITAM_RATE_SECRET` i opcionalno `ANTHROPIC_API_KEY`. Nasumični `RITAM_RATE_SECRET` služi za kratkotrajno pseudonimno ograničavanje zahtjeva po mrežnoj adresi. Dnevni budžet od 80 AI poziva je zajednički, a pojedina mrežna adresa ima do 20 tekstualnih upita i 8 pokušaja rezervacije dnevno. Odgovori dolaze iz odobrene baze tema. Model klasificira pitanje i može vratiti samo identifikatore tema. Rezervaciju upisuje server nakon izričite potvrde u kalendaru.

## Vizuelni materijal i izvori

Logo i favicon su originalni. Autor je dostavio grafiku mozga za naslovnicu, tri ilustracije projekata i meme za cjenovnik. Onest se isporučuje lokalno, Georgia koristi sistemski font. GSAP pokreće uvodnu animaciju, a React Bits LiquidDrag služi za galeriju. Licence za Onest i LiquidDrag nalaze se u `licenses/`.
