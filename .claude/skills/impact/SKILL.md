---
name: impact
description: "Impact analysis before a change: which files, tables, tests and queries are affected and what could break. Read-only. Use before touching shared code or a schema."
disable-model-invocation: true
---
# Impact analysis (read-only)

Task: the change described by the text the user typed after the command. If empty, ask for the change.

Do not edit any file.

If we make this change, which files, tables, tests and queries are affected? What could break?
Answer with three lists:
1. **Confirmed in code** (file and line)
2. **Plausible but unchecked**
3. **Unknown** (what you could not determine and why)

Then propose a test list that would catch each risk. Finish with a "Verify" list: the 3 plausible items the human should grep for first.
