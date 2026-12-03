import Script from "next/script"

export { resolveOpenAiPixelId } from "@/lib/analytics/openai-config"

/**
 * ChatGPT Ads measurement pixel (ads.openai.com). Loads on every public page
 * and sends `page_viewed` for the page it loads on; PageViewTracker sends the
 * later in-app navigations. The SDK keeps the `oppref` ad click id from the
 * landing URL in a first-party cookie for 30 days.
 */
export function OpenAiPixel({ pixelId }: Readonly<{ pixelId: string }>) {
  return (
    <Script
      id="openai-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
(function (w, d, s, u) {
  if (w.oaiq) return;
  var q = function () { q.q.push(arguments); };
  q.q = [];
  w.oaiq = q;
  var js = d.createElement(s);
  js.async = true;
  js.src = u;
  var f = d.getElementsByTagName(s)[0];
  f.parentNode.insertBefore(js, f);
})(window, document, "script", "https://bzrcdn.openai.com/sdk/oaiq.min.js");
oaiq("init", { pixelId: "${pixelId}" });
window.__mwOaiPageViewHref = location.href;
oaiq("measure", "page_viewed", { type: "contents", contents: [{ id: location.pathname, content_type: "page" }] });
        `.trim(),
      }}
    />
  )
}
