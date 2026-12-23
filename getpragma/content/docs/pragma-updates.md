---
title: Pragma Updates
description: Understand Pragma release channels, installers, autoupdates, and release verification.
---

# Pragma Updates

<div class="docs-page-hero docs-page-hero--sky" aria-hidden="true">
  <img src="/images/docs-illustrations/pragma-updates.svg" alt="" width="128" height="72" />
</div>


Pragma releases are built as desktop installers for macOS, Windows, and Linux. Users download the installer for their operating system, and the app can also support update flows after installation.

Users should only need to choose the right operating system, install the app, and keep it updated through the approved release channel.

## Release Channels

Release channels let the team separate stable builds from test builds.

| Channel | Purpose |
|---|---|
| Stable | Recommended release for normal users |
| Preview | Early release for testers |
| Development | Internal builds for engineering |

## Installer Types

Each release should publish:

- macOS `.dmg`.
- Windows `.exe`.
- Linux `.deb`.
- Linux `.rpm`.
- Linux `.AppImage`.

## Version Numbers

Every release should have a clear version number. Users and support teams should be able to tell exactly which version is installed.

## Checksums

Checksums let users verify downloaded files.

Example:

```bash
sha256sum Pragma-*.AppImage
```

The value should match the checksum published with the release.

## Autoupdate

Autoupdate should help users receive fixes without manually downloading every release. Enterprise users may need admin controls for when updates are allowed.

## Credits And Launch Offers

Some releases or onboarding campaigns may include credits, trial access, or launch offers. These should be shown clearly in the app and tied to the user's account so support can explain what was granted and when it expires.

![Pragma launch credits screen](/images/pragma-docs/launch-credits.png)

