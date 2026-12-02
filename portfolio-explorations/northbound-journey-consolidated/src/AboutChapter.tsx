import { ChapterScene } from './ArtworkAttribution'
export default function AboutChapter({ active }: { active: boolean }) {
  return (
    <ChapterScene titleId="about-title" active={active} art="lake">
      <div className="about-chapter">
        <div className="about-copy">
          <p className="eyebrow">
            <i />
            My background
          </p>
          <h2 id="about-title">
            The things that <em>shaped me.</em>
          </h2>
          <div
            className="about-body"
            role="region"
            aria-labelledby="about-title"
            tabIndex={0}
          >
            <p>
              Growing up in Lisbon, I developed an early fascination with
              geography, technology and the Nordic countries.
            </p>
            <p>
              Some of my favourite childhood memories are of summers spent with
              my cousins in my grandparents' village in the Douro region of
              northern Portugal, where my love for nature and colder climates began.
            </p>
            <p>
              In many ways, my love for nature and technology grew alongside
              each other.
            </p>
          </div>
        </div>
      </div>
    </ChapterScene>
  )
}
