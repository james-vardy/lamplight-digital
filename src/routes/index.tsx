import { createFileRoute } from "@tanstack/react-router";
import { EnquiryForm } from "../components/EnquiryForm";
import { SiteCheckForm } from "../components/SiteCheckForm";
import { type Project, projects } from "../lib/projects";
import { services } from "../lib/services";

export const Route = createFileRoute("/")({
  // ?site= fills in the enquiry form for people arriving from the site check.
  validateSearch: (search): { site?: string } =>
    search.site ? { site: String(search.site).slice(0, 300) } : {},
  head: () => ({
    meta: [
      { title: "Lamplight Digital | Web Design & Development, Leeds" },
      {
        name: "description",
        content:
          "Lamplight Digital is a little web studio in Leeds. We design, build and look after websites for bands, labels, venues and local businesses.",
      },
      { property: "og:title", content: "Lamplight Digital | Leeds" },
      {
        property: "og:description",
        content:
          "A little web studio in Leeds. Websites, online shops, hosting and IT support.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { site } = Route.useSearch();

  return (
    <>
      <header className="hero" id="top">
        <div className="hero-lamp">
          <img
            src="/lamp-pixel-art.svg"
            alt="Lamplight Digital logo"
            className="lamp-light"
          />
          <img
            src="/lamp-pixel-art-dark.svg"
            alt="Lamplight Digital logo"
            className="lamp-dark"
          />
        </div>
        <h1>A web studio in&nbsp;Leeds.</h1>
        <p className="hero-sub">
          We're James and Vanns. We design, build and look after websites and
          apps for bands, labels, venues and other local businesses.
        </p>
        <p className="hero-actions">
          <a className="btn" href="#work">
            See our work
          </a>
          <span className="hero-or">
            or just <a href="#contact">say hello</a>
          </span>
        </p>
      </header>

      <main className="main-content">
        <section id="work">
          <h2>Recent work</h2>
          <p className="section-intro">Some things we've made lately.</p>
          <div className="projects-grid">
            {projects.map((project) => (
              <ProjectCard key={project.url} project={project} />
            ))}
          </div>
        </section>

        <section id="services">
          <h2>What we do</h2>
          <dl className="services">
            {services.map((service) => (
              <div className="service" key={service.name}>
                <dt>{service.name}</dt>
                <dd>{service.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="check" className="panel check-panel">
          <div>
            <h2>How's your website doing?</h2>
            <p>
              Pop your address in and we'll check nine things that matter to
              visitors and search engines. It's free and takes a few seconds.
            </p>
          </div>
          <SiteCheckForm />
        </section>

        <section id="about">
          <h2>About us</h2>
          <p>
            Lamplight Digital is <strong>James Vardy</strong>, web developer and
            IT specialist, and <strong>Vanns Tacey</strong>, UX designer. We
            work with small businesses in Leeds and beyond, and we can support
            after launch.
          </p>
        </section>

        <section id="contact" className="contact-section">
          <div>
            <h2>Say hello</h2>
            <p>Tell us what you're up to.</p>
            <a
              className="contact-email"
              href="mailto:contact@lamplightdigital.co.uk"
            >
              contact@<wbr />lamplightdigital.co.uk
            </a>
          </div>
          <EnquiryForm website={site} />
        </section>
      </main>
    </>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project-card">
      <a
        className="project-preview"
        href={project.url}
        target="_blank"
        rel="noopener"
      >
        <img src={project.preview} alt={project.previewAlt} loading="lazy" />
        <span className="preview-overlay">Visit site &rarr;</span>
      </a>
      <div className="project-info">
        <h3>{project.name}</h3>
        <p className="project-meta">{project.meta}</p>
        <p>{project.description}</p>
        <a
          className="external-link"
          href={project.url}
          target="_blank"
          rel="noopener"
        >
          {new URL(project.url).hostname}
        </a>
      </div>
    </article>
  );
}
