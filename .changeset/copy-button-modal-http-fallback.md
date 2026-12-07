---
'@lar-works/design-system': patch
---

Mount `CopyButton`'s plain-HTTP fallback `<textarea>` inside the active `dialog` or `alertdialog` focus scope so copying works inside focus-trapped modals when `navigator.clipboard` is unavailable.
