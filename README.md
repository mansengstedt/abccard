# ABC-kort

Interaktivt läsinlärningsspel för barn 3–6 år. Ett kort visar ett ord med versaler (t.ex. **SOL**).
Barnet pekar på rätt bild (eller, i en senare version, säger ordet). Rätt svar vänder kortet och visar bilden,
en röst säger "Bravo, det var rätt!" och spelet går vidare till nästa kort.

## Teknik

| Del      | Teknik |
|----------|--------|
| Frontend | React 19 + Vite + TypeScript (`frontend/`) |
| Backend  | Java 25, Spring Boot 4 (Web MVC, Data JPA, Validation) |
| Databas  | PostgreSQL (startas automatiskt via `compose.yaml`), Liquibase-migreringar |
| Säkerhet | Spring Security: sessionsinloggning för administratör, CSRF-cookie `XSRF-TOKEN` → header `X-XSRF-TOKEN` |
| Röst     | Web Speech API i webbläsaren (text-till-tal nu, taligenkänning förberett) |

## Starta

```bash
# Backend (startar Postgres i Docker via spring-boot-docker-compose)
./mvnw spring-boot:run

# Frontend
cd frontend
npm install
npm run dev          # http://localhost:5173  (proxar /api till :8199)
```

`vite` lyssnar på alla nätverksgränssnitt (`host: true`), så spelet kan testas på mobilen via
`http://<datorns-ip>:5173`. Obs: taligenkänning i webbläsare kräver https (eller localhost) – använd
ngrok för det, se [Spela via ngrok](#spela-via-ngrok).

Swagger UI: http://localhost:8199/swagger-ui.html

### Administratör

Vid första start skapas en administratör om ingen finns. Namn och lösenord sätts med miljövariabler:

```bash
ABCCARD_ADMIN_NAME=Måns ABCCARD_ADMIN_PASSWORD='ditt-lösenord' ./mvnw spring-boot:run
```

Utan `ABCCARD_ADMIN_PASSWORD` genereras ett slumpat lösenord som skrivs **en gång** i loggen
(`Skapade administratören 'Admin' med genererat lösenord: …`). Lösenordet kan sedan bytas i appen
(*Byt lösenord* när man är inloggad). Variablerna används bara när ingen administratör finns.

## Spelets funktioner (version 1)

- **Användare utan inloggning**: välj spelare genom att klicka på foto/figur. Max antal barn (default 5) styrs i DB.
  Foto kan tas med mobilkameran direkt i formuläret.
- **Versaler**: alla texter i gränssnittet (knappar, fält, rubriker, dialoger) visas med versaler, eftersom barnen
  lär sig dem först. Det görs med CSS (`text-transform`), så uppläsningen använder vanlig stavning.
- **Byt namn**: ⚙️ → *Namn* (spara med ✔️ eller Enter).
- **Byt profilbild**: ⚙️ → *Byt profilbild* i spelet (nytt foto eller en figur), eller 📷 på startsidan i administratörens *Ändra*-läge.
- **Administratör** (🔑): klicka på administratörens foto och ange lösenord. Inloggad administratör kan
  spela som vanligt, logga ut (🚪 i spelet eller *Logga ut* på startsidan), byta lösenord och i *Ändra*-läget
  byta bild på och ta bort användare. Administratören kan inte ta bort sig själv, och den sista administratören
  kan inte tas bort. Barnen behöver aldrig logga in.
- **Kategorier** med symboler: 🐾 Djur, 🌳 Natur, 🍽️ Mat, 🍎 Frukt, 🥕 Grönsaker, 🏠 Hemföremål, 🤖 Maskiner,
  🚗 Fordon, 🧸 Leksaker, 🔢 Siffror (NOLL–TIO), 🚩 Flaggor (de nordiska länderna), 👨‍👩‍👧 Familj, 👫 Kompisar, ✨ Övrigt. Under ⚙️ → *Kategorier* väljer spelaren en eller flera
  kategorier, eller *Alla* (default). Valda kategorier visas som symboler överst i spelet.
- **Nivå** visas överst i spelet som en trappa med fem steg; aktuell nivå är ifylld med siffran i steget.
  **Ett kort kan ingå i flera nivåer** (t.ex. 1, 2 och 3), vilket väljs i kortadministrationen.
- **Kortadministration** (inloggad administratör → *🃏 Kort*): korten sorteras på kategori, nivå och ord
  (på administratörens språk); filtrera på kategori/nivå, skapa nya kort, ändra ord,
  nivå, kategori och emoji, ta bort kort samt **koppla ett foto till ett kort**. Fotot visas i stället för emojin, både
  på kortets baksida och som ledtrådsbild. Passar bra för Familj och Kompisar, t.ex. kortet MAMMA med ett foto på mamma.
- **Kortläge** väljs med knapparna 🔤 *Text* / 🖼️ *Symbol* ovanför kortet eller under ⚙️ → *Kortläge* (sparas per spelare):
  - **TEXT**: ordet med versaler på framsidan, bilden på baksidan. Ledtråden visar bilder att välja bland.
  - **SYMBOL**: bilden på framsidan, ordet på baksidan. Barnet skriver ordet i fältet under kortet (visas alltid med
    versaler) eller väljer bland ord i ledtråden (t.ex. MAMMA, PAPPA, FARMOR – ord från samma kategori föredras).
- **Fonetisk rättning** av inskrivna (och framöver talade) ord, se `PhoneticMatcher`: ord som låter likadant godkänns
  även om de är felstavade, t.ex. MAMA → MAMMA, ELIFANT → ELEFANT, SJÖLDPADA → SKÖLDPADDA, JIRAF → GIRAFF,
  men inte PAPPA → MAMMA. Stavningar som låter lika slås ihop (CK/K, C/K/S, Z/S, W/V, mjukt G/J, SJ/SCH/SK, TJ/KJ,
  Ä/E, Å/O, dubbelteckning) och närliggande ljud (B/P, D/T, G/K, F/V, M/N …) räknas som halva fel.
  Tillåtet antal fel är `speech.max.distance` (1) plus 1 för ord med minst 6 ljud och plus 1 till från 9 ljud.
- **Kort** med 3D-vändning och färgglada bokstäver som alltid ryms på en rad.
- **Knappar under kortet**: 🔄 *Visa baksidan* och 💡 *Visa en ledtråd*.
- **Ledtråd**: N bilder (N = `hint.image.count` i DB) varav en är rätt. Bilder från samma nivå föredras.
- **Rätt svar** → kortet vänds, röst säger beröm, automatiskt nästa kort efter ~2,6 s.
- **Fel svar** → kortet skakar, bilden tonas ut, röst säger "Prova med ett annat ord".
- **Nästa kort** ➡️ och **föregående kort** ⬅️ ovanför kortet. Ett kort man går tillbaka till och redan klarat ger
  inte stjärna eller present igen.
- **Slumpning**: kort som visats många gånger under sessionen får mindre chans (vikt 1/(1+n)², se `WeightedPicker`).
  Räkningen börjar om när man byter användare, kategori, nivå eller språk.
- **Inställningar per spelare** (⚙️): språk (sv/en), kortläge, nivå 1–5, kategorier, ljud av/på, belöning efter 1/3/5/10 rätt eller av,
  svarsläge (Klick; Tal och Tal+klick visas men är avstängda i v1).
- **Belöningar**: efter X rätt får barnet ett föremål (glass, ballong, nalle …) som sparas och visas på hyllan
  längst ned, tillsammans med stjärnor som visar hur nära nästa belöning man är.
  Under ⚙️ → *Nollställ presenter* tas spelarens presenter bort och räkningen börjar om från noll.

## Mobil och iPad

Layouten anpassar sig efter skärmens bredd, höjd och orientering:

| Enhet | Layout |
|-------|--------|
| Telefon stående | En kolumn. Kortets storlek räknas från både bredd och synlig höjd (`dvh`), min 240 px. Visas ledtråden på en liten telefon scrollas den fram. |
| Telefon liggande | Kortet till vänster, knappar/svar/ledtråd till höger; kompakt topp och presenthylla. |
| iPad stående | Större text (18 px bas), knappar, ledtrådar och kort (upp till 640 px). |
| iPad liggande / dator | Som liggande telefon men i surfplattestorlek. |

- **Safe areas**: marginaler för notch, rundade hörn och hemindikator (`viewport-fit=cover`, `env(safe-area-inset-*)`).
- **Pekskärm**: stora tryckytor (minst 44 px), ingen dubbeltryck-zoom (`touch-action: manipulation`), ingen meny vid
  långt tryck på bilder, ingen "dra för att uppdatera". Fält har minst 16 px text så att iOS inte zoomar in.
  Zoom med två fingrar är tillåten (tillgänglighet).
- **Inställningar och kortformulär** öppnas som ett blad nerifrån på telefon.
- **Ljud på iPhone/iPad**: Safari spelar bara upp tal som startats av ett tryck; talsyntesen låses upp vid första trycket.
  Fel svar ger en kort vibration på Android.
- **Installera på hemskärmen** (helskärm, egen ikon): Safari → Dela → *Lägg till på hemskärmen*, eller Chrome på
  Android → *Installera app*. Se `frontend/public/manifest.webmanifest` och ikonerna i `frontend/public/`.
  Testa på telefonen via `http://<datorns-ip>:5173` (samma nätverk), eller via ngrok utanför hemmanätet.

## Spela via ngrok

Med [ngrok](https://ngrok.com) kan spelet nås från internet, t.ex. från en mobil som inte är på samma
nätverk. ngrok ger dessutom **https**, vilket webbläsare kräver för mikrofonen (taligenkänning) och för
att installera appen på hemskärmen.

Det räcker med **en** tunnel, till frontenden: Vite proxar `/api` vidare till backend (8199), och
databasen nås bara av backend. Gratisplanen räcker därför.

```bash
# 1. Databas och backend (som vanligt) – varje steg i en egen terminal
docker compose up -d
ABCCARD_ADMIN_PASSWORD='ett-starkt-lösenord' ./mvnw spring-boot:run -Dspring-boot.run.profiles=postgresql

# 2. Frontend
cd frontend && npm run dev

# 3. Tunnel till frontenden – kör från projektroten, där ngrok-policy.yml ligger
ngrok http 5173 --url https://<din-domän>.ngrok-free.dev --traffic-policy-file ngrok-policy.yml
```

Engångsinställning innan första tunneln:

1. Skapa ett konto på ngrok.com och installera ngrok (t.ex. `brew install ngrok`).
2. Logga in agenten med din token (dashboard → *Your Authtoken*):
   ```bash
   ngrok config add-authtoken <din-token>
   ```
3. Hämta din fasta dev-domän (dashboard → *Domains*) och använd den i `--url`. Då får spelet samma adress
   varje gång. Utan `--url` får tunneln en adress som ngrok väljer.
4. Skapa `ngrok-policy.yml` i projektroten med ett lösenord framför hela appen (filen ignoreras av git):
   ```yaml
   on_http_request:
     - actions:
         - type: basic-auth
           config:
             realm: "ABC-kort"
             credentials:
               - "familj:byt-till-ett-eget-losenord"
   ```
   - `familj` är bara användarnamnet till låset, inte en spelare i appen. Välj namn och lösenord fritt.
   - Lösenordet ska vara 8–128 tecken. Använd bara a–z, A–Z, siffror, `-` och `_`; å/ä/ö kan kodas olika av
     olika webbläsare och då inte godkännas. `realm` (rubriken i inloggningsrutan) måste vara ASCII.
   - Fler rader under `credentials` ger fler inloggningar (högst 10), t.ex. en egen för mor- och farföräldrar.

ngrok skriver ut `Forwarding https://<din-domän>.ngrok-free.dev -> http://localhost:5173`. Öppna adressen,
skriv användarnamn och lösenord från `ngrok-policy.yml` i webbläsarens inloggningsruta och välj sedan spelare
som vanligt. Stäng tunneln med Ctrl+C.

Det som gör att det fungerar:

| Var | Inställning | Varför |
|-----|-------------|--------|
| `frontend/vite.config.ts` | `server.allowedHosts` med ngroks domäner | Vite svarar annars *Blocked request. This host is not allowed.* |
| `frontend/vite.config.ts` | proxy med `changeOrigin: false` | backend ser ngrok-domänen i `Host`, inte `localhost:8199` |
| `application.yaml` | `server.forward-headers-strategy: native` | backend läser `X-Forwarded-Proto: https` från ngrok och ser samma origin som webbläsaren; annars nekas POST/PUT/DELETE med 403 (CORS) |

Bra att veta:

- **Varningssida**: på gratisplanen visar ngrok en varningssida första gången en webbläsare öppnar adressen.
  Tryck *Visit Site*; därefter fungerar appen som vanligt i den webbläsaren.
- **Allt är publikt** för den som har adressen och lösenordet: spelet, barnens namn och foton. Använd även ett
  starkt administratörslösenord och stäng tunneln när ni inte spelar.
- Utvecklingsservern (Vite) är inte gjord för produktion, men fungerar bra för att spela hemma via ngrok.

## Konfiguration i databasen (`game_setting`)

| Nyckel | Default | Betydelse |
|--------|---------|-----------|
| `hint.image.count` | 3 | Antal ledtrådsbilder (inkl. rätt) |
| `speech.max.distance` | 1 | Grundtolerans för inskrivna och talade svar (fonetiskt avstånd), se *Fonetisk rättning* |
| `reward.default.every` | 3 | Standard för nya spelare: antal rätt per belöning |
| `player.max.count` | 5 | Max antal spelare |

## Datamodell

- `player` – namn, foto (bytea) eller emoji-avatar, roll (`PLAYER`/`ADMIN`), lösenordshash (admin), språk, nivå, kortläge (`TEXT`/`SYMBOL`), ljud, svarsläge, belöningsintervall
- `card` – kategori, emoji/bild-URL och `photo_updated_at` (satt när foto finns)
- `card_level` – nivåerna (1–5) ett kort ingår i; ett kort kan ha flera
- `card_photo` – uppladdat foto per kort (egen tabell så att bilddata inte läses i onödan)
- `category` – kategorier med symbol (`icon`), namn på svenska och engelska och sorteringsordning
- `player_category` – spelarens valda kategorier (inga rader = alla)
- `card_text` – ordet per språk (`sv`, `en`)
- `reward`, `player_reward` – belöningar och vad varje spelare har samlat
- `game_setting` – nyckel/värde-inställningar ovan

En **bild** (`card.image`, `reward.image`) är antingen en emoji eller en URL/sökväg, t.ex. `/images/sol.png`.
Ett uppladdat foto (`card_photo`) går före `card.image`. 76 kort i 14 kategorier och 12 belöningar seedas av Liquibase;
Familj och Kompisar är tomma och fylls med egna kort och foton.

## REST-API

| Metod | Sökväg | Beskrivning |
|-------|--------|-------------|
| GET | `/api/players` | Lista spelare |
| POST | `/api/players` (multipart: `name`, `avatar?`, `photo?`) | Skapa spelare |
| PUT | `/api/players/{id}` | Uppdatera inställningar (alla fält valfria; `categories: []` = alla) |
| PUT | `/api/players/{id}/photo` (multipart) | Byt foto |
| GET | `/api/players/{id}/photo` | Hämta foto |
| DELETE | `/api/players/{id}` | Ta bort spelare (**admin**) |
| DELETE | `/api/players/{id}/photo` | Ta bort foto, använd figur |
| GET | `/api/players/{id}/rewards?language=sv` | Insamlade belöningar |
| DELETE | `/api/players/{id}/rewards` | Nollställ presenter och räknaren mot nästa present |
| GET | `/api/categories?language=sv` | Kategorier med symbol |
| GET | `/api/game/next?language=sv&level=1&excludeCardId=&categories=ANIMALS&categories=FRUIT` | Slumpa nästa kort (utan `categories` = alla) |
| POST | `/api/game/next` | Som ovan men med `{language, level, excludeCardId, categories, shownCounts}`: kort som visats ofta i sessionen får mindre chans (vikt 1/(1+n)²) |
| GET | `/api/game/cards/{id}/hint?language=sv&mode=TEXT` | Ledtråd: bilder (`mode=TEXT`) eller ord (`mode=SYMBOL`) |
| POST | `/api/game/answer` | Rätta svar: `{playerId, cardId, language}` plus `selectedCardId`, `typedText` eller `spokenText` |
| GET | `/api/cards` | Lista alla kort |
| POST | `/api/cards` | Ladda in kort (**admin**), t.ex. `[{"levels":[1,2],"category":"NATURE","image":"☀️","words":{"sv":"SOL","en":"SUN"}}]` (`level` för en enda nivå fungerar också) |
| PUT | `/api/cards/{id}` | Ändra kort (**admin**), alla fält valfria |
| DELETE | `/api/cards/{id}` | Ta bort kort (**admin**) |
| GET | `/api/cards/{id}/photo` | Kortets foto |
| PUT | `/api/cards/{id}/photo` (multipart `photo`) | Koppla foto till kort (**admin**) |
| DELETE | `/api/cards/{id}/photo` | Ta bort fotot (**admin**) |
| GET | `/api/auth/me` | Inloggad administratör (200) eller ingen (204); sätter CSRF-cookien |
| POST | `/api/auth/login` | `{playerId, password}` |
| POST | `/api/auth/logout` | Logga ut |
| PUT | `/api/auth/password` | `{currentPassword, newPassword}` |
| GET | `/api/settings` | Aktuella spelinställningar |

## Förberett för tal (nästa steg)

- Backend tar redan emot `spokenText` i `/api/game/answer` och rättar det fonetiskt på samma sätt som inskrivna ord
  (matchar även enskilt ord i en fras som "en sol").
- `frontend/src/speech.ts` har `listenOnce(language)` som returnerar taligenkänningens alternativ.
  Det som återstår är en mikrofonknapp i `Game.tsx` för läge `VOICE`/`BOTH` som skickar alternativen som `spokenText`
  (och att aktivera knapparna i `SettingsPanel.tsx`).
- Taligenkänning via Web Speech API fungerar i Chrome/Edge/Safari men skickar ljud till webbläsarleverantörens tjänst.
  Ett alternativ är att spela in ljud i frontend och transkribera i backend (t.ex. Whisper via Spring AI).
