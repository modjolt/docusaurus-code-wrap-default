# Docusaurus: wrap code blocks by default

> **Official ModJolt catalog mod.**

In [Docusaurus](https://github.com/facebook/docusaurus) **v3.10.2**, a site-wide `themeConfig.prism.wordWrap` option so code blocks start wrapped, with the per-block toggle kept.

![Docusaurus docs page with a long code line wrapped inside the code block by default](images/wrapped-by-default.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not supported in 0.4.0-rc.3 | Its checks drive a browser, and on macOS ModJolt starts no browser for someone else's code. After your approval the import stops with the reason; `modjolt abort` leaves the mod out. |
| Linux | Not yet verified | Tried by the maintainers, not verified yet: the Debian 13 VM had no yarn (lab setup), so its install did not run. |

Build notes: Node.js 22. Yarn. Builds the app before its checks.

For Linux: paste this into Claude Code on a Linux machine. This mod is not yet verified on Linux; browser checks of someone else's mods are verified there only in the maintainers' virtual machines, never on real hardware. On a Mac it stops after your approval (see above).

```text
Give me facebook/docusaurus with this exact mod: https://github.com/modjolt/docusaurus-code-wrap-default/tree/2870a47ad650b9445bd00010ca99f6beab677bbc/code-wrap-default and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the Docusaurus version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `2870a47ad650b9445bd00010ca99f6beab677bbc`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** `themeConfig.prism.wordWrap: true` wraps every code block by default, already in the server-rendered HTML. The existing word-wrap toggle still works per block, and `wordWrap=false` or `wordWrap` in a block's meta string overrides the site default. Checked in headless Chrome on a built site: wrapped with JavaScript off and after hydration, real toggle clicks change only that block, overrides work both ways, no console or hydration errors; a guard keeps 9 snapshots of code blocks (HTML, styles, scroll and button state) identical to stock without the option. theme-classic and theme-common tests pass (183, with 5 new). It follows the approach of the open upstream PR [#9349](https://github.com/facebook/docusaurus/pull/9349) and answers [docusaurus#7875](https://github.com/facebook/docusaurus/issues/7875).

**[What it changes, its checks and evidence →](code-wrap-default/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/docusaurus-code-wrap-default%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the Docusaurus project; the code change follows Docusaurus's MIT licence ([UPSTREAM-LICENSE](code-wrap-default/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of Docusaurus, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
