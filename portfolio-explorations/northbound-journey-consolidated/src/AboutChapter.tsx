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
            I was ten when my sister got a laptop for university,
            introducing me to computers and the internet. I spent hours
            reading about different countries, developing a fascination with
            Nordic landscapes that has stayed with me ever since.
          </p>
          <p>
            Although I grew up in Lisbon, some of my favourite childhood
            memories are of summers spent with my cousins in my
            grandparents' village in the Douro region of northern Portugal.
            Its lush hills and occasional winter snow helped shape my love
            for nature and colder climates.
          </p>
          <p>
            In many ways, my love for nature and technology grew alongside
            each other.
          </p>
        </div>
      </div>
    </section>
  )
}
