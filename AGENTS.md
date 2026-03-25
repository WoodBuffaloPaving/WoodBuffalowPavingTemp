# Project Agent Instructions

Start with the shared agent registry at [C:\Users\lance\.agents\AGENTS.md](C:\Users\lance\.agents\AGENTS.md).

Boot sequence:

1. Read [C:\Users\lance\.agents\domains-index.yaml](C:\Users\lance\.agents\domains-index.yaml) and match the task to a domain.
2. Read the matching guide under [C:\Users\lance\.agents\domains](C:\Users\lance\.agents\domains).
3. Open the selected workflow under [C:\Users\lance\.agents\skills](C:\Users\lance\.agents\skills).

The `.agents` index is the entry point. Do not browse local skills or domains directly unless the routed guide tells you to.

Canonical rule:

- shared user-managed skills are maintained in [C:\Users\lance\.agents\skills](C:\Users\lance\.agents\skills)
- shared domain routing is maintained in [C:\Users\lance\.agents\domains-index.yaml](C:\Users\lance\.agents\domains-index.yaml) and [C:\Users\lance\.agents\domains](C:\Users\lance\.agents\domains)
- any matching entries under `C:\Users\lance\.codex\skills` should be treated as reference wrappers only

Project rule:

- do not add repo-local copies of shared skills or domains
- if a reusable workflow is missing, add it to the shared `.agents` system and route it there
- keep repo-local agent instructions thin and project-specific
