# UXM Alliance

Static website on GitHub Pages. The site root is the repository root. No build step.

## Constraints

- Pure HTML/CSS/JS. Bootstrap via CDN (https://getbootstrap.com/docs/6.0/components). Avoid runtime network dependencies: the only allowed requests are local `fetch` of `db/` files and the Supabase RPC of the Alliance page.
- Language from `navigator.language` or `?lang=xx`. Default: English. Languages: es, en, pt, it, de, fr, ja, ru, zh, tr, pl, uk.
- Identifiers in English (camelCase JS, kebab-case CSS). Visible texts and comments may be Spanish. Enforced by `tests/naming-convention.test.cjs`.
- UTC-2 is the origin timezone of every activity schedule; scripts convert to the visitor's zone.
- Git: the user commits manually. Do not run `git add` or `git commit`; propose atomic commit messages.

## Source of truth (code wins over docs and over this file)

| Domain | Where |
|---|---|
| Manual site code | `index.html`, `pages/*.html`, `css/style.css`, `js/app.js`, `js/i18n.js`, `js/i18n/<page>/i18n.js` |
| Daily activities | variables in `js/daily-activities.js` |
| 3D castle | `TOWERS`, `SANCTUARIES` in `js/kingdom-castle.js` |
| Alliance bonuses | `window.ALLIANCE_BONUSES` in `js/alliance-bonuses.js` (texts in `js/i18n/index/i18n.js`) |
| Strategy library, KvK, research, buildings, player levels | `db/library/`, `db/kvk/`, `db/research/`, `db/buildings/`, `db/player/` (rules in `db/AGENTS.md`) |
| Alliance members and duel | Supabase RPC `public.get_uxm_alliance_page()` |

- When the user reports manual edits: review the diff, respect them (never revert or overwrite) and update `docs/core/project-rules.md` with the resulting behavior.
- Obsolete, ignore: `src/` and the `db/*.json` files at the root of `db/`.

## Where to read (only what the task needs)

| Task | Read |
|---|---|
| Site behavior and rules | `docs/core/project-rules.md` |
| Layout, spacing, responsive | `docs/core/responsive-design.md` |
| Alliance page, Supabase, RPC, RLS | `docs/architecture/supabase-alliance-api.md` |
| JSON formats in `db/`, activity variables | `docs/core/data-sources.md` |
| Colors and CSS tokens | `:root` in `css/style.css` |
| Editing anything under `db/` | `db/AGENTS.md` (loads when you read there) |

## Hard rules

- Never commit or expose the Supabase Secret Key (`sb_secret_...`). The browser only uses the Publishable Key, sent in the `apikey` header.
- The site never writes JSON files. Do not invent player progress.
- Alliance exclusions (`WARRIORS_EXCLUDED_NAMES`, `GODDESS_NAMES`) use `player_id`, never names.
- New identifiers must follow the naming rule from the first commit.

## Verify

- `tests/naming-convention.test.cjs` and `tests/hero-upgrade.test.cjs` (run with `node`). <!-- confirmar comando exacto -->
