# Naš planetek

Učna igra iz geografije in zgodovine za 7., 8. in 9. razred osnovne šole. Učenec dobi nalogo, klikne na zemljevid in vidi pravilni odgovor, točke in zanimivost iz učne snovi.

| Mapa | Vsebina |
| --- | --- |
| `frontend` | Aplikacija (Next.js) in knjižnica komponent |
| `backend` | API (Express) in baza (PostgreSQL z Drizzle) |

## Zagon z Dockerjem

Potrebuješ samo Docker Desktop. V korenu repozitorija zaženi:

```bash
docker compose up --build -d
```

Gradnja slik ob prvem zagonu lahko traja nekaj minut. Backend ob zagonu sam izvede migracije in pripravi vprašanja, datotek `.env` ni treba ustvarjati.

| Storitev | Naslov |
| --- | --- |
| Aplikacija | [http://localhost:3000](http://localhost:3000) |
| API | [http://localhost:8080/api](http://localhost:8080/api/questions?type=cities) |
| Baza | `localhost:5434` |

Po `git pull` isti ukaz zaženi znova, da se sliki posodobita.

## Nastavitve

Privzete vrednosti so primerne za razvoj. Če jih želiš spremeniti, jih zapiši v datoteko `.env` v korenu repozitorija.

| Spremenljivka | Privzeto | Opomba |
| --- | --- | --- |
| `FRONTEND_PORT` | `3000` | Ob spremembi prilagodi tudi `CORS_ORIGIN` |
| `BACKEND_PORT` | `8080` | Ob spremembi prilagodi tudi `PUBLIC_API_URL` |
| `DB_PORT` | `5434` | Vrata baze na tvojem računalniku |
| `PUBLIC_API_URL` | `http://localhost:8080/api` | Naslov API-ja, ki ga kliče brskalnik. Zapeče se ob gradnji, zato je po spremembi potreben `--build` |
| `CORS_ORIGIN` | `http://localhost:3000` | Naslov aplikacije, ki sme klicati API |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `nas-planetek` | Veljajo ob prvem ustvarjanju baze. Na strežniku nastavi svoje geslo |
| `JWT_SECRET` | Vrednost za razvoj | Ključ za podpisovanje žetonov, vsaj 32 znakov. Na strežniku nastavi svojo naključno vrednost |

## Zgodovinski kviz

Način **Zgodovina** ponuja datirane prereze zemljevida (1914, 1917, 1921, 1939, 1941, 1944), okupacijska
območja in približen potek fronte. Učni cilji, viri in dva primera so opisani v
[docs/zgodovina-zemljevidi.md](docs/zgodovina-zemljevidi.md), izvor podatkov o zemljevidih pa v
[frontend/ui/api/history/README.md](frontend/ui/api/history/README.md).
