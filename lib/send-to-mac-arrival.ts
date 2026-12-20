/** The parameter `/download/latest` adds when it turns a phone or PC away. */
const SEND_PARAM = "send"

/** True when the visitor came from a download they couldn't open. */
export function arrivedToSend(search: string): boolean {
  return new URLSearchParams(search).get(SEND_PARAM) === "1"
}

/** The same address without it; campaign parameters and the hash stay. */
export function withoutSendParam(href: string): string {
  const url = new URL(href)
  url.searchParams.delete(SEND_PARAM)
  return `${url.pathname}${url.search}${url.hash}`
}
