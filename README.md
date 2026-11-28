# Torneo Tennis Singolo – Ortigia

Sito statico (GitHub Pages) con database JSON nel repository. Numero di giocatori variabile (da 4 a 104).

## Regole
- **Gironi** all'italiana da 3-4 giocatori (il minor numero di gironi possibile), set al meglio dei **4 game** (4-0, 4-1, 4-2, 4-3, 5-3, 5-4).
- **Tutti i giocatori** entrano nel tabellone a eliminazione diretta. Se il numero non è una potenza di 2, le prime teste di serie hanno il **bye**; gli altri giocano il turno preliminare.
- **Tabellone**: set al meglio dei **6 game** con tie break sul 6 pari (6-0 … 6-4, 7-5, 7-6), più finale 3°/4° posto.
- Le teste di serie derivano dalla classifica generale dei gironi (1° di girone, poi 2°, ...), con media punti per partita e differenza game. Al primo turno si evitano, se possibile, rivincite tra giocatori dello stesso girone.

## Struttura
| File | Funzione |
|---|---|
| `index.html` | Pagina pubblica, **sola lettura** (si aggiorna ogni 60 s) |
| `admin.html` | Area admin: risultati, calendario, nuovo torneo, storico |
| `assets/app.js` | Logica condivisa (gironi, tabellone, calendario, rendering) |
| `assets/admin.js` | Login, salvataggio atomico, storico, nuovo torneo da elenco/Excel |
| `assets/style.css` | Stile |
| `data/torneo.json` | **Database**: stato del torneo |
| `data/log.json` | **Storico modifiche** (data, utente, tipo, riferimento, prima, dopo) |

## Pubblicazione
1. Carica tutti i file nel repository `Ortigia/index` (branch `main`), mantenendo le cartelle `assets/` e `data/`. Elimina l'eventuale `app.js` in radice.
2. *Settings → Pages*: Source = *Deploy from a branch*, Branch = `main`, cartella `/ (root)`.
3. Sito pubblico: `https://ortigia.github.io/index/` · Admin: `https://ortigia.github.io/index/admin.html`

## Token admin (una tantum)
1. GitHub → *Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token*.
2. *Repository access*: **Only select repositories** → `Ortigia/index`.
3. *Repository permissions*: **Contents = Read and write**.
4. Scadenza consigliata 90 giorni. Copia il token (`github_pat_…`) e incollalo in `admin.html`.

Il token resta solo nella sessione del browser e non è mai scritto nel codice.

## Nuovo torneo (scheda "5. Nuovo torneo")
1. Incolla i nomi (uno per riga) oppure premi **Carica da Excel / CSV**. Il file può avere una colonna di nomi oppure le colonne `Cognome` e `Nome`; altre colonne sono ignorate.
2. Opzione "ranking": se attiva, l'ordine dell'elenco assegna le teste di serie e i giocatori sono distribuiti nei gironi a serpentina; altrimenti sorteggio casuale.
3. Imposta campi, durata slot, orario di inizio e giorni. L'anteprima mostra gironi e tabellone.
4. **Crea torneo**, poi **Salva** per pubblicarlo.

## Uso durante il torneo
- Punteggi e nomi si modificano nelle schede; restano locali finché non premi **Salva** (un solo commit con `torneo.json` + `log.json`).
- Dopo i gironi, nella scheda Tabellone premi **Genera / Aggiorna Tabellone dai Gironi**.
- Il calendario (campi, slot, inizio, giorni) si cambia nella scheda Orari.
- Conflitti: se un altro admin ha salvato, il salvataggio è bloccato; usa **Annulla modifiche** per ricaricare.
- Dopo il salvataggio il sito pubblico si aggiorna in circa 1–2 minuti.
- Scheda **Storico modifiche**: tutte le modifiche, filtrabili.

## Sicurezza
- La scrittura è protetta da GitHub: senza token valido nessuno può modificare i dati.
- Il repository è pubblico: `torneo.json` e `log.json` sono leggibili da chiunque.
- Non attivare su `main` regole di *branch protection* che richiedono pull request.
- Se l'account non permette token fine-grained, usa un token classico con scope `public_repo`.
