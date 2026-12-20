# SRVA · Semantic Recursive Vector Architecture

[English](https://upgrade92.github.io/SRVA/?lang=en) · [Deutsch](https://upgrade92.github.io/SRVA/?lang=de) · [Review](REVIEW.md)

## English

**How much does an instruction change an answer?** Pick D13 in the descriptor atlas, switch from both models to Luna, and inspect its three gains. Compare the paired responses before interpreting the aggregate.

This is a bilingual, static public edition of the SRVA research lab. The December 2026 snapshot contains 296 of 416 planned author sessions. Eighteen of the 26 current comparisons have complete closed-task results. Four earlier descriptors belong to separate factorial pilots. Incomplete comparisons stay unscored. There is no confirmatory result or human validation.

- The empirical view displays measured changes in accuracy, Brier loss and self-reported confidence. The editable 30 × 12 simulation uses hypothetical numbers. Neither view reads model activations.
- The archive summarises earlier work. The public dataset contains 882 closed responses and a blinded subset of 36 model texts about fictional cases. The original German wording is preserved for evidence. Task explanations, navigation, controls and review criteria are available in both languages.
- The private research workspace, future study packets, reviewer identities and individual review files are excluded. Exports are local. Only the language preference is stored automatically. Save ratings before reloading.
- No build, application server, model API, keys, remote fonts, analytics or prompt generator. GitHub Pages serves static files. Download and extract the repository to run index.html offline. A local static server on localhost is another option.
- Run `node verify.cjs` with Node.js 20+ to check response scores, complete paired estimates, the blind sample checksum, script syntax and deployment constraints. This checks the published extract. It cannot certify model provenance, blinding or the original data collection.

## Deutsch

**Was ändert eine Anweisung?** Wähle im Deskriptoratlas D13, stelle von beiden Modellen auf Luna um und untersuche die drei zusätzlichen Treffer. Die einzelnen Antwortpaare helfen, den Mittelwert einzuordnen.

Diese öffentliche Fassung zeigt den Forschungsstand vom Dezember 2026. Von 416 geplanten Modellsitzungen liegen 296 vor. Für 18 von 26 aktuellen Vergleichen sind die geschlossenen Aufgaben vollständig. Vier frühere Begriffe stammen aus getrennten faktoriellen Pilotstudien. Unvollständige Vergleiche erhalten keinen Effektwert. Die statistische Bestätigung und die menschliche Validierung stehen aus.

- Die empirische Ansicht zeigt Änderungen der Trefferquote, des Brier-Verlusts und der selbst angegebenen Sicherheit. Die editierbare Simulation mit 30 × 12 Werten nutzt hypothetische Annahmen. Beide Ansichten lassen keine internen Modellzustände erkennen.
- Das Archiv fasst frühere Untersuchungen zusammen. Der Datenausschnitt enthält 882 geschlossene Antworten und eine Blindstichprobe von 36 Modelltexten zu fiktiven Fällen. Die deutschen Originaltexte bleiben als Belege erhalten. Aufgabenerklärungen, Navigation, Bedienelemente und Bewertungsregeln sind zweisprachig.
- Das private Arbeitsarchiv, zukünftige Aufgabenpakete, Prüferidentitäten und individuelle Bewertungen bleiben ausgeschlossen. Die Anwendung speichert nur die Sprachwahl automatisch. Bewertungen vor dem Neuladen als Datei sichern.
- Kein Build, Anwendungsserver, Modellzugriff, Schlüssel, Tracking oder Prompt-Generator. Für den Offline-Betrieb das Repository herunterladen, entpacken und index.html öffnen. Alternativ einen lokalen statischen Server verwenden.
- `node verify.cjs` prüft mit Node.js 20+ die Wertung, vollständige Paare, Blindstichprobe, Skriptsyntax und technische Vorgaben des öffentlichen Auszugs. Modellherkunft, Verblindung und ursprüngliche Erhebung lassen sich damit nicht nachweisen.

## Data layout · Datenformat

`data.js` contains the public snapshot. Each closed row follows this order.

`descriptor, model, block, task, intervention (0/1), answer, confidence, correct (0/1), valid (0/1)`

`cases.js` contains the 24 reused task definitions and references. `sample.js` holds the review sample and rubrics. `method.js` includes the planning simulations. Simulations describe hypothetical study power. The 882 responses are dependent within sessions and reused tasks. Never interpret them as 882 independent experiments.
