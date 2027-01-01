# OFFSCRIPT Screenshot Archive

This folder contains design-review screenshots and canonical review HTML files.
Each review folder has desktop/mobile source screenshots and one obvious review HTML file.

## Canonical review files

- `publishing/publishing-review.html` - publishing flow states
- `title-page/title-page-review.html` - title-page variants
- `home/home-review.html` - home review
- `home-navigation/home-navigation-review.html` - home navigation review
- `navigation/navigation-review.html` - navigation review
- `thoughts-conversation/thoughts-conversation-review.html` - thoughts/conversation review
- `discover/discover-review.html` - discover review
- `explore/explore-review.html` - explore review
- `onboarding/onboarding-review.html` - onboarding flow screens and interactive states

The review HTML files embed their screenshots as base64, so they can be opened directly without a running application.

## Source folders

Review source screenshots live in each review folder under `desktop/` and `mobile/`.
The top-level `desktop/` and `mobile/` folders are the legacy full-page/viewport capture archive.
They are kept for historical reference and are not canonical review exports.

## Archive notes

- `publishing/` contains both the newer publishing flow states and the older validation/conversation/reveal states.
- `title-page/` is the canonical singular title-page review folder.
- Exact duplicate sources were removed where one source already represented the same capture:
  - the duplicate desktop Explore TV Shows viewport capture
  - the duplicate mobile Nosferatu search-state capture
  - the duplicate Home profile-composer capture, retained under publishing as `01-empty`
- The obsolete generic root `review.html` export was removed because it was not referenced and was superseded by the focused review folders.
