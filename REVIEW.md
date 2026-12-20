# SRVA 9.0 · Release review / Freigabeprüfung

Six independent model reviewers covered two perspectives each. These are engineering and design checks. No human usability study or external scientific review was conducted.

Sechs getrennte Modellprüfer übernahmen jeweils zwei Perspektiven. Eine Nutzungsstudie mit Menschen und eine externe wissenschaftliche Begutachtung stehen aus.

| # | Perspective / Perspektive | Finding and change / Befund und Korrektur |
|---|---|---|
| 1 | First visit / Ersteinstieg | The opening chart now uses the current screening. Frühere Versuche stehen im Archiv. |
| 2 | Navigation | Separate links lead to the evidence matrix, cases and blind review. Jeder Bereich hat eine eigene Sprungadresse. |
| 3 | Keyboard / Tastatur | Point selection and rotation have keyboard alternatives. Die Fokusmarkierung bleibt sichtbar. |
| 4 | Mobile | Wide tables scroll inside their container. Auf kleinen Displays verdecken keine fixierten Spalten die Daten. |
| 5 | Statistics / Statistik | The model-specific ceiling is explicit. Die Bestätigung benötigt eine neue Kalibrierung. |
| 6 | Units / Zähleinheiten | The last 20 descriptors have 160 planned context pairs. Das entspricht 480 geschlossenen Aufgabenpaaren und 80 Textpaaren. |
| 7 | Privacy / Datenschutz | Local reviews use a restricted schema and pseudonyms. Unbekannte Felder werden abgewiesen. |
| 8 | Performance / Ladezeit | Only the core data and interface scripts load at entry. Falldaten, Texte und Fachmodule laden bei Bedarf. |
| 9 | Language / Sprache | DE and EN share the same data and selection state. Originalbelege bleiben deutsch und sind gekennzeichnet. |
| 10 | 3D interaction / Punktauswahl | The nearest point wins with a depth tie-break. Bei gleicher Entfernung erhält der vordere Punkt Vorrang. |
| 11 | Reproduction / Nachvollziehbarkeit | Protocol and sample hashes bind review files to a snapshot. Der Referenzprüfer berechnet die geschlossenen Effekte nach. |
| 12 | Publication / Veröffentlichung | Public files use relative paths and omit the private workspace. Die Oberfläche verspricht keinen privaten Zugriff auf die öffentliche Ausgabe. |

## Checks / Prüfungen

- Recalculate correctness and paired mean differences with `node verify.cjs`. Vollständige Bedingungen, Brier-Verlust und Sicherheit nachrechnen.
- Switch languages after choosing D13 and Luna. Der Unterschied bleibt bei +25 Prozentpunkten für Luna.
- Change a simulation setting and switch languages. Die Simulation behält ihre Parameter.
- Compare blind-file import against a mismatched checksum. Eine abweichende Stichprobe muss abgewiesen werden.
- Inspect the narrow layout and test the Pages path with both language links. Die URL darf keinen absoluten Pfad zu lokalen Skripten voraussetzen.
