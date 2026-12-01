export default function AboutChapter({ active }: { active: boolean }) {
  return (
    <section
      className="about-chapter"
      aria-labelledby="about-title"
      inert={!active}
    >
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
            I was ten when my sister got a laptop and an internet connection
            at home for her university studies. For me, it opened up an
            entirely new world. I remember spending hours reading about
            different countries, discovering the landscapes of Northern
            Europe and developing a fascination with the Nordics that has
            stayed with me ever since.
          </p>
          <p>
            Much of my childhood was spent between Lisbon and my
            grandparents' village in the Douro region. Summers with my
            cousins, surrounded by lush green hills, remain some of my
            favourite memories of Portugal and helped shape my love for
            nature and colder climates.
          </p>
          <p>
            Around that time, I also became interested in creating things
            digitally. By twelve or thirteen, I was winning pixel art and
            video competitions on the Habbo Hotel PT/BR server, by fifteen I
            was designing custom Tumblr themes and creating GIFs, and by
            seventeen I was experimenting with music production in FL
            Studio.
          </p>
          <p>
            Looking back, many of the things I enjoy today, from creating
            visually engaging digital experiences to exploring new places
            and spending time in nature, can be traced back to those early
            years.
          </p>
        </div>
      </div>
    </section>
  )
}
