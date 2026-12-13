---
name: datasance-docs-prereq-check
description: Read a Datasance task page (Get started, tutorial, how-to guide, quick start) as a reader with no prior context and list the accounts, credentials, tools, versions, network access, existing resources and earlier steps it assumes but never states. Use before publishing or reviewing a Get started page or tutorial, or when asked what a new user would get stuck on. Reports each assumption as stated, linked, late or missing.
---

# datasance-docs-prereq-check

A task page has a prerequisite gap when a step works only if the reader already has something, or already did something, that the page never mentions. Writers rarely see these gaps because their own setup is complete. Adapted from GitBook's prerequisite-gap-checker (MIT, see `../datasance-docs/SOURCE.md`).

Phase 8 makes this check a pass criterion for Get started and Tutorials (D8.4).

## Read the page cold

If you can start a subagent, give it only the page text and these instructions. If you are that subagent, or can't start one, run the check yourself. Don't start another subagent.

Every flag needs evidence on the page: a command a step runs, a value or variable it uses, a resource it acts on, or a requirement mentioned anywhere on the page. If the page shows the need and never provides it, flag it. If the need comes only from what you know about similar tools, don't.

## Steps

1. **End state.** One sentence: what the reader has when they finish.
2. **Assumptions per step.** For each step, what must already be true? Check:
   - Accounts and access: a registry account, a cluster, SSH access to a host
   - Credentials: tokens, kubeconfig, registry secrets, the Controller user, and where each comes from
   - Tools: potctl, kubectl, Helm, Docker or Podman, and the version when it matters
   - Hosts and network: OS and architecture, open ports, outbound access to a registry, DNS
   - Environment: environment variables, working directory, config files, the potctl namespace
   - Existing resources: a Controller, an Edgelet node, an application, a volume, a secret
   - Earlier steps: things done on another page, or a value from an earlier step
3. **Classify** each item:
   - **Stated**: the page says to have or do it before the step that needs it
   - **Linked**: the page links to where it is covered, before that step
   - **Late**: mentioned only after the step that needs it
   - **Missing**: never mentioned
4. **Impact** of each Late or Missing item: **Blocks** (the step fails or can't start) or **Slows** (the reader can work it out but has to stop and search).
5. **Drop noise.** Don't flag general skills (a terminal, a text editor, a browser), anything covered by an audience statement on the page, or wording problems. One item per assumption.

## Report

Start with the end-state sentence. Then one table of every Late or Missing item, Blocks first:

| Step | Assumes | Status | Impact | Suggested fix |
| --- | --- | --- | --- | --- |

Then the Stated and Linked items, one line each.

If asked to fix the page, add or update the "Before you begin" section above the first step and move Late items there. Don't invent specifics such as a port, a role or a version; write `TODO(verify)` where the page doesn't give the value. Versions come from the variables or the support matrix, never typed.

This check over-flags more than it misses. Present results as things a reader might trip on and let the writer decide.
