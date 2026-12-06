# ScapeRev

This repository contains a starter marketing site for ScapeRev and workflows for testing code and drafting sourced market research. It is a fresh implementation. The Base44 site and its data are separate.

## Website

The site is plain HTML and CSS with no package installation. Use Node 24 to run `node --test`. To preview, serve `site/` as a static site or run `npx wrangler dev` from the repository root. Connect the repo to Cloudflare Workers Builds for a hosted preview. Leave the build command blank and use `npx wrangler deploy` for deployment. The checked-in Wrangler config publishes only `site/`.

Before pointing `scaperev.com` at the new site, confirm the public copy and replace or verify `hello@scaperev.com`. Test the contact route on desktop and mobile. Keep the Base44 site live while checking the preview. Preserve existing business email DNS records during the cutover.

## Working with agents

Start Codex in this repository and ask it to use the project roles from `.codex/agents/`. One example is “Use the ScapeRev researcher to outline landing page changes, have the builder implement the approved changes, then ask the reviewer to check the diff and tests.” `AGENTS.md` defines the handoff. `docs/agent-evaluations.md` contains reusable examples for reviewing agent behavior. Custom role instructions guide behavior. The parent session's permissions govern what a role can actually access.

## Running the public research workflow

After merge, create a GitHub Actions environment called `research`, restrict it to `main`, and add a scoped `OPENAI_API_KEY` as an environment secret. An optional `OPENAI_MODEL` environment variable selects a web-search-capable Responses API model. The default is `gpt-5-mini`. Runs make paid API calls. Keep the key in the research environment so ordinary PR checks have no need for it.

In **Actions → ScapeRev market research**, choose a topic and run the workflow from `main`. Download `research-brief` from the completed run. The first call searches the public web and returns sources. A second call critiques the draft, with no tools. Check the original sources yourself before using the brief. This repository is public. Treat workflow artifacts as public and use the built-in public topics only. Locally, run `node scripts/research.mjs landing-pages` with the same environment variables. Move the previous `research-brief.json` before rerunning.

## Repository settings

Protect `main` with a pull request rule and require the **Website and workflow tests** check after it first runs. Enable secret scanning and push protection where available. Keep tests separate from deployment credentials. Review any change to workflow permissions, environment access, or the production hostname before merging it.
