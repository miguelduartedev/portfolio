import { ChapterScene } from './ArtworkAttribution'
export default function AboutChapter({ active }: { active: boolean }) {
  return (
    <ChapterScene titleId="about-title" active={active} art="lake">
      <div className="about-chapter">
        <div className="about-window">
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
                geography, technology and the world beyond Portugal, particularly
                the Nordic countries.
              </p>
              <p>
                Some of my favourite childhood memories are of summers spent with my
                cousins in my grandparents' village in the Douro region of northern
                Portugal. Those years nurtured my love for nature, the outdoors and
                colder climates.
              </p>
              <p>
                Alongside this grew a fascination with technology and digital
                creativity, interests that would eventually shape both my
                professional career and my decision to move north.
              </p>
            </div>
          </div>
        </div>
      </div>
    </ChapterScene>
  )
}
