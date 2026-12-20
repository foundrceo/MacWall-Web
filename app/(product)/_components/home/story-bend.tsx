import { Film } from "@/components/product/film.client"
import { productFilms } from "@/lib/marketing-assets-urls"
import { CardGallery } from "@/components/product/card-gallery.client"
import { Container, Section } from "@/components/product/layout"
import { SubTitle } from "@/components/product/section-title"
import { Em, StoryHeader } from "@/components/product/story-header"

const frames = [
  ["Lid open.", "The screen is clear, edge to edge."],
  ["Starting to close.", "Frost creeps down from the top edge."],
  ["Nearly shut.", "The shade deepens and the whole screen dims."],
  ["Opening again.", "Lift the lid and the frost clears."],
]

export function StoryBend() {
  return (
    <Section tone="light" aria-labelledby="bend-title">
      <Container width="page">
        <StoryHeader
          eyebrow="Bend"
          title={
            <span id="bend-title">
              <span className="block">Close the lid.</span>
              <span className="block">Watch it frost.</span>
            </span>
          }
        />
      </Container>

      <Container width="page" className="mt-12 md:mt-16">
        <BendStage />
      </Container>

      <Container width="copy" className="mt-12 md:mt-16">
        <p className="font-system text-[17px] leading-[1.47] font-semibold tracking-[-0.022em] text-pretty text-ink-faint md:text-center md:text-intro">
          <Em>As you close the lid, the top of the screen frosts and dims,</Em>{" "}
          and it clears again as you lift it. Everything underneath keeps
          working, and clicks go straight through. Bend works on{" "}
          <Em>Apple silicon MacBooks with a lid sensor.</Em>
        </p>
      </Container>

      <Container width="wide" className="mt-20 md:mt-28">
        <SubTitle title="Frost that follows the lid." />
      </Container>

      <div className="mt-8 md:mt-10">
        <CardGallery label="Bend, frame by frame">
          {frames.map(([title, body], index) => (
            <figure key={title} className="w-[min(78vw,340px)] lg:w-[372px]">
              {/* eslint-disable-next-line @next/next/no-img-element -- stills from the demo */}
              <img
                src={`/media/home/bend-camera-${index}.avif`}
                alt=""
                width={768}
                height={432}
                loading="lazy"
                className="w-full rounded-media squircle"
              />
              <figcaption className="mt-5 pr-4 font-system text-lede font-semibold text-pretty text-ink-faint">
                <span className="text-ink-strong">{title}</span>{" "}
                {body}
              </figcaption>
            </figure>
          ))}
        </CardGallery>
      </div>
    </Section>
  )
}

/** The camera sees the real lid effect, which screen recording cannot capture. */
export function BendStage({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <Film
      {...productFilms.bend}
      priority={tone === "dark"}
      tone={tone}
      ratio="16 / 9"
      className="mx-auto max-w-[50rem]"
    />
  )
}
