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
| Röst     | Web Speech API i webbläsaren (text-till-tal nu, taligenkänning förberett) |

## Starta

```bash
# Backend (startar Postgres i Docker via spring-boot-docker-compose)
./mvnw spring-boot:run

# Frontend
cd frontend
npm install
npm run dev          # http://localhost:5173  (proxar /api till :8080)
```

`vite` lyssnar på alla nätverksgränssnitt (`host: true`), så spelet kan testas på mobilen via
`http://<datorns-ip>:5173`. Obs: taligenkänning i webbläsare kräver https (eller localhost).

Swagger UI: http://localhost:8080/swagger-ui.html

## Spelets funktioner (version 1)

- **Användare utan inloggning**: välj spelare genom att klicka på foto/figur. Max antal (default 5) styrs i DB.
  Foto kan tas med mobilkameran direkt i formuläret.
- **Kort** med ord på framsidan (versaler, färgglada bokstäver) och bild på baksidan, 3D-vändning.
- **Knappar under kortet**: 🔄 *Visa baksidan* och 💡 *Visa en ledtråd*.
- **Ledtråd**: N bilder (N = `hint.image.count` i DB) varav en är rätt. Bilder från samma nivå föredras.
- **Rätt svar** → kortet vänds, röst säger beröm, automatiskt nästa kort efter ~2,6 s.
- **Fel svar** → kortet skakar, bilden tonas ut, röst säger "Prova med ett annat ord".
- **Nästa kort**-knapp ovanför kortet.
- **Inställningar per spelare** (⚙️): språk (sv/en), nivå 1–5, ljud av/på, belöning efter 3/5/10 rätt eller av,
  svarsläge (Klick; Tal och Tal+klick visas men är avstängda i v1).
- **Belöningar**: efter X rätt får barnet ett föremål (glass, ballong, nalle …) som sparas och visas på hyllan
  längst ned, tillsammans med stjärnor som visar hur nära nästa belöning man är.

## Konfiguration i databasen (`game_setting`)

| Nyckel | Default | Betydelse |
|--------|---------|-----------|
| `hint.image.count` | 3 | Antal ledtrådsbilder (inkl. rätt) |
| `speech.max.distance` | 1 | Tillåten avvikelse (Levenshtein) för talat svar, t.ex. SON → SOL |
| `reward.default.every` | 3 | Standard för nya spelare: antal rätt per belöning |
| `player.max.count` | 5 | Max antal spelare |

## Datamodell

- `player` – namn, foto (bytea) eller emoji-avatar, språk, nivå, ljud, svarsläge, belöningsintervall
- `card` – nivå (1–5) och bild
- `card_text` – ordet per språk (`sv`, `en`)
- `reward`, `player_reward` – belöningar och vad varje spelare har samlat
- `game_setting` – nyckel/värde-inställningar ovan

En **bild** (`card.image`, `reward.image`) är antingen en emoji eller en URL/sökväg, t.ex. `/images/sol.png`.
Lägg egna bilder i `frontend/public/images/`. 40 kort (8 per nivå) och 12 belöningar seedas av Liquibase.

## REST-API

| Metod | Sökväg | Beskrivning |
|-------|--------|-------------|
| GET | `/api/players` | Lista spelare |
| POST | `/api/players` (multipart: `name`, `avatar?`, `photo?`) | Skapa spelare |
| PUT | `/api/players/{id}` | Uppdatera inställningar (alla fält valfria) |
| PUT | `/api/players/{id}/photo` (multipart) | Byt foto |
| GET | `/api/players/{id}/photo` | Hämta foto |
| DELETE | `/api/players/{id}` | Ta bort spelare |
| GET | `/api/players/{id}/rewards?language=sv` | Insamlade belöningar |
| GET | `/api/game/next?language=sv&level=1&excludeCardId=` | Slumpa nästa kort |
| GET | `/api/game/cards/{id}/hint?language=sv` | Ledtrådsbilder |
| POST | `/api/game/answer` | Rätta svar: `{playerId, cardId, language, selectedCardId}` eller `{…, spokenText}` |
| GET | `/api/cards` | Lista alla kort |
| POST | `/api/cards` | Ladda in kort, t.ex. `[{"level":1,"image":"☀️","words":{"sv":"SOL","en":"SUN"}}]` |
| DELETE | `/api/cards/{id}` | Ta bort kort |
| GET | `/api/settings` | Aktuella spelinställningar |

## Förberett för tal (nästa steg)

- Backend tar redan emot `spokenText` i `/api/game/answer` och jämför med `WordMatcher`
  (versaler, bara bokstäver, ÅÄÖ behålls, Levenshtein ≤ `speech.max.distance`, matchar även enskilt ord i en fras som "en sol").
- `frontend/src/speech.ts` har `listenOnce(language)` som returnerar taligenkänningens alternativ.
  Det som återstår är en mikrofonknapp i `Game.tsx` för läge `VOICE`/`BOTH` som skickar alternativen som `spokenText`
  (och att aktivera knapparna i `SettingsPanel.tsx`).
- Taligenkänning via Web Speech API fungerar i Chrome/Edge/Safari men skickar ljud till webbläsarleverantörens tjänst.
  Ett alternativ är att spela in ljud i frontend och transkribera i backend (t.ex. Whisper via Spring AI).
