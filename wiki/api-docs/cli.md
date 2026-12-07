---
title: CLI Reference
tags:
  - cli
  - reference
order: 1
---

# CLI Reference

The `diffwiki` command-line interface is the primary way to manage collections, articles, search, plugins, and the local UI. This page documents every command, every option, and its default — the complete surface.

## Running the CLI

All you need is a recent [Node.js](https://nodejs.org) LTS. Run diffwiki on demand with **`npx`**:

```
npx diffwiki <command> [args]
```

Or install it **globally** so the `diffwiki` binary is on your PATH:

```
npm install -g diffwiki
diffwiki <command> [args]
```

Every command on this page is written as bare `diffwiki <command>`, which assumes a global install; prefix it with `npx` if you would rather not install. Building from source is only for contributing to diffwiki itself.

## Global options

These apply to every invocation. Run `diffwiki` with no subcommand to print help.

```
diffwiki [-v | --verbose] [--log <level>] <command> [args]
```

- `-v, --verbose` — verbose logging (sets the log level to `debug`).
- `--log <level>` — log level: `trace|debug|info|warning|error|fatal`.
- `-V, --version` — print the CLI version.
- `-h, --help` — print help (also shown after any error).

Logging flags are read from `process.argv` at startup (before any command runs), so logs are configured before the first action.

## Collections

Collections are the top-level content units. See the [collections guide](/user-guide/collections) for concepts.

### `collection list`

List all registered collections with type, path, and (for external collections) the current git branch.

```
diffwiki collection list
```

No options. Example:

```
diffwiki collection list
```

### `collection create <name>`

Create a new global collection (stored under `~/.diffwiki/collections/<name>`).

```
diffwiki collection create <name> [--hidden]
```

- `<name>` (required) — collection name.
- `--hidden` — create as a hidden system collection (`audience: system`).

```
diffwiki collection create handbook
```

### `collection remove <name>`

Remove an empty global collection (or delete a non-empty global collection with `--force`), or unregister a `repo` or `external` collection without deleting repository files. Clears `defaultCollection` when it matches `<name>` and preserves `~/.diffwiki/meta/<name>/`.

```
diffwiki collection remove <name> [-f | --force] [--json]
```

- `<name>` (required) — collection name.
- `-f, --force` — delete a global collection even when leaf markdown articles remain.
- `--json` — output the removed `CollectionEntry` as JSON.

```
diffwiki collection remove scratch
diffwiki collection remove old-handbook --force
```

### `collection add`

Add the current git repo as an **external** collection — content served from a docs directory, with no `diffwiki.yaml` written. Registered globally and discoverable via `diffwiki collection list`.

```
diffwiki collection add [-d <dir>]
```

- `-d, --docs <dir>` — content dir relative to the repo root. Default: `docs`.

```
diffwiki collection add --docs documentation
```

### `collection init`

Initialize an in-repo wiki: create the wiki directory, write a `diffwiki.yaml`, and register the collection globally.

```
diffwiki collection init [-c <name>] [-p <path>]
```

- `-c, --collection <name>` — collection name. Default: the repo name.
- `-p, --path <path>` — wiki path within the repo. Default: `wiki`.

```
diffwiki collection init --collection docs --path wiki
```

### `collection edit [name]`

Open a collection directory in your editor, so you can write markdown without the web UI. Resolves the editor from `--editor`, then the `editor` config key, then `$VISUAL`, then `$EDITOR`; exits non-zero with guidance when none is set.

```
diffwiki collection edit [name] [--editor <cmd>]
```

- `[name]` — a collection name. Omitted: the collection the current directory belongs to, else the `~/.diffwiki/collections` root.
- `--editor <cmd>` — editor command to use (overrides config `editor`, `$VISUAL`, `$EDITOR`). Split on whitespace, so `code -w` works.

```
diffwiki collection edit handbook             # open the collection directory
diffwiki collection edit --editor "code -w"   # override the configured editor
```

## Global Sync

Sync `~/.diffwiki` (or `$DIFFWIKI_HOME`) with a GitHub repository through a `user/<username>` branch and a single open pull request into `main`. Requires `git` and an authenticated `gh` CLI for pull request operations.

### `link <repo>`

Connect `~/.diffwiki` to `origin/main` of `<repo>` and check out `user/<username>`. Preserves prior local work on `user/<username>`, configures `.gitignore` to exclude local source metadata (`/meta/`), search indexes, runtime logs, `ui.json`, and UI build outputs, and reconciles global paths in `registry.json`.

```
diffwiki link <repo> [--user <username>] [-f | --force] [--json]
```

- `<repo>` (required) — GitHub `<owner>/<repo>` shorthand or HTTPS/SSH Git URL.
- `--user <username>` — override the `<username>` segment in `user/<username>`.
- `-f, --force` — replace an existing `origin` remote URL.
- `--json` — print `LinkResult` as JSON.

```
diffwiki link <owner>/<repo>
diffwiki link git@github.com:<owner>/<repo>.git --force
```

### `pull`

Fetch `origin/main`, rebase `user/<username>` onto it, and reconcile global collections in `registry.json`. Exits non-zero with conflicted paths on unresolved conflicts.

```
diffwiki pull [--prefer <remote|local|manual>] [--no-autostash] [--continue] [--abort] [--json]
```

- `--prefer <remote|local|manual>` — conflict resolution side during rebase. Default: `remote` (`git rebase -X ours origin/main`).
- `--autostash` / `--no-autostash` — stash uncommitted local files (including drafts) before rebasing. Default: `--autostash`.
- `--continue` — continue an in-progress rebase after staging resolved files.
- `--abort` — abort an in-progress rebase and restore pre-pull state.
- `--json` — print `PullResult` as JSON.

```
diffwiki pull
diffwiki pull --prefer local
diffwiki pull --abort
```

### `push`

Commit eligible updates on `user/<username>`, rebase onto `origin/main` when behind, push `origin/user/<username>`, and join an existing open pull request (or open one when none exists). Skips `status: draft` articles by default while keeping draft files on disk.

```
diffwiki push [--include-drafts] [--merge] [--prefer <remote|local|manual>] [-m <msg>] [--title <title>] [--body <body>] [--json]
```

- `--include-drafts` — include `status: draft` articles in the pushed commit. Default: `false`.
- `--merge` — squash-merge the pull request into `main` when conflict-free (including zero-new-edit merges of an open PR) and update local `main`. Default: `false`.
- `--prefer <remote|local|manual>` — conflict preference if `push` rebases onto an advanced `origin/main`. Default: `remote`.
- `-m, --message <msg>` — commit message for staged local changes.
- `--title <title>` — pull request title when creating or updating the open pull request.
- `--body <body>` — pull request body when creating or updating the open pull request.
- `--json` — print `PushResult` as JSON (`prCreated: true` when opened, `false` when joined).

```
diffwiki push
diffwiki push --include-drafts
diffwiki push --merge
```

### `sync`

Run `pull` then `push` in one command: rebase `user/<username>` onto `origin/main`, push non-draft updates to `origin/user/<username>`, and join or open one pull request into `main`.

```
diffwiki sync [--prefer <remote|local|manual>] [--no-autostash] [--include-drafts] [--merge] [-m <msg>] [--title <title>] [--body <body>] [--json]
```

- Accepts the rebase flags from `pull` (`--prefer`, `--autostash`/`--no-autostash`) and the publish flags from `push` (`--include-drafts`, `--merge`, `-m`, `--title`, `--body`, `--json`).
- `--json` — print `{ pull, push }` (`SyncResult`) as JSON.

### `status`

Show global wiki sync status: linked remote, active branch, ahead/behind counts vs `origin/main`, dirty and draft file counts, rebase state, and open pull request.

```
diffwiki status [--fetch] [--json]
```

- `--fetch` — fetch `origin` before computing ahead/behind counts.
- `--json` — print `SyncStatusResult` as JSON.

## Articles

Article commands mutate markdown files inside a collection. The identifier is a **positional** `collection:slug` (or nested `collection/subpath:slug`). For `article create` and `article remove` the collection is optional (`[collection:]title` / `[collection:]slug`) and falls back to `defaultCollection`. See [contributing](/user-guide/continuous-learning).

### `article create "<[collection:]title>"`

Add an article to a collection. Prints the created file path.

```
diffwiki article create "<[collection:]title>" [-b <markdown>] [-t <tag>...] [--audience <public|private|system>] [--status <draft|published|deprecated>]
```

- `<target>` (required) — positional `"[collection:]title"`. Supports nested collection paths (`react/tanstack:Query Keys` or `react:tanstack/Query Keys`) — each path segment is slugified into a subdirectory and the frontmatter `title` is set to the clean leaf title (`Query Keys`).
- `-b, --body <markdown>` — article body. Defaults to a `# <title>` heading when omitted.
- `-t, --tag <tag>` — tag; repeatable and comma-separated. Default: `[]`.
- `--audience <public|private|system>` — visibility. Default: `public`. `system` marks diffwiki-internal content, hidden by default.
- `--status <draft|published|deprecated>` — publish status. Default: `published`.

```
diffwiki article create "handbook:Onboarding" -b "# Onboarding" -t hr,process --status draft
diffwiki article create "react/tanstack:Query Keys" -b "# Query Keys" -t react,tanstack --status draft
```

### `article update "<collection:slug>"`

Update an article's display title, body, tags, audience, and/or status. Omitted fields stay unchanged; pass at least one. `--title` changes the display title without renaming the file. Unrelated YAML fields/comments and an untouched body are preserved. `-t/--tag` **replaces** the whole tag set. Setting `--audience public` / `--status published` clears that field back to the default.

```
diffwiki article update "<collection:slug>" [--title <title>] [-b <markdown>] [-t <tag>...] [--audience <public|private|system>] [--status <draft|published|deprecated>]
```

- `<target>` (required) — positional `"collection:slug"` (nested paths supported, e.g. `react/tanstack:query-keys` or `collection:guide/setup`).
- `--title <title>` — set a nonempty display title without changing the filename.
- `-b, --body <markdown>` — replace the article body.
- `-t, --tag <tag>` — replace all tags; repeatable and comma-separated.
- `--audience <public|private|system>` — set visibility.
- `--status <draft|published|deprecated>` — set publish status.

```
diffwiki article update "handbook:onboarding" -b "# Onboarding\nUpdated." --status published
diffwiki article update "handbook:onboarding" -t hr,onboarding   # overwrite tags only
```

### `article remove "<[collection:]slug>"`

Delete an article file from a named collection (or nested subpath) or from `defaultCollection` when the collection prefix is omitted.

```
diffwiki article remove "<[collection:]slug>"
```

- `<target>` (required) — positional `"[collection:]slug"` (e.g. `handbook:onboarding`, `react/tanstack:query-keys`, or `onboarding` when `defaultCollection` is set).

```
diffwiki article remove "handbook:onboarding"
diffwiki article remove "onboarding"
```

### `article edit "<collection:slug>"`

Open a single article in your editor. Resolves the editor from `--editor`, then the `editor` config key, then `$VISUAL`, then `$EDITOR`; exits non-zero with guidance when none is set.

```
diffwiki article edit "<collection:slug>" [--editor <cmd>]
```

- `<target>` (required) — positional `"collection:slug"`.
- `--editor <cmd>` — editor command to use (overrides config `editor`, `$VISUAL`, `$EDITOR`). Split on whitespace, so `code -w` works.

```
diffwiki article edit "handbook:onboarding"              # open one article file
diffwiki article edit "handbook:onboarding" --editor "code -w"
```

## Tags

Tag commands mutate a single article's tags. The identifier is a **positional** `collection:slug`.

### `tags add "<collection:slug>" <tags>` / `tags remove "<collection:slug>" <tags>` / `tags set "<collection:slug>" <tags>`

Mutate an article's tags: `tags add` unions, `tags remove` subtracts, `tags set` replaces the whole set. Each prints the resulting tag list.

```
diffwiki tags add    "<collection:slug>" <tags>
diffwiki tags remove "<collection:slug>" <tags>
diffwiki tags set    "<collection:slug>" <tags>
```

- `<target>` (required) — positional `"collection:slug"`.
- `<tags>` (required) — comma-separated tags.

```
diffwiki tags add "handbook:onboarding" hr,onboarding
```

## Search

diffwiki ships a built-in native BM25 search and can route to installed search plugins. See [search & RAG](/user-guide/search-and-rag).

### `search index`

Rebuild the search index via the active plugin. No-op (with a hint) when no index-backed plugin is installed — native search needs no index.

```
diffwiki search index [--embed]
```

- `--embed` — also build vector embeddings (may download models on first run).

```
diffwiki search index --embed
```

### `search query [term]`

Search articles via the resolved search engine, falling back to native BM25 when no engine is set or the engine fails. Prints one tab-separated line per hit: `score  collection  title  path  [snippet]`. Short alias: `diffwiki search q`.

```
diffwiki search query [--engine <name>] [-c <name[,...]>] [-t <type>] [--lex <q>]… [--vec <q>]… [--hyde <q>]… [term]
```

- `--engine <name>` — search engine/plugin. Default: config `defaultSearch`, else `native`.
- `-c, --collection <names>` — limit to a collection, or a comma-separated set (`-c notes,knowledge-base`). `system`-audience collections/articles are excluded unless named here or `showSystem` is set.
- `-t, --type <type>` — search type (engine-defined, e.g. `keyword|semantic|hybrid`).
- `--lex <q>` / `--vec <q>` / `--hyde <q>` — **pre-expanded query variants** (each repeatable). When supplied, an upstream LLM has done the query expansion and these typed sub-queries are handed straight to the engine (the positional `term` becomes ranking *intent*). `lex` = BM25 keywords, `vec` = a natural-language question, `hyde` = a hypothetical answer passage. Used by the `dw-recall` agent.
- `[term]` — search term / ranking intent. Default: `""` (empty term browses all articles unranked).

```
diffwiki search query --engine diffwiki-qmd -t semantic "vector databases"
diffwiki search q "vector databases"
# agent-driven expansion:
diffwiki search q "add a cli subcommand" --lex "commander subcommand" \
  --vec "how to add a CLI verb" --hyde "Chain .command().action() off the program factory."
```

## Plugins

Manage external search plugins. See the [Plugin SDK](/api-docs/plugins) for the protocol.

### `plugin install <spec>`

Install a search plugin from an npm spec into the managed plugin root and provision it (run its `setup`). By default the new plugin becomes the default search engine.

```
diffwiki plugin install <spec> [--no-setup] [--no-default] [--prefetch-models]
```

- `<spec>` (required) — npm package spec: `name`, `name@version`, or a local path.
- `--no-setup` — skip the end-to-end setup after install (run `diffwiki search index` later).
- `--no-default` — do not make this the default search engine.
- `--prefetch-models` — pre-download models during setup (heavy).

```
diffwiki plugin install diffwiki-qmd
```

### `plugin register <name> --command <cmd...>`

Register an already-installed executable as a search plugin without touching npm (registered as unmanaged, so `remove` won't `npm uninstall`).

```
diffwiki plugin register <name> --command <cmd...>
```

- `<name>` (required) — plugin name.
- `--command <cmd...>` (required) — command argv to spawn the plugin.

```
diffwiki plugin register my-plugin --command node /abs/adapter.js
```

### `plugin list`

List installed plugins (with kind, version, and enabled/managed/spawnable flags) and available plugins from the built-in catalog.

```
diffwiki plugin list
```

### `plugin remove <name>`

Remove a search plugin. For managed plugins this also runs `npm uninstall` in the managed root.

```
diffwiki plugin remove <name>
```

- `<name>` (required) — plugin name.

```
diffwiki plugin remove diffwiki-qmd
```

## Site

Build a static site or preview it locally. See [sharing](/user-guide/sharing).

### `site export`

Generate a static site deployable to GitHub Pages. Exports the global collections by default, or a single repo project with `--project`.

```
diffwiki site export -o <dir> [-b <path>] [-f <globs>] [-e <globs>] [--project [dir]]
```

- `-o, --out <dir>` (required) — output directory.
- `-b, --base <path>` — base URL path (e.g. `/my-repo/` for GitHub Pages). Default: `/`.
- `-f, --filter <globs>` — only export collections matching these globs (comma-separated).
- `-e, --exclude <globs>` — exclude collections matching these globs (comma-separated).
- `--project [dir]` — build only the repo project from its `diffwiki.yaml`. Default dir: cwd.

```
diffwiki site export -o ./site -b /my-repo/ -f "docs,handbook"
```

### `site preview`

Preview the site built from the repo's `diffwiki.yaml`, ignoring global collections.

```
diffwiki site preview [-p <port>]
```

- `-p, --port <port>` — port to serve on. Default: `4321`.

```
diffwiki site preview -p 4321
```

## UI

Run the local diffwiki app server. See [sharing](/user-guide/sharing).

### `ui up`

Start the diffwiki UI (runs the `diffwiki-app` release matching your CLI version — pinned, never `@latest`). No-op if already running.

```
diffwiki ui up [-p <port>]
```

- `-p, --port <port>` — port to serve on. Default: `4321`.

```
diffwiki ui up
```

### `ui down`

Stop the running diffwiki UI.

```
diffwiki ui down
```

### `ui status`

Show whether the diffwiki UI is running (prints `running · <url> · pid … · since …` or `stopped`).

```
diffwiki ui status
```

### `ui open`

Open the diffwiki UI in the browser, starting it first if needed. When the current directory belongs to a collection, opens that collection's page.

```
diffwiki ui open [-p <port>]
```

- `-p, --port <port>` — port to serve on. Default: `4321`.

```
diffwiki ui open
```

## Config

Read and write persisted config (`~/.diffwiki/config.json`).

### `config set <key> <value>`

Set a config value. `defaultCollection` must name a registered collection (validated). `defaultSearch` takes an `engine[:type]` string and is stored unconditionally (a warning prints when the engine is not installed/enabled).

```
diffwiki config set <key> <value>
```

- `<key>` (required) — config key (e.g. `defaultCollection`, `defaultSearch`, `editor`, `showSystem`).
- `<value>` (required) — config value.

```
diffwiki config set defaultSearch diffwiki-qmd:hybrid
diffwiki config set editor "code -w"        # used by `diffwiki collection edit` / `diffwiki article edit`
diffwiki config set showSystem true         # reveal system-audience content in search + the wiki UI
```

### `config get <key>`

Read a config value. Prints `(unset)` when absent.

```
diffwiki config get <key>
```

- `<key>` (required) — config key.

```
diffwiki config get defaultCollection
```

## Context

Manage the recall/search context — `context.collections` in the repo's `diffwiki.yaml`, the collections `dw-recall` filters to by default. Edits the YAML in place, **preserving your other keys and comments** (and creating the file if absent). Prefer this over hand-editing `diffwiki.yaml`.

### `context show`

Print the current recall-context collections (one per line).

```
diffwiki context show
```

### `context set <names>` / `context add <names>` / `context remove <names>`

Replace, add to, or remove from the context list. `<names>` is comma-separated. Names not in `diffwiki collection list` produce a soft warning.

```
diffwiki context set this-repo,knowledge-base
diffwiki context add python
diffwiki context remove old-collection
```

## Templates

Manage the authoring templates in `~/.diffwiki/templates` (used by the `dw-*` skills). Templates ship bundled with the CLI; each carries its shape/purpose/budget in frontmatter, so the set is self-describing and user-customizable (drop a `*-template.md` with `shape:`/`purpose:`/`budget:` frontmatter to add one).

### `templates init`

Seed `~/.diffwiki/templates` from the CLI's bundled templates. **Never overwrites** an existing file — your own templates win. Idempotent.

```
diffwiki templates init
```

### `templates list`

List available templates with their shape, purpose, and token budget (read from each template's frontmatter). This is the discovery API skills use instead of hard-coding shapes.

```
diffwiki templates list          # shape · purpose · [budget]
diffwiki templates list --json   # [{ shape, purpose, budget, file, path, category }]
diffwiki templates list --category meta --json
```

The default category is `article`. Use `--category meta` or `all` for source templates. User copies override bundled defaults; `path` is the effective file to read.

## Raw source metadata

```sh
diffwiki meta init [collection] [--json]
diffwiki meta new typescript:guide/setup.mdx --template history --json
diffwiki meta new typescript --template external-source-extract --json
diffwiki meta new typescript:guide/setup.mdx --template dream-learning --json
diffwiki meta reindex [collection] [--json]
```

`meta init` creates missing manifests for actual article files, including index/README pages and repo collections. With no collection, it scans registered collections. Article create/update also creates its own empty mirror; it does not invent source evidence.

`meta new` needs an existing collection and, for page scope, an exact existing `.md`/`.mdx` filename. It returns `{ id, path, target, mirror_path?, index_paths }`. Fill the returned Markdown directly with actual quotations, code, or retrieved excerpts. The CLI sets kind, collection, optional article path, and UTC capture time; it does not fetch URLs.

The default store is `~/.diffwiki/meta` (or `$DIFFWIKI_HOME/meta`). Article manifests mirror `<collection>/<relative-file>`. Records and optional attachments live in `<collection>/.meta/`; its `META.md` groups source links. The root `meta/META.md` links collections. Metadata is not published with articles; back it up separately.

After editing or deleting a record manually, run `meta reindex`. It refreshes generated listings and preserves raw records and notes outside the listing markers. It reports malformed records and broken scope links. It does not restore deleted records or manage pruning. If metadata fails after an article saves, use the reported saved path and repair command rather than creating another article.

## Diagnostics

### `lint`

Lint articles against the template shapes — frontmatter, token budgets, reference presence, lingering `draft` status, and `diffwiki-template` tag leaks. Skips `system` collections. Exits non-zero when any error-level finding exists.

```
diffwiki lint [-c current|all|<names>]
```

- `-c, --collections <scope>` — `current` (the cwd's collection, default), `all`, or a comma-separated list.

### `doctor`

Diagnose configuration issues: home directory, registry, collection paths, default collection, and every registered plugin's readiness. Exits non-zero when any diagnostic is an error.

```
diffwiki doctor [--fix]
```

- `--fix` — attempt repairs: re-provision every enabled plugin (re-runs each plugin's setup), which auto-installs missing tools (e.g. `rg`/`fzf` via a detected package manager — mise, then Homebrew) before re-diagnosing.

```
diffwiki doctor
diffwiki doctor --fix
```
