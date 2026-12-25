import { MacBookPro } from "@/components/product/macbook-pro"
import { marketingAssetPublicUrl } from "@/lib/marketing-assets-urls"

const descriptions = {
  StillHome: "A white sports car in a blue-lit garage on the Mac desktop",
  StillHome1: "A rocket lifting off through clouds on the Mac desktop",
  StillHome2: "A racing driver against a black desktop",
  StillLock: "A sports car on a wet road behind the Lock Screen clock",
  StillLock1: "A newspaper illustration on the Mac Lock Screen",
  StillLock2: "A racing driver on the Mac Lock Screen",
}

export type CaptureName = keyof typeof descriptions

/** The original PNGs are 2–4 MB each; these small tiles use 400 or 960px AVIFs. */
export function DesktopCapture({
  name,
  className,
}: {
  name: CaptureName
  className?: string
}) {
  return (
    <MacBookPro className={className}>
      <picture>
        <source
          type="image/avif"
          srcSet={`/media/home/${name}-400.avif 400w, /media/home/${name}.avif 960w`}
          sizes="auto, 200px"
        />
        <img
          src={marketingAssetPublicUrl(`${name}.png`)}
          alt={descriptions[name]}
          width={1920}
          height={1080}
          loading="lazy"
          sizes="auto, 200px"
          decoding="async"
          className="block size-full object-cover"
        />
      </picture>
    </MacBookPro>
  )
}

export function DisplayPair() {
  return (
    <div className="relative mx-auto size-full">
      <DesktopCapture name="StillHome1" className="absolute top-[10%] left-0 w-3/4" />
      <DesktopCapture name="StillHome" className="absolute right-0 bottom-[5%] w-1/2" />
    </div>
  )
}
