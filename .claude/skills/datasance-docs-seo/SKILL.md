---
name: datasance-docs-seo
description: Edit or review docs.datasance.com pages for content-level search and answer-engine discoverability (titles, descriptions, headings, direct answers, canonical pages) without hurting readability or accuracy. Use when a docs task mentions SEO, search intent, answer engines, AI search or citations, or when writing titles and descriptions for pages the website links to. Docs repo only; not for crawl settings, schema or analytics.
---

# datasance-docs-seo

Make docs pages easier to find and to quote accurately. Content-level only: the page itself, not crawl settings. Adapted from GitBook's seo-aeo-documentation skill (MIT, see `../datasance-docs/SOURCE.md`). The rules in `datasance-docs` win.

Better pages can help discovery. No edit guarantees indexing, rankings or citations; never promise one.

## Before you edit

- Identify the reader, the one question or task the page answers, the glossary names it needs, and its scope (component, version line, deployment type).
- Use real search or support questions when the maintainer gives them. Don't invent demand.
- Facts come from the code or an existing canonical page. If sources conflict, flag it.

## Edit

### Lead with the answer

When a section answers a question or completes a task, the answer or outcome comes first. A condition that changes the answer goes in the same sentence.

### Titles, descriptions, headings

- One primary intent per page. The title names it and tells it apart from neighbouring pages: "Deploy PoT on Kubernetes with Helm", not "Installation".
- `description`: 50 to 160 characters, factual, from the page body. Pages that datasance.com links to (`scripts/website-url-map.yaml`) need one first.
- Headings name the concept, task or object. H2 for main sections, H3 below. No skipped levels. Don't turn every heading into a question.

### Passages that stand alone

- Name the subject instead of "this", "it", "the above".
- Define a Datasance term at first use, or link to its Learn home.
- Introduce a common user term once next to the official one when it helps matching, for example "EdgeOps Console (the web console)". Then use the official term.
- Keep prerequisites, limits and warnings next to the step or claim they qualify.

### One canonical answer

- One authoritative page per fact; others link to it with descriptive text (see `../datasance-docs/references/site-architecture.md`).
- If several pages answer the same question, suggest merging them or sharpening their scope. Change other pages only when asked.

## Review tests

1. Intent: does the page answer one clear question or task?
2. Answer: does each section give its answer early?
3. Titles and headings: do they name exactly what follows?
4. Passage: is a section still accurate if retrieved alone?
5. Qualification and scope: do conditions, versions and deployment types travel with the answer?
6. Names: glossary names, used consistently?
7. Canonical: no duplicated or contradicting answer, no missing link to required context?
8. Human: is it clearer for a person, not just more repetitive?

## Don't

- Stuff keywords or synonyms.
- Add an FAQ, a summary or question headings by default.
- Chop clear prose into fragments to look "extractable".
- Claim what a search engine or model prefers.
- Change redirects, sitemaps, `llms.txt`, robots settings or analytics unless the task is site-level work.

## Output

Write or edit mode: the final content, then the main search-related decisions and open questions. Review mode: findings by impact, each with the passage, the risk and a concrete fix. Keep rule violations apart from judgement calls.
