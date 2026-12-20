/**
 * True on a Mac, where a `macwall://` link can open the app. Reads the tag
 * components/platform/visitor-platform-script.tsx sets on <html>; call it in
 * effects and handlers only (rendering uses the `platform-*` variants). On a
 * phone such a link shows Safari's "address is invalid" alert.
 */
export function canOpenMacApp(): boolean {
  return document.documentElement.dataset.platform === "mac"
}
