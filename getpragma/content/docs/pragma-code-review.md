---
title: Pragma Code Review
description: Review diffs, comments, generated code, and changes from the AI agent inside Pragma.
---

# Pragma Code Review

<div class="docs-page-hero docs-page-hero--clay" aria-hidden="true">
  <img src="/images/docs-illustrations/pragma-review.svg" alt="" width="128" height="72" />
</div>


Pragma includes code review tools so users can inspect changes before accepting them.

The review experience is designed for developers who want to inspect human edits, AI-generated edits, and Git changes in one place.

![Pragma code review interface](/images/pragma-docs/code-review.png)

## What Code Review Is For

Code review helps users:

- Check AI-generated edits.
- Review local changes before committing.
- Compare old and new code.
- Leave comments.
- Ask the agent to explain a diff.
- Catch risky changes before they reach production.

## Review Flow

1. Make a change manually or with the AI agent.
2. Open the review view.
3. Inspect changed files.
4. Read or add comments.
5. Ask the agent to explain uncertain parts.
6. Accept, revise, or discard the change.

## Reviewing AI Work

Users should not blindly trust AI-generated code. The review view is where they can check:

- Did the agent edit the intended files?
- Did it change unrelated behavior?
- Did it add tests?
- Did it expose secrets?
- Did it change production settings?

## Git Integration

The Git dialog helps users understand changes in source control. This is useful before commits, pull requests, releases, or handoff to another developer.

## Reviewing Agent Changes

When the AI agent changes files, users should review the proposed diff before accepting it. The code review surface is designed to show changed files, comments, generated edits, and actions such as accepting or refining the work.

## Best Practice

For important code, users should combine review with tests:

```bash
git diff
npm test
```

or the equivalent command for the project.
