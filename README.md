# Docusaurus: wrap code blocks by default

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the Docusaurus project.

![Docusaurus docs page with a long code line wrapped inside the code block by default](images/wrapped-by-default.png)

In [Docusaurus](https://github.com/facebook/docusaurus) **v3.10.2**, a site-wide `themeConfig.prism.wordWrap` option so code blocks start wrapped, with the per-block toggle kept.

**Asked for in** [docusaurus #7875](https://github.com/meta/docusaurus/issues/7875).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me facebook/docusaurus with this exact mod: https://github.com/modjolt/docusaurus-code-wrap-default/tree/2870a47ad650b9445bd00010ca99f6beab677bbc/code-wrap-default and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the docusaurus version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `2870a47ad650b9445bd00010ca99f6beab677bbc`.

## What it does and does not do

`themeConfig.prism.wordWrap: true` wraps every code block by default, already in the server-rendered HTML. The existing word-wrap toggle still works per block, and `wordWrap=false` or `wordWrap` in a block's meta string overrides the site default. Checked in headless Chrome on a built site: wrapped with JavaScript off and after hydration, real toggle clicks change only that block, overrides work both ways, no console or hydration errors; a guard keeps 9 snapshots of code blocks (HTML, styles, scroll and button state) identical to stock without the option. theme-classic and theme-common tests pass (183, with 5 new). It follows the approach of the open upstream PR [#9349](https://github.com/facebook/docusaurus/pull/9349) and answers [docusaurus#7875](https://github.com/meta/docusaurus/issues/7875).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-13. Code: Docusaurus v3.10.2, mod tree `2870a47ad650b9445bd00010ca99f6beab677bbc`. Evidence: `code-wrap-default/images/wrapped-by-default.png` in that tree. Checks: `wrapped-by-default` and `stock-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. The Debian 13 VM had no yarn (lab setup), so its install did not run. |

Checked with Node.js 22. Yarn. Builds the app before its checks.

## Licence

Independent mod, not endorsed by the Docusaurus project; the code change follows Docusaurus's MIT licence ([UPSTREAM-LICENSE](code-wrap-default/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
