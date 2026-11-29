# TORNEO DI TENNIS FEMMINILE

Copia indipendente della versione con password (v3), con tema rosa e intestazione dedicata.
Sito statico (GitHub Pages) con database JSON nel repository. Da 4 a 104 giocatrici.

## Indipendenza dalle altre versioni
Questa copia usa un **repository proprio**: `Ortigia/torneo-femminile`.
- Dati (`data/torneo.json`), storico (`data/log.json`) e accesso admin (`data/admin.json`) sono separati da qualsiasi altra versione.
- Il token GitHub va creato **solo per questo repository**: le modifiche dell'admin non possono toccare altri siti.
- Le chiavi salvate nel browser hanno un nome dedicato, quindi non si mescolano con quelle di altre versioni sullo stesso dominio.

Se usi un nome di repository diverso, modifica `repo` in `CONFIG` (inizio di `assets/app.js`).

## Pubblicazione
1. Crea su GitHub un nuovo repository **pubblico** chiamato `torneo-femminile` (account `Ortigia`).
2. Carica tutti i file di questa cartella, mantenendo `assets/` e `data/`.
3. *Settings → Pages*: Source = *Deploy from a branch*, Branch = `main`, cartella `/ (root)`.
4. Sito pubblico: `https://ortigia.github.io/torneo-femminile/` · Admin: `https://ortigia.github.io/torneo-femminile/admin.html`

## Accesso admin con password
**Prima configurazione (una sola volta):**
1. Crea un token: *GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens*. *Repository access*: solo `Ortigia/torneo-femminile`; permesso **Contents = Read and write**; scadenza consigliata 90 giorni.
2. Apri `admin.html`, incolla il token, scegli la password e premi **Salva e accedi**.
3. Il token viene cifrato con la password e salvato in `data/admin.json` di questo repository. Da ora basta la password (dopo 1–2 minuti dalla prima configurazione).

**Aggiornare token o cambiare password:** link *Aggiorna token o cambia password* nel login.

**Limite di sicurezza:** `data/admin.json` è pubblico e contiene il token cifrato: la protezione dipende dalla forza della password. Usa una password lunga e un token limitato a questo repository.

## Regole
- Gironi all'italiana da 3-4 giocatrici, set al meglio dei **4 game** (4-0, 4-1, 4-2, 4-3, 5-3, 5-4).
- **Tutte** le giocatrici entrano nel tabellone a eliminazione diretta; le prime teste di serie hanno il **bye** se il numero non è una potenza di 2.
- Tabellone: set al meglio dei **6 game** con tie break sul 6 pari (6-0…6-4, 7-5, 7-6); finale 3°/4° posto inclusa.

## Uso
- **Nuovo torneo** (scheda 5): incolla i nomi o carica un Excel/CSV (una colonna di nomi, oppure `Cognome` e `Nome`), scegli sorteggio o ranking, imposta campi/slot/orari, **Crea torneo**, poi **Salva**.
- Punteggi e nomi si modificano nelle schede; **Salva** pubblica un unico commit con `torneo.json` + `log.json`.
- Dopo i gironi: scheda Tabellone → **Genera / Aggiorna Tabellone dai Gironi**.
- Storico di tutte le modifiche nella scheda **Storico modifiche**.
- Dopo il salvataggio il sito pubblico si aggiorna in 1–2 minuti.
- Non attivare su `main` regole di *branch protection* che richiedono pull request.

Il sito parte con 16 segnaposto ("Giocatrice 1…16"): sostituiscili con il tuo elenco da **Nuovo torneo**.
