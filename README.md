# Torneo Tennis Singolo – Ortigia (versione senza password né token)

Sito statico (GitHub Pages) con database JSON nel repository. Da 4 a 104 giocatori.

## Come funziona
- **`index.html`** – pagina pubblica, **sola lettura**. Legge `data/torneo.json` e si aggiorna ogni 60 secondi.
- **`admin.html`** – area admin **senza password e senza token**. Si apre direttamente.
  - Le modifiche si salvano nel **browser del dispositivo** usato (non online).
  - **📤 Scarica per pubblicare** scarica `torneo.json` e `log.json`.
  - Il sito pubblico cambia solo quando questi due file vengono caricati su GitHub nella cartella `data/`.
- **`data/torneo.json`** – database dello stato del torneo.
- **`data/log.json`** – storico delle modifiche (data, utente, tipo, riferimento, prima, dopo).

Chi apre `admin.html` può modificare solo la propria copia: gli utenti non possono cambiare il sito pubblico, perché per farlo servirebbe caricare i file nel repository.

## Pubblicazione iniziale
1. Carica tutti i file nel repository `Ortigia/index` (branch `main`), mantenendo `assets/` e `data/`. Elimina l'eventuale `app.js` in radice.
2. *Settings → Pages*: Source = *Deploy from a branch*, Branch = `main`, cartella `/ (root)`.
3. Sito pubblico: `https://ortigia.github.io/index/` · Admin: `https://ortigia.github.io/index/admin.html`

## Flusso di lavoro
1. Apri `admin.html`, inserisci risultati e nomi.
2. **💾 Salva**: salva nel browser (e registra le modifiche nello storico locale).
3. **📤 Scarica per pubblicare**: scarica `torneo.json` e `log.json` (se il browser chiede di consentire più download, accetta).
4. Su GitHub: repository `Ortigia/index` → cartella `data` → *Add file → Upload files* → trascina i due file → *Commit changes*.
5. Dopo 1–2 minuti il sito pubblico è aggiornato.

Altri pulsanti:
- **↩️ Annulla modifiche**: torna all'ultimo salvataggio.
- **🌐 Dal sito pubblicato**: scarta la copia locale e carica la versione online.
- **🔀 Rimescola**, **📂 Importa**, **⬇️ Esporta**, **🧽 Azzera risultati**.

## Nuovo torneo (scheda "5. Nuovo torneo")
1. Incolla i nomi (uno per riga) oppure **Carica da Excel / CSV** (una colonna di nomi, oppure `Cognome` e `Nome`).
2. Opzione ranking: l'ordine dell'elenco assegna le teste di serie (distribuzione a serpentina nei gironi); altrimenti sorteggio.
3. Imposta campi, slot, orario di inizio, giorni. L'anteprima mostra gironi e tabellone.
4. **Crea torneo**, **Salva**, poi pubblica come sopra.

## Regole
- Gironi all'italiana da 3-4 giocatori, set al meglio dei **4 game** (4-0, 4-1, 4-2, 4-3, 5-3, 5-4).
- **Tutti** i giocatori entrano nel tabellone a eliminazione diretta; le prime teste di serie hanno il **bye** se il numero non è una potenza di 2.
- Tabellone: set al meglio dei **6 game** con tie break sul 6 pari (6-0…6-4, 7-5, 7-6); finale 3°/4° posto inclusa.
- Dopo i gironi, in scheda Tabellone: **Genera / Aggiorna Tabellone dai Gironi**.

## Limiti da conoscere
- I dati dell'admin vivono nel browser: se cambi dispositivo o cancelli i dati del sito, usa **Dal sito pubblicato** oppure importa il JSON esportato. Pubblica spesso.
- Con più persone che usano admin su dispositivi diversi, le copie non si sincronizzano: ricordati di partire dalla versione pubblicata (**Dal sito pubblicato**) prima di modificare.
- Per modificare il sito online direttamente dall'admin, da qualsiasi dispositivo e senza caricare file, serve l'autenticazione (versione con password/token).
