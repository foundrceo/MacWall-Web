import Script from "next/script"

export { resolveMetaPixelId } from "@/lib/analytics/meta-config"

/**
 * Meta Pixel base code: loads on every page and fires `PageView` with an event
 * id, so Meta can match it to the copy its hosted Conversions API sends.
 * The pixel's own PageView on history changes is off: PageViewTracker sends
 * those, with an event id, and skips URLs that carry a key or email.
 */
export function MetaPixel({ pixelId }: Readonly<{ pixelId: string }>) {
  return (
    <Script
      id="meta-pixel"
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq.disablePushState = true;
fbq('init', '${pixelId}');
window.__mwMetaPageViewHref = location.href;
fbq('track', 'PageView', {}, {eventID: (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'pv_' + Date.now() + '_' + Math.random().toString(36).slice(2)});
        `.trim(),
      }}
    />
  )
}
