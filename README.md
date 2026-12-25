# Mate în minte

Întrebări scurte de matematică, de rezolvat în minte. Fără pași de build: fișierele se servesc direct.

## Greșeli noi (`noi.json`)

Aplicația citește `noi.json` la fiecare deschidere. După o sesiune de mate, pentru fiecare greșeală nouă:

1. **Tipul există deja** (id-urile sunt în `intrebari.js`): adaugă în `greseli` `{ "tip": "<id>", "data": "AAAA-LL-ZZ" }`. Dacă tipul e deja în listă, schimbă-i data.
2. **Tipul nu există**: adaugă-l în `tipuri` cu 4–6 întrebări și pune-l și în `greseli`.

```json
{ "id": "nume-scurt", "cat": "Sisteme", "name": "Regula pe scurt", "q": [
  { "ask": "Întrebarea", "math": "x² − 4 = 0", "opts": ["corect", "greșeala făcută", "altă greșeală"], "why": "Regula, într-o frază." } ] }
```

- `opts[0]` e mereu răspunsul corect; aplicația amestecă variantele. Sunt 3–4 variante diferite, iar una e chiar greșeala făcută.
- Opțional: `math` (o formulă), `sys` (rândurile unui sistem), `mat` (liniile unui determinant, ca text).
- Totul trebuie să se poată face în minte, în cel mult 30 de secunde.
- Fiecare răspuns se recalculează separat înainte de publicare, iar JSON-ul trebuie să fie valid.
- Repo-ul e public: fără nume, note, școală sau alte date personale.
