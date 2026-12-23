---
title: Pragma Session Restoration
description: Understand what Pragma restores when you reopen the app, and what stays local or temporary.
---

# Pragma Session Restoration

<div class="docs-page-hero docs-page-hero--manilla" aria-hidden="true">
  <img src="/images/docs-illustrations/pragma-session.svg" alt="" width="128" height="72" />
</div>


Session restoration helps you return to recent terminal / workspace state after restarting Pragma or reopening a window.

Related toggles live in **Settings → Features**.

## What Restoration Can Bring Back

Depending on settings and session type, Pragma may restore:

- Recent tabs / panes layout
- Working directory context
- Session metadata needed to continue work

Exact behavior can differ for local shells, SSH sessions, and cloud agent environments.

## What You Should Know

1. **Restoration is convenience, not a backup system.** Important work still belongs in git and durable storage.
2. **Remote sessions** may need to reconnect; restoration cannot invent a live SSH connection if the host is down.
3. **Privacy:** restored session data is for your account/machine workflow — review [privacy](/docs/features/pragma-privacy) if you share a machine.
4. If restoration surprises you (wrong folder, stale tab), disable the feature, restart once, then re-enable after confirming settings.

## Tips

- Commit or stash before risky restarts
- For remote work, prefer documented [Remote & SSH](/docs/features/pragma-remote-ssh) reconnect flow
- Use [Pragma Drive](/docs/features/pragma-drive) for files that must survive across devices

## Related Pages

- [Pragma Terminal](/docs/features/pragma-terminal)
- [Pragma Remote & SSH](/docs/features/pragma-remote-ssh)
- [Pragma Settings](/docs/features/pragma-settings)
- [Pragma Privacy & Telemetry](/docs/features/pragma-privacy)
