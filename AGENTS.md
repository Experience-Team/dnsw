# Working together on DNSW

At the start of work in this repository, read and apply these files relative to the repository root.

- [Working Together skill](.agents/skills/working-together/SKILL.md)
- [DNSW working agreement](docs/working-together.md)
- [Project rules](CLAUDE.md): the standing rules, prototype interaction checks and experience principles. They apply to every tool, not only Claude, and a decision agreed in them holds until the user changes it there.

If `$working-together` is absent from the skill list, open the files directly. The skill lives in the hidden `.agents` directory. Check the paths in this checkout before reporting a missing skill or asking someone to supply it.

Use the current brief and respect the status of each decision. Keep draft proposals open for discussion.

## Before responding to each request

Reopen the Working Together skill and apply its role check before answering any new exploration, recommendation, review or implementation request. Include follow-ups and discussion-only prompts, even when the user says “without building anything”. Do this automatically without waiting for someone to invoke `$working-together`.

Start each new exploration with the skill’s brief role acknowledgement. Flag any overlap before offering solutions or making edits. Carry the user’s stated role forward until they explicitly change it.
