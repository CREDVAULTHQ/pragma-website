---
title: Pragma Notifications
description: Learn when Pragma sends notifications, what they mean, and how to control them.
---

# Pragma Notifications

<div class="docs-page-hero docs-page-hero--manilla" aria-hidden="true">
  <img src="/images/docs-illustrations/pragma-notifications.svg" alt="" width="128" height="72" />
</div>


Pragma can notify you when something important happens while you are away from the window — for example a long-running command finishing or an agent task needing attention.

Configure related options in **Settings → Features** (Notifications).

## What Notifications Are For

Common cases:

- A long command finished or failed
- An agent task is waiting for your input
- A background job needs attention

Notifications exist so you do not have to stare at the terminal for every long task.

## What You Should Know

1. **OS permission required.** On macOS, Windows, and many Linux setups, the OS must allow Pragma to show notifications.
2. **Not every event notifies.** Quiet background activity should stay quiet; only meaningful state changes should alert you.
3. **Focus modes / Do Not Disturb** on your OS can suppress alerts even when Pragma settings are on.
4. Notifications should never include secrets. If you see sensitive content in a notification, treat it as a bug and contact support.

## Tips

- Enable notifications when you run long builds, installs, or agent jobs
- Keep the app authorized in OS notification settings
- Pair with [session restoration](/docs/features/pragma-session-restoration) so you can return to the right work after stepping away

## Related Pages

- [Pragma Terminal](/docs/features/pragma-terminal)
- [Pragma Settings](/docs/features/pragma-settings)
- [Pragma Session Restoration](/docs/features/pragma-session-restoration)
