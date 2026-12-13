# facebook/docusaurus: Wrap long lines in every Docusaurus code block by default

_In the author's words:_ docusaurus issue #7875 'Global toggle code wrap button': a site-wide default so code blocks are word-wrapped from the start ('the real need is wrap on by default'). New theme option themeConfig.prism.wordWrap (default false); a code block can override it with wordWrap / wordWrap=false in its metastring; the existing per-block 'Toggle word wrap' button still works; the wrap style is rendered on the server so there is no layout shift. Without the option, code blocks render exactly as stock.

## What it does

**Benefit:** a Docusaurus site can wrap long lines in **every code block by default**, with one theme option, instead of making each reader click "Toggle word wrap" on each block.

```js title="docusaurus.config.js"
themeConfig: {
  prism: {
    wordWrap: true,
  },
},
```

- With `prism.wordWrap: true`, code blocks are wrapped from the **server-rendered HTML** on, so there is no flash of unwrapped code and no layout shift when React loads (and no hydration warning).
- The existing per-block "Toggle word wrap" button still works: it shows as pressed, and a click turns wrapping off (and on again) for that one block only.
- One block can override the site default in its meta string: `wordWrap=false` keeps it unwrapped (for wide tables or ASCII art), `wordWrap` (or `wordWrap=true`) wraps it even when the site default is off.
- Without the option, and without `wordWrap` in a meta string, code blocks render **exactly as stock** (same HTML, styles and toggle behaviour).
- Docs: a "Word wrap" section in the code blocks guide and a `wordWrap` row in the `prism` theme configuration table.

Answers [facebook/docusaurus#7875 "Global toggle code wrap button"](https://github.com/facebook/docusaurus/issues/7875).

![prism.wordWrap: true: long lines wrap by default; the block with wordWrap=false keeps its columns](images/wrapped-by-default.png)

![The per-block "Toggle word wrap" button still turns wrapping off for one block](images/toggle-still-works.png)

![Without the option (stock behaviour): long lines scroll sideways](images/stock-without-option.png)

- **Verified on:** Docusaurus **v3.10.2** (commit `f37f90355849`, the latest stable release), macOS (darwin-arm64), **Node 22.22.1**. This changes your own copy of the Docusaurus repository (the `@docusaurus/theme-common` and `@docusaurus/theme-classic` packages built from it), not the packages your site installs from npm. To use it on your site, build the site with this copy's packages (for example, put the site inside the copy's workspace and start it with `DOCUSAURUS_SITE=<folder> docusaurus`, the command `modjolt use --link` gives you).

