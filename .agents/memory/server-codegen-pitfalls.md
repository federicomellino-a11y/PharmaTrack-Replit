---
name: server.py code generation pitfalls
description: Problemi sintassi ricorrenti quando si genera/modifica server.py via Python string manipulation
---

## Rule
Quando si inserisce codice Python dentro Python (heredoc o str.replace), fare SEMPRE `ast.parse()` sul risultato prima di pushare su GitHub.

**Why:** Due errori trovati in produzione:
1. `return v"` — stringa di replacement che terminava con `"` lasciava un apice sporgente
2. `.replace("\n", " ")` — il `\n` nella stringa Python veniva interpretato come LF letterale nel file target, rompendo la sintassi

**How to apply:**
```python
import ast
try:
    ast.parse(content)
    print("SYNTAX OK")
except SyntaxError as e:
    print(f"line {e.lineno}: {e.msg}")
    raise  # STOP, non pushare
```
Aggiungere questo check SEMPRE dopo ogni modifica automatica di server.py, prima del push.

Per escape sequences (`\n`, `\t`) dentro heredoc destinati a essere codice Python:
- Usare `\\n` nella stringa Python sorgente (doppio backslash)
- Oppure costruire il codice con `repr()` per le stringhe letterali
