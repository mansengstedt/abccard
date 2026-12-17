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
| PWA      | Manifest, ikoner och service worker (`vite-plugin-pwa`), se [Installera som PWA](#installera-som-pwa) |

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

Swagger UI: http://localhost:8199/swagger-ui.html (OpenAPI-JSON: http://localhost:8199/v3/api-docs). Alla anrop är
dokumenterade på svenska, grupperade som Inloggning, Inställningar, Kategorier, Kort, Spel och Spelare. Anrop som
ändrar något kräver CSRF-token: kör först `GET /api/auth/me`, därefter skickar Swagger UI headern `X-XSRF-TOKEN`
automatiskt. Kortändringar och borttagning av spelare kräver dessutom inloggad administratör (`POST /api/auth/login`).

### Administratör

Vid första start skapas en administratör om ingen finns. Namn och lösenord sätts med miljövariabler:

```bash
ABCCARD_ADMIN_NAME=Måns ABCCARD_ADMIN_PASSWORD='ditt-lösenord' ./mvnw spring-boot:run
```

Utan `ABCCARD_ADMIN_PASSWORD` genereras ett slumpat lösenord som skrivs **en gång** i loggen
(`Skapade administratören 'Admin' med genererat lösenord: …`). Lösenordet kan sedan bytas i appen
(*Byt lösenord* när man är inloggad). Variablerna används bara när ingen administratör finns.

## Spelets funktioner

- **Användare utan inloggning**: välj spelare genom att klicka på foto/figur. Max antal barn (default 5) styrs i DB.
  Foto kan tas med mobilkameran direkt i formuläret.
- **Versaler**: alla texter i gränssnittet (knappar, fält, rubriker, dialoger) visas med versaler, eftersom barnen
  lär sig dem först. Det görs med CSS (`text-transform`), så uppläsningen använder vanlig stavning.
- **Byt namn**: ⚙️ → *Namn* (spara med ✔️ eller Enter).
- **Byt profilbild**: ⚙️ → *Byt profilbild* i spelet (nytt foto eller en figur), eller 📷 på startsidan i administratörens *Ta bort spelare*-läge.
- **Vuxenmeny** (⋯ i startsidans övre högra hörn, **håll inne i 1,5 sekunder**; ett kort tryck visar bara
  *Håll inne för vuxenmenyn*): här finns *＋ Ny spelare* (för alla vuxna, ingen inloggning) och administratörens
  inloggning. Barnen ser bara sina foton och lockas inte att lägga till spelare.
- **Administratör** (🔑 i vuxenmenyn): ange lösenord; därefter visas startsidan med administratörens
  val: 🃏 *Kort*, 🗑️ *Ta bort spelare* (tryck på spelaren; borttagningen kan ångras i 8 sekunder),
  🔒 *Byt lösenord* och 🚪 *Logga ut*. Välj 🔑 i vuxenmenyn igen för att spela som administratör. Administratören kan inte
  ta bort sig själv. Barnen behöver aldrig logga in.
- **Kategorier** med symboler: 🐾 Djur, 🌳 Natur, 🍽️ Mat, 🍎 Frukt, 🥕 Grönsaker, 🏠 Hemföremål, 🤖 Maskiner,
  🚗 Fordon, 🧸 Leksaker, 🔢 Siffror (NOLL–TIO), 🚩 Flaggor (de nordiska länderna), 👨‍👩‍👧 Familj, 👫 Kompisar,
  🖐️ Kroppsdelar, 🧚 Sagofigurer, 🎨 Färger, 👕 Kläder, 🔷 Former, 🪐 Planeter (alla åtta, Jorden och Saturnus som
  emoji, övriga som egna SVG-bilder), 🐶 Paw Patrol (namnen stavade som de låter på svenska, t.ex. SKAJ, RUBBEL;
  bilderna är emojis för figurens roll eller fordon), ✨ Övrigt och 🧒 Speldeltagare (se nedan). Under ⚙️ → *Kategorier* väljer spelaren en eller flera
  kategorier, eller *Alla* (default). Valda kategorier visas som symboler överst i spelet (🗂️ = Alla), med en liten
  siffra för antalet kort på vald nivå. **Håll inne symbolerna** (0,6 s, en linje fylls) så öppnas en meny med alla
  kategorier och deras antal kort, samma val som i inställningarna; stäng med ✔️ eller ett tryck utanför.
- **Bokstäver** 🔤 (för de yngsta, t.ex. 3-åringar): en specialkategori där varje kort är en enda bokstav och bilden är
  något som börjar på bokstaven (B = ⚽ boll, H = 🏠 hus, S = ☀️ sol). Ett kort per svensk bokstav A–Ö, nivå 1 och 2;
  Å, Ä, Ö och Y finns bara på svenska. I textläge visas bokstaven och ledtråden är bilder; i symbolläge visas bilden och
  ledtråden är bokstäver. Ledtrådarna hämtas bara bland bokstavskorten, så alternativen har alltid olika
  begynnelsebokstäver, och bokstavskort blandas aldrig in i ledtrådar för vanliga kort. Kategorin ingår inte i *Alla*
  utan väljs uttryckligen. Ett skrivet svar måste vara exakt rätt bokstav; ett talat svar godkänns också när barnet
  säger bokstavens namn ("be", "ess"). Undantag: X har en röntgenbild (X-ray), eftersom det inte finns någon emoji för
  xylofon – ladda gärna upp ett eget foto på kortet.
- **Speldeltagare** 🧒: varje barn får automatiskt ett kort med sitt namn (versaler, samma ord på svenska och engelska)
  och sitt foto eller sin figur, på alla nivåer 1–5. Korten följer spelarna: ny spelare → nytt kort, byte av namn,
  figur eller foto → kortet ändras, spelaren tas bort → kortet försvinner (`card.player_id`, `PlayerCardService`).
  Det egna namnkortet kommer upp dubbelt så ofta vid slumpad ordning. Välj kategorin för en runda med syskonens
  namn; i textläge blir ledtrådarna syskonens foton. Administratörer får inget kort. Spelarkorten syns i
  kortadministrationen men ändras via spelaren, och kategorin tar inte emot vanliga kort.
- **Ljuda** 🔊: ett tryck på en bokstav säger bokstavens *ljud* ("sss", inte "ess"); 🔊 i kortets hörn ljudar hela
  ordet S–O–L medan bokstäverna lyser i tur och ordning, och säger sedan ordet. Ljuden är närmevärden från talsyntesen
  (`LETTER_SOUNDS` i `speech.ts`), med dubbla konsonanter (mmm, sss) och en kort vokal efter P, T, K.
- **Guide första gången** (*avstängd*): visar och säger steg för steg vad man kan göra (vända, svepa, ljuda, ledtråd,
  mikrofon, spela upp) och låter det som ska tryckas på pulsera, med ⚙️ → *Visa guiden igen*. Avstängd eftersom den
  inte fungerade för små barn; slås på igen med `firstTimeGuide: true` i `frontend/src/features.ts`.
- **Påminnelser**: rör barnet inte skärmen på 12 sekunder påminner appen med rösten (högst två gånger per kort).
- **Anpassad svårighet**: efter två fel svar på samma kort blir det lättare – ledtråden visar bara rätt alternativ och
  ett fel, och vid tal säger appen vilket ljud ordet börjar med. Varje barns rätt och fel per kort sparas
  (`card_progress`): missade ord kommer oftare, ord som barnet kan mer sällan (faktor `(1 + fel) / (1 + rätt/2)`,
  0,4–3, se `GameService.progressFactor`).
- **Nivå** visas överst i spelet som en trappa med fem steg; aktuell nivå är ifylld med siffran i steget.
  **Tryck på ett steg** för att byta till den nivån direkt (även trappan under ⚙️ → *Nivå*); ett nytt kort hämtas.
  **Ett kort kan ingå i flera nivåer** (t.ex. 1, 2 och 3), vilket väljs i kortadministrationen.
- **Kortadministration** (inloggad administratör → *🃏 Kort*): korten sorteras på kategori, nivå och ord
  (på administratörens språk); filtrera på kategori/nivå, skapa nya kort, ändra ord,
  nivå, kategori och emoji, ta bort kort samt **koppla ett foto till ett kort**. Fotot visas i stället för emojin, både
  på kortets baksida och som ledtrådsbild. Passar bra för Familj och Kompisar, t.ex. kortet MAMMA med ett foto på mamma.
- **Kortläge** väljs med knapparna 🔤 *Text* / 🖼️ *Symbol* ovanför kortet eller under ⚙️ → *Kortläge* (sparas per spelare):
  - **TEXT**: ordet med versaler på framsidan, bilden på baksidan. Ledtråden visar bilder att välja bland.
  - **SYMBOL**: bilden på framsidan, ordet på baksidan. Barnet skriver ordet i fältet under kortet (visas alltid med
    versaler) eller väljer bland ord i ledtråden (t.ex. MAMMA, PAPPA, FARMOR – ord från samma kategori föredras).
- **Fonetisk rättning** av inskrivna och talade ord, se `PhoneticMatcher`: ord som låter likadant godkänns
  även om de är felstavade, t.ex. MAMA → MAMMA, ELIFANT → ELEFANT, SJÖLDPADA → SKÖLDPADDA, JIRAF → GIRAFF,
  men inte PAPPA → MAMMA. Stavningar som låter lika slås ihop (CK/K, C/K/S, Z/S, W/V, mjukt G/J, SJ/SCH/SK, TJ/KJ,
  Ä/E, Å/O, dubbelteckning) och närliggande ljud (B/P, D/T, G/K, F/V, M/N …) räknas som halva fel.
  Tillåtet antal fel är `speech.max.distance` (1) plus 1 för ord med minst 6 ljud och plus 1 till från 9 ljud.
- **Kort** med 3D-vändning och färgglada bokstäver som alltid ryms på en rad.
- **Knappar under kortet**: 🔄 *Vänd kortet* (ordet sägs när baksidan visas), 💡 *Visa en ledtråd*,
  🎤 *Säg ordet* (svarsläge Tal eller Tal + klick, se [Svara med rösten](#svara-med-rösten)) och ▶/■ *Spela upp/Stoppa*.
- **Kortlek**: kortet ligger på en kortlek, och varje nytt kort "delas ut" från leken.
- **Uppspelning** (▶ eller långt tryck på kortet): kortet visas i valt kortläge, vänds (ordet sägs), och nästa kort
  delas ut, om och om igen. En list under kortet räknar ner (blå till vändningen, gul till nästa kort). Tiderna ställs in
  per spelare under ⚙️ → *Uppspelning* (standard 3 + 2 sekunder, 1–30). Ger inga stjärnor eller presenter.
- **Gester** på iPhone/iPad: se [Gester](#gester).
- **Ledtråd**: N bilder (N = `hint.image.count` i DB) varav en är rätt. Bilder från samma nivå föredras.
- **Rätt svar** → kortet vänds, röst säger beröm, automatiskt nästa kort efter ~2,6 s.
- **Fel svar** → kortet skakar, bilden tonas ut, röst säger "Prova med ett annat ord".
- **Nästa kort** ➡️ och **föregående kort** ⬅️ ovanför kortet. Ett kort man går tillbaka till och redan klarat ger
  inte stjärna eller present igen.
- **Ordning** per spelare (⚙️ → *Ordning*): 🔀 slumpad eller 🔤 bokstavsordning efter ordet.
- **Slumpning**: kort som visats många gånger under sessionen får mindre chans (vikt 1/(1+n)², se `WeightedPicker`).
  Räkningen börjar om när man byter användare, kategori, nivå eller språk.
- **Inställningar per spelare** (⚙️): språk (sv/en), kortläge, ordning, uppspelningstider, nivå 1–5, kategorier,
  ljud av/på, belöning efter 1/3/5/10 rätt eller av, svarsläge (Klick, Tal, Tal + klick).
- **Belöningar och presentvärld**: efter X rätt får barnet ett föremål (glass, ballong, nalle …). Presenterna placeras
  i barnets egen värld längst ned (*Min värld*), som barnet väljer under ⚙️ → *Presentvärld*: 🌳 trädgården,
  🐠 havet (bubblor och en fisk), 🚀 rymden (stjärnor, planet och en raket), 🏰 slottet i solnedgång eller
  🌴 djungeln med en papegoja. Varje present får en egen plats och flygande saker (ballong,
  drake) hamnar högre upp; den nya presenten studsar in när presentrutan stängs. **Skattkistor:** var tionde present
  byts mot en skattkista nere i vänstra hörnet (de tio presenterna försvinner; 20 presenter = två kistor bredvid
  varandra), och tio skattkistor byts mot en stor skattkista med guldmynt. Ett tryck på en kista säger t.ex.
  "Skattkista med 10 presenter". När en present fyller en kista säger appen "Du fick en present och en fin
  skattkista!" (stor kista: "… en jättestor skattkista med guld!"), spelar ett eget glitterljud och visar kistan i
  presentrutan. Världen lever: moln driver, en fågel
  flyger förbi och varje present rör sig efter sin sort (ballongen guppar, draken vajar, nyckelpigan kryper,
  enhörningen skuttar). Ett tryck på en present får den att skutta, visar namnet (GLASS) och appen säger det; ett
  tryck på världen öppnar den i helskärm. Med reducerad rörelse står allt stilla. Stjärnorna ovanför visar hur nära
  nästa present man är, och en ny stjärna poppar när den tänds. Under ⚙️ → *Nollställ presenter* tas spelarens
  presenter bort och räkningen börjar om från noll.
- **Ljudeffekter** (när ljudet är på): ett glatt pling vid rätt svar, ett mjukt och neutralt ljud vid fel svar
  (aldrig ett "fel"-ljud) och en liten melodi vid en present. Syntetiseras med Web Audio (`sfx.ts`), inga ljudfiler.
  På iPhone/iPad hörs de inte i ljudlöst läge.

## Gester

På pekskärm (iPhone, iPad, Android) styrs kortet också med gester. Gesterna skiljs åt av tid och rörelse och
krockar därför inte:

| Gest på kortet | Gör samma sak som | Detaljer |
|----------------|-------------------|----------|
| Tryck | 🔄 vänd kortet | Ordet sägs när baksidan visas. Fungerar även med musklick. |
| Tryck på en bokstav | – | Säger bokstavens ljud ("sss") och vänder inte kortet. |
| Svep åt vänster | ➡️ nästa kort | Minst 50 px inom 0,8 s. Kortet följer fingret. |
| Svep åt höger | ⬅️ föregående kort | Trögt (och utan verkan) om det inte finns något föregående kort. |
| Långt tryck (0,6 s) | ▶/■ spela upp/stoppa | En ring fylls medan fingret hålls stilla; rör sig fingret > 10 px avbryts det. |
| Långt tryck uppe till vänster | – | Döljer kortets kategorisymbol (t.ex. 🐾). Är den dold finns ett osynligt tryckområde kvar på samma plats: långt tryck där visar den igen. Gäller alla kort, både text- och symbolläge, och sparas på spelaren. Med mus: håll musknappen i hörnet. |
| Svep uppåt | 💡 visa ledtråd | En 💡 syns under kortet medan det dras uppåt. |
| Svep nedåt | – | Döljer ledtrådarna igen. |

Kortytan har `touch-action: none`, så sidan scrollas genom att dra utanför kortet (ledtrådspanelen scrollas fram
automatiskt). Systemets meny vid långt tryck (kopiera/markera) är avstängd på kortet.

## Svara med rösten

Välj svarsläge under ⚙️ → *Svara med*: **Klick** (ledtrådar och skrivfält), **Tal** (bara rösten) eller
**Tal + klick**. Snabbare under spelet: **håll inne 🔊** uppe till höger (0,6 s, en ring fylls) så öppnas en liten
meny med 👆 / 🎤 / 👆🎤; ett kort tryck slår som vanligt av/på ljudet. En liten symbol i hörnet av 🔊 visar valt
svarssätt: 👆 klick, 🎤 tal, 👆🎤 tal + klick. Med Tal eller Tal + klick finns 🎤 under kortet. Rösten fungerar i både text- och symbolläge:
i textläge läser barnet ordet högt, i symbolläge benämner barnet bilden.

**Tryck och prata – inga start- eller stoppord.** Barnet trycker på 🎤 (knappen blir röd och pulserar, och det står
*Säg ordet!*) och säger ordet. Taligenkänningen slutar själv när barnet tystnar; efter 6 sekunder utan ord avbryts
lyssningen. Ett nytt tryck på 🎤 avbryter. Appens egen röst stängs av innan mikrofonen startar, så att den inte hör sig själv.

Efteråt visas *Jag hörde: …*, och svaret rättas som ett klick: rätt → kortet vänds och beröm; fel → *Prova igen*.

**Rättning** (`SpokenAnswerMatcher`): taligenkänningen ger upp till 5 tolkningar (t.ex. "sol", "sål", "soul"),
och svaret är rätt om någon av dem matchar kortets ord fonetiskt med `speech.max.distance` (se *Fonetisk rättning*).
Dessutom:
- varje ord i en mening jämförs ("det är en sol" ≈ SOL), liksom hela frasen utan mellanrum ("pann kaka" ≈ PANNKAKA),
- siffror 0–10 läses som ord ("1" ≈ ETT / ONE),
- ord med högst två bokstäver (IS, KO …) kräver exakt ljudlikhet.

**Krav**

| Krav | Detaljer |
|------|----------|
| Webbläsare | Chrome och Edge (dator, Android) och Safari (iPhone, iPad, Mac). **Firefox saknar taligenkänning.** På iPhone/iPad fungerar **bara Safari**: i Chrome (och andra webbläsare) på iOS startar mikrofonen men hör aldrig tal; appen säger då till att man ska använda Safari. |
| https | Mikrofonen fungerar bara över https eller på `localhost`. På mobilen: kör via ngrok, se [Spela via ngrok](#spela-via-ngrok). |
| Mikrofon | Webbläsaren frågar om lov första gången. Nekat? Tillåt mikrofonen i webbläsarens/telefonens inställningar. |
| iPhone/iPad | **Diktering** måste vara på (Inställningar → Allmänt → Tangentbord → Aktivera diktering). |
| Nätverk | Chrome skickar ljudet till Google och Safari till Apple för tolkning; det kräver internet. Tänk på att det är barnens röster. |

Saknas stöd (fel webbläsare eller http) är 🎤 nedtonad med en förklaring, och i läget Tal visas klicksvaren ändå,
så att barnet alltid kan svara.

**Begränsningar.** Taligenkänning är främst tränad på vuxna och hela meningar, så små barn och enstaka ord tolkas
sämre. Webbläsarens taligenkänning går inte att styra mot förväntade ord. Räcker precisionen inte är nästa steg att
spela in ljudet i frontend och tolka det i backend, t.ex. med en lokal Whisper (då lämnar ljudet inte datorn, och
kortets ord kan ges som ledning).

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
  Fullständig PWA med service worker: se [Installera som PWA](#installera-som-pwa).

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

# 3. Tunnel till frontenden – kör från projektroten
ngrok http 5173 --url https://<din-domän>.ngrok-free.dev --traffic-policy-file ngrok/ngrok-policy.yml
```

Engångsinställning innan första tunneln:

1. Skapa ett konto på ngrok.com och installera ngrok (t.ex. `brew install ngrok`).
2. Logga in agenten med din token (dashboard → *Your Authtoken*):
   ```bash
   ngrok config add-authtoken <din-token>
   ```
3. Hämta din fasta dev-domän (dashboard → *Domains*) och använd den i `--url`. Då får spelet samma adress
   varje gång. Utan `--url` får tunneln en adress som ngrok väljer.
4. Skapa `ngrok/ngrok-policy.yml` med ett lösenord framför hela appen. Mappen `ngrok/` är till för allt
   ngrok-relaterat (policy, loggar, anteckningar) och undantas av git:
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
skriv användarnamn och lösenord från `ngrok/ngrok-policy.yml` i webbläsarens inloggningsruta och välj sedan spelare
som vanligt. Stäng tunneln med Ctrl+C.

Det som gör att det fungerar:

| Var | Inställning | Varför |
|-----|-------------|--------|
| `frontend/vite.config.ts` | `server.allowedHosts` med ngroks domäner | Vite svarar annars *Blocked request. This host is not allowed.* |
| `frontend/vite.config.ts` | proxy med `changeOrigin: false` | backend ser ngrok-domänen i `Host`, inte `localhost:8199` |
| `application.yaml` | `server.forward-headers-strategy: native` | backend läser `X-Forwarded-Proto: https` från ngrok och ser samma origin som webbläsaren; annars nekas POST/PUT/DELETE med 403 (CORS) |

Bra att veta:

- **Varningssida** (ERR_NGROK_6024): på gratisplanen svarar ngrok på `GET` från en webbläsare med en varningssida
  tills man tryckt *Visit Site* en gång i den webbläsaren. Appens API-anrop skickar headern
  `ngrok-skip-browser-warning` och klarar sig utan, men foton (`<img>`) och appens egna filer gör det inte.
  Med PWA:n installerad visar service workern appen från sin cache, så varningssidan syns aldrig och allt utom
  API-anropen får varningssidan i stället. Öppna då `https://<din-domän>.ngrok-free.dev/api/settings` direkt i
  webbläsaren (service workern släpper igenom `/api`), tryck *Visit Site* och gå sedan till startsidan.
  En betald ngrok-plan tar bort varningssidan helt.
- **Allt är publikt** för den som har adressen och lösenordet: spelet, barnens namn och foton. Använd även ett
  starkt administratörslösenord och stäng tunneln när ni inte spelar.
- Utvecklingsservern (Vite) är inte gjord för produktion, men fungerar bra för att spela hemma via ngrok.

## Installera som PWA

Spelet är en **PWA (Progressive Web App)**. Den kan installeras på hemskärmen eller i dockan och körs då i ett eget
fönster utan adressfält. Den består av tre delar:

| Del | Var | Vad den gör |
|-----|-----|-------------|
| Manifest | `frontend/public/manifest.webmanifest` | Namn (*ABC-kort*/*ABC*), ikoner, färger, `display: standalone` |
| Ikoner och Apple-taggar | `frontend/public/*.png`, `frontend/index.html` | Ikon på hemskärmen, helskärm och statusfält på iPhone/iPad |
| Service worker | genereras av `vite-plugin-pwa` (`frontend/vite.config.ts`) vid `npm run build` | Cachar appens egna filer (html, js, css, ikoner), så att appen startar snabbt och kan installeras som app i Chrome |

**Spelets data cachas aldrig.** Allt under `/api` (kort, spelare, presenter, inloggning, CSRF) går alltid till
servern, och backend måste vara igång som vanligt. Service workern finns bara i **produktionsbygget**.
`npm run dev` fungerar precis som förut, utan service worker.

### Köra produktionsbygget (med service worker)

```bash
# 1. Databas och backend som vanligt (se Starta)
# 2. Bygg och starta förhandsvisningen (port 4173, samma /api-proxy och ngrok-domäner som dev-servern)
cd frontend
npm run build
npm run preview

# 3. Lokalt: http://localhost:4173. Via ngrok: peka tunneln mot 4173 i stället för 5173
ngrok http 4173 --url https://<din-domän>.ngrok-free.dev --traffic-policy-file ngrok/ngrok-policy.yml
```

Bygg om (`npm run build`) efter ändringar i frontenden. Med `registerType: 'autoUpdate'` hämtar installerade appar
den nya versionen automatiskt när de öppnas, och den gamla service workern ersätts.

### Installera

| Plattform | Hur |
|-----------|-----|
| iPhone/iPad, Safari | Dela → *Lägg till på hemskärmen* (rekommenderas: taligenkänning fungerar i Safari) |
| iPhone/iPad, Chrome | Dela → *Lägg till på hemskärmen* (iOS 16.4+). Taligenkänning fungerar inte i Chrome på iOS; det är inte provat om den fungerar i appen när den startas från hemskärmen. |
| Android, Chrome | *Installera app* (erbjuds automatiskt) eller menyn → *Lägg till på startskärmen* |
| Dator, Chrome/Edge | Installationsikonen i adressfältet |
| Mac, Safari (macOS 14+) | Arkiv → *Lägg till i Dock* |

### Var det fungerar

| Adress | Spelet | Installation som PWA |
|--------|--------|----------------------|
| `http://localhost:5173` (dev) | Ja | Bara genväg, ingen service worker |
| `http://localhost:4173` (preview) | Ja | Ja, localhost räknas som säker |
| `http://<datorns-ip>:5173` eller `:4173` | Ja | Nej, service worker och mikrofon kräver https |
| `https://<din-domän>.ngrok-free.dev` → 5173 | Ja | Bara genväg, ingen service worker |
| `https://<din-domän>.ngrok-free.dev` → 4173 | Ja | Ja |

### Bra att veta

- **ngroks lösenord**: manifestlänken har `crossorigin="use-credentials"`. Annars hämtas manifestet utan
  inloggningsuppgifter, nekas med 401 bakom ngroks basic auth, och installationen misslyckas.
- **Egen lagring på iPhone/iPad**: en app på hemskärmen har egna cookies och egen lagring, skilda från Safari.
  Lösenordet till ngrok och administratörens inloggning behöver anges en gång till i appen.
- **Fast adress**: den installerade appen är knuten till sin adress. Använd den fasta ngrok-domänen (`--url`).
- **Gammal version kvar?** Safari: Inställningar → Avancerat → Webbplatsdata, ta bort sajten. Chrome: DevTools →
  Application → Service Workers → *Unregister*, och ladda om.
- Mer bakgrund och begränsningar finns i `future/pwa.md` (lokal anteckning; `future/` undantas av git).

## Konfiguration i databasen (`game_setting`)

| Nyckel | Default | Betydelse |
|--------|---------|-----------|
| `hint.image.count` | 3 | Antal ledtrådsbilder (inkl. rätt) |
| `speech.max.distance` | 1 | Grundtolerans för inskrivna och talade svar (fonetiskt avstånd), se *Fonetisk rättning* |
| `reward.default.every` | 3 | Standard för nya spelare: antal rätt per belöning |
| `player.max.count` | 5 | Max antal spelare |

## Datamodell

- `player` – namn, foto (bytea) eller emoji-avatar, roll (`PLAYER`/`ADMIN`), lösenordshash (admin), språk, nivå, kortläge (`TEXT`/`SYMBOL`), ordning (`RANDOM`/`SORTED`), presentvärld (`GARDEN`/`SEA`/`SPACE`/`CASTLE`/`JUNGLE`), uppspelningstider (sekunder), kategorisymbol på kortet (`show_card_category`), ljud, svarsläge (`CLICK`/`VOICE`/`BOTH`), belöningsintervall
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

## Flytta kort med data mellan db-instanser

Kortdata kommer dels från migreringsskripten, dels från kort som lagts till eller ändrats i appen
(🃏 *Kort*). Så här flyttas **alla** kort – med aktuella ord, symboler, nivåer, kategorier och foton – till en
annan PostgreSQL-instans, utan att man är beroende av vilka kort migreringsskripten råkar innehålla.

### Vad som flyttas

| Tabell | Innehåll |
|--------|----------|
| `category` | Kategorier: kod, namn (sv/en), ikon, sorteringsordning |
| `card` | Kortet: symbol (`image`), kategori, när fotot senast byttes |
| `card_text` | Ordet, en rad per språk (`sv`/`en`) |
| `card_level` | Nivåerna (1–5), en rad per nivå |
| `card_photo` | Uppladdat foto (bytea) som visas i stället för symbolen |

Spelare, presenter (`reward`, `player_reward`) och inställningar (`game_setting`) flyttas **inte**; presenter och
inställningar skapas av migreringarna, spelare i appen och administratören automatiskt vid start.

### Varför inte bara hoppa över migreringsskripten?

Schema och kortdata ligger i samma Liquibase-filer (t.ex. skapar `006-categories.sql` tabellen `category` och fyller
den). Därför får Liquibase skapa allt som vanligt i den nya databasen, och därefter byts kortdatan ut mot exporten.

### Steg för steg

**1. Exportera från den nuvarande databasen** (i projektroten, med databasen igång via `docker compose up -d`):

```bash
docker compose exec -T pgvector pg_dump -U myuser -d mydatabase \
  --data-only --no-owner \
  -t category -t card -t card_text -t card_level -t card_photo \
  > kortdata.sql
```

- `pg_dump` körs inne i databascontainern (tjänsten `pgvector` i `compose.yaml`); `-T` behövs för att
  omdirigeringen `> kortdata.sql` ska fungera.
- `--data-only`: bara rader, inget schema (det skapar Liquibase). `--no-owner`: inga ägarbyten, så att filen kan
  läsas in med en annan databasanvändare.
- `-t` väljer tabellerna. Raderna skrivs som `COPY`-satser i en ordning som respekterar främmande nycklar
  (kategorier före kort, kort före ord, nivåer och foton). Foton blir hex-text, så filen kan bli några MB.
- Utan Docker: `pg_dump -h localhost -p 15432 -U myuser -d mydatabase --data-only --no-owner -t … > kortdata.sql`.
- Kontrollera exporten: `grep -c '' kortdata.sql` (antal rader) och att filen innehåller `COPY public.card`.

**2. Skapa schemat i den nya databasen.** Starta appen (**samma version** som exporten gjordes från) en gång mot
den nya instansen, t.ex. med profilen `postgresql` och `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`:

```bash
DB_URL=jdbc:postgresql://<värd>:5432/<databas> DB_USERNAME=<användare> DB_PASSWORD=<lösenord> \
  ./mvnw spring-boot:run -Dspring-boot.run.profiles=postgresql
```

Liquibase skapar då tabellerna och lägger in standardkorten. Stoppa appen när den har startat.

**3. Töm korttabellerna i den nya databasen:**

```bash
psql -h <värd> -p 5432 -U <användare> -d <databas> \
  -c "truncate card_photo, card_level, card_text, card, category restart identity cascade;"
```

`cascade` tömmer även `player_category` (spelarnas valda kategorier). I en ny databas spelar det ingen roll; i en
databas med spelare får de *Alla kategorier* igen.

**4. Importera exporten:**

```bash
psql -h <värd> -p 5432 -U <användare> -d <databas> -v ON_ERROR_STOP=1 -f kortdata.sql
```

Kör den nya databasen också i Docker: `docker compose exec -T <tjänst> psql -U <användare> -d <databas> < kortdata.sql`.
`ON_ERROR_STOP=1` gör att importen avbryts vid första fel i stället för att fortsätta halvvägs.

**5. Ställ fram id-räknarna.** Korten behåller sina ursprungliga id, så räknarna för `id` måste flyttas förbi
högsta id; annars krockar nästa kort som skapas i appen:

```bash
psql -h <värd> -p 5432 -U <användare> -d <databas> <<'SQL'
select setval(pg_get_serial_sequence('category',  'id'), (select max(id) from category));
select setval(pg_get_serial_sequence('card',      'id'), (select max(id) from card));
select setval(pg_get_serial_sequence('card_text', 'id'), (select max(id) from card_text));
SQL
```

(`pg_dump` kan ta med räknarnas värden själv, men det är inte säkert för identity-kolumner när tabeller väljs med
`-t`; raderna ovan skadar inte.)

**6. Kontrollera och starta.** Antalet kort ska vara detsamma i båda databaserna:

```sql
select count(*) from card;
```

Alla kort med ord, nivåer och foto:

```sql
select c.id,
       cat.code                                        as kategori,
       c.image                                         as symbol,
       max(t.word) filter (where t.language = 'sv')    as ord_sv,
       max(t.word) filter (where t.language = 'en')    as ord_en,
       (select string_agg(l.level::text, ',' order by l.level)
          from card_level l where l.card_id = c.id)    as nivåer,
       exists(select 1 from card_photo p where p.card_id = c.id) as har_foto
from card c
join category cat on cat.id = c.category_id
left join card_text t on t.card_id = c.id
group by c.id, cat.code, cat.sort_order, c.image
order by cat.sort_order, ord_sv;
```

Starta sedan appen som vanligt.

### Bra att veta

- **Nya kortmigreringar efter flytten**: Liquibase kör inte om redan körda skript, men ett *nytt* skript med kort
  (t.ex. `018-….sql`) körs i båda databaserna. Har samma kort redan lagts in för hand i källan och följt med
  exporten blir det dubbletter. Lägg därför in nya kort antingen via migreringsskript eller via appen, inte båda.
- **Läsbart format utan foton**: `GET /api/cards` ger alla kort som JSON (ord, symbol, kategori, nivåer) och
  `POST /api/cards` (inloggad administratör) läser in sådana kort med nya id. Foton följer inte med den vägen.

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
| GET | `/api/game/counts?language=sv&level=2` | Antal kort per kategorikod på nivån, t.ex. `{"ANIMALS": 12}` (siffrorna vid kategorisymbolerna i spelet) |
| GET | `/api/game/cards/{id}/hint?language=sv&mode=TEXT` | Ledtråd: bilder (`mode=TEXT`) eller ord (`mode=SYMBOL`) |
| POST | `/api/game/answer` | Rätta svar: `{playerId, cardId, language}` plus `selectedCardId`, `typedText` eller `spokenAlternatives` (lista, högst 10; `spokenText` = ett alternativ) |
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
