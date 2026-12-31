/**
 * One picture, which can be asked for again. When the browser brings a page
 * back after Back or Forward, Safari can leave a picture it was fetching at
 * the time "loading" for good: neither `load` nor `error` ever comes.
 */
export function requestPicture(
  src: string,
  /** The image being fetched, a new one on every try. */
  onImage: (image: HTMLImageElement) => void,
  onLoad: () => void
) {
  let waiting: HTMLImageElement | undefined

  /** Ends a fetch still under way, so it can't arrive late or run twice. */
  const drop = () => {
    if (!waiting) return
    waiting.onload = null
    waiting.removeAttribute("src")
    waiting = undefined
  }
  const ask = () => {
    drop()
    const image = new Image()
    waiting = image
    onImage(image)
    image.decoding = "async"
    image.onload = () => {
      waiting = undefined
      onLoad()
    }
    image.src = src
  }

  ask()
  return {
    /** Starts over, unless the picture is already here. */
    retry: () => {
      if (waiting) ask()
    },
    drop,
  }
}
