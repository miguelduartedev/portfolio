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
          About me
          <i />
        </p>
        <h2 id="about-title">
          A little <em>about me.</em>
        </h2>
        <div className="about-body">
          <p>
            I’m Portuguese and grew up in Lisbon. I earned a BSc in Information
            Technology at the University of Lisbon, with a minor in Biology and
            Bioinformatics. I moved to Finland on 23 April 2023 and now live in
            Helsinki.
          </p>
          <p>
            Some of my favourite childhood memories are of playing with my
            cousins in the Douro countryside in northern Portugal.
          </p>
          <p>
            I’m learning Finnish and Swedish. I’m interested in geography,
            nature and the Nordic countries, and I explore those interests
            through design and software.
          </p>
        </div>
      </div>
    </section>
  )
}