**Checks** (a small Docusaurus site in `checks/site`, built with this copy's own packages and served as static files, read in headless Chrome at 1100 px wide; long shell and JavaScript lines, one block with line numbers, one short block, and blocks with `wordWrap=false`, `wordWrap` and no meta):

- `wrapped-by-default` (proof, fails without the mod): with `prism.wordWrap: true`, every block is wrapped (`white-space: pre-wrap`, `overflow-wrap: anywhere`, no sideways scroll) in the server-rendered HTML with JavaScript off and after hydration; the toggle button shows as pressed; a real click on it unwraps that block only (it scrolls sideways again, the others stay wrapped) and a second click wraps it again; `wordWrap=false` keeps a block unwrapped and its button still wraps it; without the option, `wordWrap` wraps one block and the others stay unwrapped; no console errors (hydration).
- `stock-unchanged` (guard): without the option, 9 snapshots of the code blocks (outer HTML, the `code` element's style attribute, computed `white-space` / `overflow-wrap` / `word-break` / `display` / `min-width` / `counter-reset`, the `pre` overflow, sideways scrolling, height and the button state) are identical to stock v3.10.2: server HTML, hydrated, after one and two clicks on the toggle, the line-numbered block toggled, and a block with `wordWrap=false` (`checks/stock-dom.json`, recorded from stock with `wrap.mjs record`, recorded twice and identical).
- The app's own tests (`modjolt test`): `jest` on `packages/docusaurus-theme-classic` and `packages/docusaurus-theme-common`: untouched v3.10.2 passes (18 suites, 178 tests) and so does the mod (18 suites, 183 tests: the mod adds 2 theme-option tests and 3 meta-string tests). `eslint` is clean on the touched files.

**Limits**

- Only the classic theme's string code blocks (Markdown fences and `<CodeBlock>` with a string) are covered; `<CodeBlock>` with JSX children has no wrap button in stock either.
- The reader's choice is not remembered across pages or blocks: a click toggles one block until the page is reloaded (as stock). Syncing the choice across blocks and visits (maintainer PR #9349's idea) is not part of this mod.
- `wordWrap` is a meta-string key only; there is no `wordWrap` prop on `<CodeBlock>`.
- As in stock, turning wrapping off with the button removes the `code` element's whole inline style, which on a line-numbered block also holds its counter reset (a stock behaviour this mod keeps; its visible effect was not checked).

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export code-wrap-default --url <its GitHub address, pinned to a commit>`)._

## What changes

- `packages/docusaurus-theme-classic/src/__tests__/options.test.ts`
- `packages/docusaurus-theme-classic/src/options.ts`
- `packages/docusaurus-theme-classic/src/theme/CodeBlock/Content/String.tsx`
- `packages/docusaurus-theme-classic/src/theme/CodeBlock/Content/index.tsx`
- `packages/docusaurus-theme-common/src/hooks/useCodeWordWrap.ts`
- `packages/docusaurus-theme-common/src/internal.ts`
- `packages/docusaurus-theme-common/src/utils/__tests__/codeBlockUtils.test.ts`
- `packages/docusaurus-theme-common/src/utils/codeBlockUtils.tsx`
- `packages/docusaurus-theme-common/src/utils/useThemeConfig.ts`
- `website/docs/api/themes/theme-configuration.mdx`
- `website/docs/guides/markdown-features/markdown-features-code-blocks.mdx`

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/facebook/docusaurus.git |
| Base / mod version | v3.10.2 (`f37f90355849`) / mod `85b5c12980f2` |
| Last tested | VERIFIED on v3.10.2 · darwin-arm64 · Node 22.22.1 (`.nvmrc` says 22) · 2026-12-13 |
| Behavioral checks | `wrapped-by-default` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-13: `jest` on `packages/docusaurus-theme-classic` and `packages/docusaurus-theme-common` passes on untouched v3.10.2 (18 suites, 178 tests) and with the mod (18 suites, 183 tests), no failures added |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep code-wrap-default as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update facebook/docusaurus or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- Docusaurus is made by Facebook, Inc. and its affiliates (now Meta) and the Docusaurus contributors (MIT). The request is #7875 by JPeer264 (2022), with 23 thumbs-up; Josh-Cena and slorber discussed the design there, and aMacDawg pointed out that the need is wrap on by default.
- Prior work on the same request: [facebook/docusaurus#9349](https://github.com/facebook/docusaurus/pull/9349) "feat: global toggle code wrap button" by OzakIOne (Docusaurus maintainer), open since 2023-09-27 and not merged, is the upstream path. It keeps the wrap state in a shared localStorage slot (`docusaurus.code.wordWrap`) so one click wraps every block, and renders the wrap style through React (`codeStyle` on the `code` element) instead of only setting it on the DOM. This mod borrows that `codeStyle` approach and the `wordWrap` naming, but answers the "on by default" part of the issue with a site option and per-block meta overrides (the follow-up the PR description suggests), and does not add the shared/persisted toggle. ZenaMel's swizzle workaround in the issue thread (2025-05) adds a per-block `wrap` modifier.
- Upstream: [facebook/docusaurus](https://github.com/facebook/docusaurus.git), MIT; its licence: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of facebook/docusaurus and is shared under its licence; the modified files are listed under "What changes". The two changed documentation pages are under `website/docs`, which Docusaurus licenses under CC BY 4.0: [UPSTREAM-LICENSE-DOCS](UPSTREAM-LICENSE-DOCS); the added "Word wrap" section and table row are a modification of those pages.
- This mod: ModJolt
- Independent mod, not endorsed by the facebook/docusaurus project. Made with ModJolt (this line may be removed; licence notices stay).
