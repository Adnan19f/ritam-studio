import fs from "node:fs";
import { format } from "prettier";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  MessageCircle,
  SunMoon,
  Menu,
  Clock3,
  Scissors,
  Activity,
  Amphora,
  Mail,
  Link as LinkIcon,
  Camera,
  Code2,
  UsersRound,
  CalendarDays,
  Plus,
  X,
  Aperture,
} from "lucide-react";

const icon = (component, size = 20) =>
  renderToStaticMarkup(
    createElement(component, { size, strokeWidth: 1.65, "aria-hidden": true }),
  );
const logo = `<svg viewBox="0 0 42 42" width="40" height="40" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width="5.2"><path d="M5 27 12 15M12 32 24 10M22 32 34 10M32 27l6-11"/></g></svg>`;
const email = "adnan.ba.fetic@gmail.com";
for (const lang of ["bs", "en"]) {
  const en = lang === "en";
  const t = (bs, eng) => (en ? eng : bs);
  const home = t("index.html", "en.html");
  const privacy = t("privatnost.html", "privacy.html"),
    terms = t("uslovi.html", "terms.html");
  const brand = `<a class="brand" href="./${home}" aria-label="Ritam Studio">${logo}<span>ritam<span class="brand-dot">.</span></span></a>`;
  const booking = t("Rezerviši demo", "Book a demo");
  const navLinks = [
    [t("Usluge", "Services"), "usluge"],
    [t("Projekti", "Projects"), "projekti"],
    [t("Cjenovnik", "Pricing"), "cjenovnik"],
    [t("Kontakt", "Contact"), "kontakt"],
  ];
  const projects = [
    [
      "Studio Forma",
      t("Frizerski salon", "Hair salon"),
      t(
        "Šišanje i feniranje imaju različito trajanje. Klijent bira uslugu i vidi termine u koje ona stane.",
        "A cut and a blow-dry take different amounts of time. Clients see openings that fit the service they choose.",
      ),
      t(
        "Metalne makaze i češalj na zelenoj podlozi",
        "Steel scissors and a comb on a sage surface",
      ),
    ],
    [
      "Pokret",
      t("Pilates studio", "Pilates studio"),
      t(
        "Polaznik pita za početničku grupu. Asistent objašnjava razliku između časova i upućuje ga na raspored.",
        "A newcomer asks about beginner classes. The assistant explains the options and points them to the schedule.",
      ),
      t(
        "Plava prostirka za pilates i drveni blok",
        "A blue Pilates mat beside a wooden exercise block",
      ),
    ],
    [
      "Glina",
      t("Kreativna radionica", "Creative workshop"),
      t(
        "Radionica keramike objavljuje vikend termine. Posjetilac bira datum i sprema termin u svoj kalendar.",
        "A pottery workshop publishes weekend sessions. Visitors choose a date and save it to their calendar.",
      ),
      t(
        "Keramička vaza i alat za oblikovanje gline",
        "A ceramic vase with a pottery carving tool",
      ),
    ],
  ];
  const plans = [
    [
      "Solo",
      "49",
      t("Za samostalni početak.", "For independent professionals."),
      t(
        "Jedan kalendar|Stranica za rezervacije|Pregled slobodnih termina",
        "One calendar|Booking page|Live availability",
      ),
    ],
    [
      "Studio",
      "99",
      t(
        "Za tim koji često odgovara na ista pitanja.",
        "For teams answering repeat questions.",
      ),
      t(
        "Sve iz paketa Solo|AI asistent za česta pitanja|Rezervacija kroz razgovor",
        "Everything in Solo|FAQ assistant|Booking from the chat",
      ),
    ],
    [
      "Partner",
      "189",
      t(
        "Za posao sa više radnih tokova.",
        "For businesses with multiple workflows.",
      ),
      t(
        "Sve iz paketa Studio|Prilagođavanje procesa|Dogovorena tehnička podrška",
        "Everything in Studio|Custom workflows|Agreed technical support",
      ),
    ],
  ];
  const calendarLink = `<a class="btn primary" href="#kalendar">${booking} ${icon(ArrowUpRight, 18)}</a>`;
  function header(other, inner) {
    const base = inner ? "./" + home : "";
    return `<a class="skip" href="#main">${t("Preskoči na sadržaj", "Skip to content")}</a><header class="site-head"><div class="wrap head-inner">${brand}<nav id="main-nav" aria-label="${t("Glavna navigacija", "Main navigation")}">${navLinks.map(([name, id]) => `<a href="${base}#${id}">${name}</a>`).join("")}</nav><div class="head-tools"><a class="lang" href="./${other}" lang="${en ? "bs" : "en"}" hreflang="${en ? "bs" : "en"}" aria-label="${en ? "Bosanski" : "English"}">${en ? "BS" : "EN"}</a><button class="icon-button js" id="theme" aria-label="${t("Promijeni temu", "Switch theme")}">${icon(SunMoon, 19)}</button><a class="btn header-book" href="${base}#kalendar">${booking} ${icon(ArrowUpRight, 16)}</a><button id="menu" class="icon-button js" aria-expanded="false" aria-controls="main-nav" aria-label="${t("Meni", "Menu")}">${icon(Menu)}</button></div></div></header>`;
  }
  function footer() {
    const socials = [
      ["Email", "mailto:" + email, Mail],
      ["LinkedIn", "https://www.linkedin.com/in/adnanfetic/", LinkIcon],
      ["Instagram", "https://www.instagram.com/adnqn_26.05/", Camera],
      [
        "Facebook",
        "https://www.facebook.com/profile.php?id=61586881935319",
        UsersRound,
      ],
      ["GitHub", "https://github.com/Adnan19f", Code2],
    ];
    return `<footer id="kontakt"><div class="wrap"><div class="foot-top"><div>${brand}<p>${t("Studio za automatizaciju termina", "Appointment automation studio")}</p></div><div><h2>Kontakt</h2><div class="socials">${socials.map(([n, u, i]) => `<a href="${u}" ${u.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${icon(i, 16)} ${n}</a>`).join("")}</div></div></div><div class="foot-base"><span>© 2026 Ritam Studio · ${t("Studentski projekat uz podršku AI alata", "Student project created with AI assistance")}</span><div><a href="./${privacy}">${t("Privatnost", "Privacy")}</a><a href="./${terms}">${t("Uslovi korištenja", "Terms of use")}</a></div></div></div></footer>`.replace(
      "<h2>Kontakt</h2>",
      en ? "<h2>Contact</h2>" : "<h2>Kontakt</h2>",
    );
  }
  const eyebrow = (s) => `<p class="kicker"><span class="dash"></span>${s}</p>`;
  const faqs = [
    [
      t("Mogu li isprobati rezervaciju?", "Can I try a booking?"),
      t(
        "Da. Izaberi slobodan termin u demonstracijskom kalendaru i potvrdi ga. Zauzeti termin nestaje iz ponude za sve posjetioce.",
        "Yes. Choose an available demo slot and confirm. That slot then disappears from availability for all visitors.",
      ),
    ],
    [
      t("Na šta asistent zna odgovoriti?", "What can the assistant answer?"),
      t(
        "Poznaje usluge, pakete, prikazane projekte i pravila rezervacije. Za individualnu ponudu uputit će te na kontakt studija.",
        "It knows the services, plans, example projects and booking rules. For a custom quote it will direct you to the studio.",
      ),
    ],
    [
      t(
        "Trebam li ostaviti lične podatke?",
        "Do I need to share personal details?",
      ),
      t(
        "Za probnu rezervaciju dovoljni su datum i vrijeme. Spremi potvrdu ako želiš kasnije otkazati termin.",
        "Only a date and time are needed for a demo booking. Keep the confirmation if you want to cancel later.",
      ),
    ],
    [
      t(
        "U kojoj su vremenskoj zoni termini?",
        "Which time zone does the calendar use?",
      ),
      t(
        "Svi termini prikazani su po vremenu Sarajeva. Datoteka za kalendar uvozi se u lokalno vrijeme tvog uređaja.",
        "All slots use Sarajevo time. The calendar file imports in the local time zone of your device.",
      ),
    ],
  ];
  const homepage = `<main id="main">
<section class="hero wrap"><div class="hero-copy">${eyebrow(t("Studio za automatizaciju", "Automation studio"))}<h1><span class="sr">Ritam Studio. </span>${t("Manje poruka.<br><em>Više vremena.</em>", "Fewer messages.<br><em>More time.</em>")}</h1><p class="lede">${t("Povezujemo AI asistenta i tvoj kalendar. Klijenti dobiju odgovor i rezervišu termin dok se ti posvetiš svom poslu.", "We connect an AI assistant to your calendar. Clients get an answer and book a time while you focus on your work.")}</p><div class="hero-actions">${calendarLink}<a class="text-link" href="#proces">${t("Kako radi", "How it works")} ${icon(ArrowDown, 16)}</a></div></div>
<figure class="hero-art"><div class="photo"><img src="./images/clock.webp" fetchpriority="high" width="1400" height="933" alt="${t("Narandžasti stoni sat s preklopnim brojčanikom", "An orange flip clock on a sunlit studio surface")}"></div><figcaption><span class="live-dot"></span> Sarajevo, BA <span class="clock-rule"></span><span id="local-clock">Europe/Sarajevo</span></figcaption></figure></section>
<div class="use-strip"><div class="wrap strip-inner"><span>${t("Dizajnirano za", "Designed for")}</span>${[
    [Scissors, t("Salone", "Salons")],
    [Activity, t("Studije pokreta", "Movement studios")],
    [Amphora, t("Radionice", "Workshops")],
  ]
    .map(([i, n]) => `<b>${icon(i, 25)}${n}</b>`)
    .join(
      "",
    )}</div><div class="wrap evidence"><p>${t("Na platformi Square Appointments 64% rezervacija u 2023. napravljeno je izvan perioda od 9 do 17 sati.", "On Square Appointments, 64% of bookings in 2023 were made outside the typical 9-to-5 hours.")} <a href="https://squareup.com/ca/en/press/client-loyalty-in-the-beauty-industry-ca" target="_blank" rel="noopener noreferrer">Square ↗</a></p></div></div>
<section id="usluge" class="section wrap split"><div>${eyebrow(t("O nama", "About us"))}<h2>${t("Dok ti radiš, <em>ko odgovara?</em>", "While you work, <em>who replies?</em>")}</h2><p>${t("Ritam je nastao iz mog hobija, izrade malih web alata. Želim pomoći ljudima koji rade rukama i s klijentima da im organizacija termina uzima manje vremena.", "Ritam grew out of my hobby of building small web tools. I want people who work with their hands and their clients to spend less time managing appointments.")}</p></div><div class="lines"><article>${icon(MessageCircle)}<div><h3>${t("Jedno pitanje, jasan odgovor", "One question, a clear answer")}</h3><p>${t("Dok traje tretman ili čas, asistent objašnjava usluge, trajanje i cijene iz dogovorene baze znanja.", "During a treatment or class, the assistant explains services, duration and prices from an agreed knowledge base.")}</p></div></article><article>${icon(CalendarDays)}<div><h3>${t("Jedan raspored za sve", "One shared schedule")}</h3><p>${t("Klijent bira iz slobodnih termina. Isti raspored koriste stranica i asistent, a potvrđeni termin odmah se zauzima.", "Clients choose from open slots. The site and assistant share a calendar, and a confirmed slot is taken immediately.")}</p></div></article></div></section>
<section id="projekti" class="section tinted"><div class="wrap">${eyebrow(t("Konceptni projekti", "Concept projects"))}<div class="section-title"><h2>${t("Ritam u praksi.", "Ritam at work.")}</h2><p>${t("Tri zamišljena biznisa, tri primjera kako se isti sistem prilagođava različitom radnom danu.", "Three fictional businesses show how one system fits three different working days.")}</p></div><div class="projects">${projects.map(([name, category, desc, alt], i) => `<article><button class="project-img js" type="button" data-gallery="${i}" aria-label="${t("Otvori galeriju", "Open gallery")} · ${name}"><img src="./images/project-${i}.webp" alt="${alt}" loading="lazy" width="724" height="724"><span>${icon(Aperture, 18)}</span></button><noscript><img src="./images/project-${i}.webp" alt="${alt}" width="724" height="724"></noscript><small>${category}</small><h3>${name}</h3><p>${desc}</p></article>`).join("")}</div></div></section>
<section id="proces" class="section wrap split"><div>${eyebrow(t("Proces", "Process"))}<h2>${t("Od pitanja <em>do termina.</em>", "From question <em>to booking.</em>")}</h2></div><ol class="steps">${[
    [
      t("Pitaj asistenta", "Ask the assistant"),
      t(
        "Napiši šta te zanima ili izaberi jednu od ponuđenih tema.",
        "Type a question or pick one of the suggested topics.",
      ),
    ],
    [
      t("Izaberi vrijeme", "Pick a time"),
      t(
        "Otvori kalendar iz razgovora ili direktno sa stranice. Pronađi slobodan termin.",
        "Open the calendar from the chat or the page and find an available slot.",
      ),
    ],
    [
      t("Potvrdi i spremi", "Confirm and save"),
      t(
        "Potvrdi izbor i preuzmi datoteku za svoj kalendar.",
        "Confirm the slot and download a file for your calendar.",
      ),
    ],
  ]
    .map(
      ([n, d], i) =>
        `<li><span>0${i + 1}</span><div><h3>${n}</h3><p>${d}</p></div></li>`,
    )
    .join("")}</ol></section>
<section id="cjenovnik" class="section tinted"><div class="wrap">${eyebrow(t("Cjenovnik", "Pricing"))}<div class="section-title"><h2>${t("Izaberi svoj ritam.", "Choose your rhythm.")}</h2><p>${t("Primjeri mjesečnih paketa za ovaj studentski koncept. Demonstracija je besplatna.", "Illustrative monthly plans for this student concept. The demo is free.")}</p></div><div class="plans">${plans
    .map(
      ([name, price, desc, items]) =>
        `<article><h3>${name}</h3><p>${desc}</p><div class="price">${price} <span>KM / ${t("mj.", "mo.")}</span></div><ul>${items
          .split("|")
          .map((v) => `<li>${v}</li>`)
          .join(
            "",
          )}</ul><a class="text-link" href="mailto:${email}?subject=Ritam%20%C2%B7%20${name}">${t("Pitaj za paket", "Ask about this plan")} ${icon(ArrowUpRight, 16)}</a></article>`,
    )
    .join("")}</div></div></section>
<section class="section wrap split"><div>${eyebrow("FAQ")}<h2>${t("Česta pitanja.", "Common questions.")}</h2></div><div class="faq">${faqs.map(([q, a]) => `<details><summary>${q} ${icon(Plus, 17)}</summary><p>${a}</p></details>`).join("")}</div></section>
<section id="kalendar" class="book-section"><div class="section wrap split"><div>${eyebrow(t("Demo kalendar", "Demo calendar"))}<h2>${t("Nađimo <em>termin.</em>", "Find <em>a time.</em>")}</h2><p>${t("Isprobaj rezervaciju od 30 minuta. Ovo je probni raspored studija. Za stvarni razgovor javi se e-mailom.", "Try a 30-minute booking in our shared demo calendar. For a real conversation, get in touch by email.")}</p><span class="time-note">${icon(Clock3, 17)} Europe/Sarajevo</span></div><div id="booking-root" class="booking-box"><p>${t("Za izbor termina uključi JavaScript ili nam se javi e-mailom.", "Enable JavaScript to choose a slot, or contact us by email.")}</p><a href="mailto:${email}">Email ${icon(ArrowUpRight, 14)}</a></div></div></section></main>`;
  const legal = (isPrivacy) => {
    const content = isPrivacy
      ? [
          [
            t("Ko vodi stranicu", "Who runs this site"),
            t(
              "Adnan Fetić vodi Ritam Studio kao obrazovni projekat. Za pitanja o podacima, ispravku ili brisanje možeš se javiti na",
              "Adnan Fetić operates Ritam Studio as an educational project. Send questions or requests for access, correction or deletion to",
            ) +
              ' <a href="mailto:' +
              email +
              '">' +
              email +
              "</a>.",
          ],
          [
            t("Rezervacije", "Bookings"),
            t(
              "Probni kalendar obrađuje izabrani datum, vrijeme i nasumičnu šifru rezervacije radi potvrde i otkazivanja. Ne traži ime, adresu e-pošte ni broj telefona. Aktivni podaci se čuvaju u privatnom spremištu Vercel Blob u Frankfurtu. Sačuvaj šifru za otkazivanje.",
              "The demo calendar uses the chosen date, time and a random booking code to confirm and cancel slots. It asks for no name, email address or phone number. Active records are held in private Vercel Blob storage in Frankfurt. Keep the code to cancel.",
            ),
          ],
          [
            t("Razgovor s asistentom", "Assistant conversations"),
            t(
              "Ponuđene teme koriste pripremljene odgovore. Kada pošalješ vlastito pitanje, njegov tekst može biti proslijeđen Anthropic API-ju radi prepoznavanja teme. Slanje je dobrovoljno. Molimo izostavi povjerljive i lične podatke. Aplikacija ne pohranjuje historiju poruka na serveru. Tehnički pružaoci usluga mogu obrađivati podatke izvan BiH.",
              "Suggested topics use prepared answers. When you submit your own question, its text may be sent to the Anthropic API to identify its topic. Sending it is optional. Please omit personal and confidential information. The application does not store a chat history on the server. Service providers may process data outside Bosnia and Herzegovina.",
            ) +
              ' <a href="https://privacy.anthropic.com/">Anthropic Privacy Center ↗</a>',
          ],
          [
            t("Uređaj, hosting i rokovi", "Device, hosting and retention"),
            t(
              "Tema se pamti u pregledniku do brisanja postavki. Broj poruka i posljednja potvrda čuvaju se u sesiji kartice. Aplikacija ne koristi marketinške kolačiće. Vercel obrađuje tehničke podatke potrebne za isporuku i zaštitu stranice, uključujući IP adresu. Za dnevno ograničenje zahtjeva koristi se kratkotrajna pseudonimna oznaka mrežne adrese koja se mijenja svaki dan. Zapisi probnih termina ističu najkasnije 30 dana nakon kreiranja.",
              "The browser remembers your theme until you clear it. The message count and latest booking confirmation are held for the tab session. The app uses no marketing cookies. Vercel processes technical data, including IP addresses, to deliver and protect the site. A short-lived pseudonymous network identifier changes daily and limits requests. Demo booking records expire within 30 days of creation.",
            ) +
              ' <a href="https://vercel.com/legal/privacy-policy">Vercel ↗</a>',
          ],
          [
            t("Tvoja prava", "Your rights"),
            t(
              "Zahtjev možeš poslati autoru. Ako smatraš da se podaci obrađuju protivno zakonu, možeš se obratiti Agenciji za zaštitu ličnih podataka u BiH. Otvaranjem vanjskog profila prelaziš na platformu koja primjenjuje vlastita pravila.",
              "Contact the author to exercise your rights. You may lodge a complaint with the Personal Data Protection Agency in Bosnia and Herzegovina. External profile links open platforms with their own policies.",
            ) + ' <a href="https://azlp.ba/">AZLP BiH ↗</a>',
          ],
        ]
      : [
          [
            t("Svrha demonstracije", "Purpose of the demo"),
            t(
              "Stranica prikazuje studentsku viziju malog studija. Projekti i cijene su ilustrativni. Rezervacija zauzima probni termin i ne predstavlja plaćenu uslugu niti dogovoren sastanak sa stvarnom osobom.",
              "This site presents a student’s concept for a small studio. Projects and prices are illustrative. Booking occupies a demo slot and does not purchase a service or schedule a meeting with a real person.",
            ),
          ],
          [
            t("Pošteno korištenje", "Fair use"),
            t(
              "Biraj samo termine koje želiš isprobati. Svoju šifru koristi za otkazivanje. Čuvaj tuđe podatke i koristi asistenta za pitanja o studiju.",
              "Only reserve slots you want to try. Use your own code to cancel. Respect other people’s data and use the assistant for questions about the studio.",
            ),
          ],
          [
            t("AI i autorski rad", "AI and creative work"),
            t(
              "Koncept, tekst, kod i ilustrativne fotografije razvijeni su uz AI podršku. Razgovaraš s automatizovanim asistentom koji može pogrešno prepoznati pitanje. Za individualnu ponudu ili provjeru odgovora kontaktiraj autora. Galerija koristi React Bits LiquidDrag.",
              "The concept, copy, code and illustrative photography were developed with AI assistance. The automated assistant may misunderstand a question. Contact the author to verify an answer or discuss a quote. The gallery uses React Bits LiquidDrag.",
            ),
          ],
          [
            t("Kontakt", "Contact"),
            '<a href="mailto:' + email + '">' + email + "</a>",
          ],
        ];
    return `<main id="main" class="wrap legal"><a class="text-link" href="./${home}">← ${t("Početna", "Home")}</a><h1>${isPrivacy ? t("Politika privatnosti", "Privacy policy") : t("Uslovi korištenja", "Terms of use")}</h1>${content.map(([title, body]) => `<section><h2>${title}</h2><p>${body}</p></section>`).join("")}</main>`;
  };
  for (const [file, other, body, title] of [
    [
      home,
      t("en.html", "index.html"),
      homepage,
      t("Manje poruka. Više vremena.", "Fewer messages. More time."),
    ],
    [
      privacy,
      t("privacy.html", "privatnost.html"),
      legal(true),
      t("Politika privatnosti", "Privacy policy"),
    ],
    [
      terms,
      t("terms.html", "uslovi.html"),
      legal(false),
      t("Uslovi korištenja", "Terms of use"),
    ],
  ]) {
    const inner = file !== home;
    fs.writeFileSync(
      file,
      await format(
        `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="description" content="${t("Ritam Studio povezuje AI asistenta i kalendar za male biznise. Istraži usluge i isprobaj rezervaciju.", "Ritam Studio connects an assistant to a shared calendar for small businesses. Explore our services and try a booking.")}"><title>Ritam Studio · ${title}</title><link rel="icon" href="./favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="./src/style.css"><script src="/theme.js"></script></head><body>${header(other, inner)}${body}${footer()}${inner ? "" : `<button class="launcher js" id="launcher" aria-expanded="false" aria-controls="chat-panel">${icon(MessageCircle, 19)}<span>${t("Pitaj Ritam", "Ask Ritam")}</span></button><aside id="chat-panel" hidden></aside><dialog id="gallery-dialog"><form method="dialog"><button class="icon-button" aria-label="${t("Zatvori", "Close")}">${icon(X)}</button></form><div id="gallery-root"></div></dialog>`}<script type="module" src="./src/main.js"></script></body></html>`,
        { parser: "html", printWidth: 100 },
      ),
    );
  }
}
