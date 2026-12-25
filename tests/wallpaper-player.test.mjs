import assert from "node:assert/strict"
import test from "node:test"

import { mountClient } from "./mount-client.mjs"

const HAVE_CURRENT_DATA = 2
const HAVE_FUTURE_DATA = 3
const HAVE_ENOUGH_DATA = 4

test("a paused download shows the spinner only when playback runs dry", () => {
  const film = {
    duration: 12,
    currentTime: 5,
    readyState: HAVE_ENOUGH_DATA,
    paused: false,
    play: async () => {},
    pause() {},
  }
  const player = mountClient("components/detail/wallpaper-player.client.tsx", "PlayerInner", {
    props: { previewSrc: "/previews/a.mp4", poster: "", title: "Rain", posterAlt: "Rain" },
    modules: {
      "@/lib/deferred-media": {
        observeVideoVisibility: (_, onChange) => onChange(true),
        prefersDataSaver: () => false,
        prefersReducedMotion: () => false,
      },
    },
    host: (type) => (type === "video" ? film : {}),
    globals: {
      HTMLMediaElement: { HAVE_FUTURE_DATA },
      document: { addEventListener() {}, removeEventListener() {} },
      window: { setTimeout: () => 0, clearTimeout() {} },
    },
  })
  const video = () => player.find((node) => node.type === "video").props
  const spinner = () => player.find((node) => /animate-spin/.test(node.props.className ?? ""))

  assert.ok(spinner(), "loading")
  video().onPlaying()
  player.settle()
  assert.equal(spinner(), undefined)

  video().onStalled()
  player.settle()
  assert.equal(spinner(), undefined, "the buffer covers it")

  film.readyState = HAVE_CURRENT_DATA
  video().onStalled()
  player.settle()
  assert.ok(spinner(), "nothing left to play")
})
