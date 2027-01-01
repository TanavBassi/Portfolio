import ContactForm from "@/components/ContactForm";
import CustomSections from "@/components/CustomSections";
import Cursor from "@/components/Cursor";
import Interactions from "@/components/Interactions";
import Loader from "@/components/Loader";
import MagneticHero from "@/components/MagneticHero";
import Photo from "@/components/Photo";
import Portrait from "@/components/Portrait";
import ProjectArt from "@/components/ProjectArt";
import ScrollMotion from "@/components/ScrollMotion";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";
import { getSiteContent } from "@/lib/content/site";
import { ARTS, type Job } from "@/lib/content/types";

// Saving in the dashboard refreshes this page straight away; this is a backstop.
export const revalidate = 3600;

const ext = { target: "_blank", rel: "noreferrer" };
const to = (href: string) => (/^https?:/.test(href) ? { href, ...ext } : { href, download: href.endsWith(".pdf") });

const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
/** "January to April 2026", "May 2025 to June 2026" or "May 2026 to present" */
function dates({ startDate, endDate }: Job) {
  const from = startDate.getUTCFullYear();
  if (!endDate) return `${month(startDate)} ${from} to present`;
  const until = endDate.getUTCFullYear();
  return `${month(startDate)}${from === until ? "" : ` ${from}`} to ${month(endDate)} ${until}`;
}

export default async function Home() {
  const c = await getSiteContent();
  const { navbar, hero, about, contact, ai } = c;
  const firstName = hero.name.trim().split(/\s+/)[0].toUpperCase();
  const cards = c.projects.filter((p) => p.featured);
  const more = c.projects.filter((p) => !p.featured);
  const pictures = [about.image, ...c.projects.map((p) => p.imageUrl)].filter((x): x is string => !!x);
  return (
    <>
      <Loader name={hero.name} />
      <Cursor />
      <SmoothScroll />
      <ScrollMotion />
      <Interactions />
      <a className="skip" href="#work">Skip to projects</a>

      <MagneticHero>
        <nav className="nav" aria-label="Main">
          <a href="#top" className="brand">{navbar.logoText}</a>
          <div className="links">
            {navbar.items.filter((i) => i.visible).map((i) => <a key={i.label} {...to(i.href)}>{i.label}</a>)}
            {navbar.hireMeButton.visible && <a className="btn sun hire" {...to(navbar.hireMeButton.href)}>{navbar.hireMeButton.label}</a>}
          </div>
          <ThemeToggle />
        </nav>

        <svg className="ridge" viewBox="0 0 1440 420" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 250 130 170 215 215 370 70 470 160 560 110 700 230 830 120 930 180 1090 30 1210 150 1300 100 1440 210V420H0Z" fill="var(--ridge-1)" />
          <path d="M0 340 180 260 320 320 500 220 660 310 840 240 1000 320 1180 210 1440 330V420H0Z" fill="var(--ridge-2)" />
        </svg>

        <h1 className="name" style={{ "--letters": firstName.length } as React.CSSProperties}><span className="name-in" aria-hidden="true">{[...firstName].map((c, i) => <span className="name-l" key={i} style={{ "--l": i } as React.CSSProperties}>{c}</span>)}</span><span className="sr">{hero.name}, {hero.roles[0]}</span></h1>
        <Portrait image={hero.image} name={hero.name} />

        <div className="hero-copy">
          <p className="role">{hero.roles[0]}</p>
          <p className="intro">{hero.description}</p>
          <div className="actions">
            {hero.ctaButtons.filter((b) => b.visible).map((b) => (
              <a key={b.label} className={`btn ${b.style === "outline" ? "line" : "sun"}`} {...to(b.href)} data-cursor={b.href.endsWith(".pdf") ? "PDF" : undefined}>{b.label}</a>
            ))}
          </div>
        </div>
        {about.stats.length > 0 && (
          <dl className="facts glass">
            {about.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
          </dl>
        )}
      </MagneticHero>

      <main>
        <section id="work">
          <div className="scene" aria-hidden="true">
            <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
              <circle cx="1040" cy="330" r="190" fill="var(--accent)" />
              <path d="M0 560 170 400 290 480 520 250 700 440 830 360 1010 540 1190 380 1440 580V900H0Z" fill="var(--peak-1)" />
              <path d="M0 700 220 540 400 640 640 480 860 650 1080 530 1260 640 1440 540V900H0Z" fill="var(--peak-2)" />
              <path d="M0 820 260 690 520 790 780 670 1040 800 1250 700 1440 790V900H0Z" fill="var(--peak-3)" />
            </svg>
          </div>
          <div className="wrap">
          <h2>{c.projectsMeta.heading}</h2>
          {cards.length > 0 && <div className="stack" style={{ "--behind": Math.min(cards.length - 1, 4) } as React.CSSProperties}>
            <div className="stack-view">
            {cards.map((p, i) => {
              const art = ARTS.find((a) => a === p.art);
              return (
              <article key={p.title} className="card" style={{ "--i": Math.min(i, 4) } as React.CSSProperties}>
                <div className={`card-in glass shift ${p.tone} ${art || p.imageUrl ? "" : "solo"}`}>
                <div className="card-text">
                  <h3>{p.title}</h3>
                  <p className="kind">{p.kind}</p>
                  <p className="summary">{p.description}</p>
                  <ul>{p.points.map((d) => <li key={d}>{d}</li>)}</ul>
                  {p.tags.length > 0 && <p className="tags">Built with {p.tags.join(", ")}</p>}
                  {(p.liveUrl || p.repoUrl) && (
                    <div className="actions">
                      {p.liveUrl && <a className="btn ink" href={p.liveUrl} {...ext} data-cursor="Visit">Open live site<span className="sr"> for {p.title}</span></a>}
                      {p.repoUrl && <a className="btn line" href={p.repoUrl} {...ext} data-cursor="Code">View code<span className="sr"> for {p.title}</span></a>}
                    </div>
                  )}
                </div>
                {(art || p.imageUrl) && <div className="card-media" data-tilt="4">
                  {art ? <ProjectArt art={art} /> : <Photo src={p.imageUrl} alt={`Screenshot of ${p.title}`} width={1280} height={860} sizes="(max-width: 860px) 92vw, 55vw" />}
                </div>}
                </div>
              </article>
              );
            })}
            </div>
          </div>}

          {more.length > 0 && (
            <div className="side"><div className="side-view">
              {c.projectsMeta.subtitle && <h3 className="more">{c.projectsMeta.subtitle}</h3>}
              <ul className="grid">
                {more.map((p) => {
                  const url = p.liveUrl ?? p.repoUrl;
                  const inside = (
                    <>
                      {!p.imageUrl && <span className={`no-image ${p.tone}`} aria-hidden="true">{p.title}</span>}
                      <Photo src={p.imageUrl} alt="" width={1280} height={860} sizes="(max-width: 620px) 80vw, 36vw" />
                      <b>{p.title}</b>
                      <span>{p.description}</span>
                      {p.tags.length > 0 && <span>Built with {p.tags.join(", ")}</span>}
                    </>
                  );
                  return (
                    <li key={p.title}>
                      {url ? <a className="tile glass shift" data-tilt="8" href={url} {...ext} data-cursor="Open">{inside}</a> : <div className="tile glass shift" data-tilt="8">{inside}</div>}
                    </li>
                  );
                })}
              </ul>
              <div className="side-bar" aria-hidden="true"><i /></div>
            </div></div>
          )}
          </div>
        </section>

        <CustomSections sections={c.sections} place="work" pictures={pictures} />

        {c.resume.length > 0 && <section id="experience">
          <div className="wrap">
            <h2>{c.resumeFile.heading}</h2>
            {c.resume.map((e) => (
              <article key={`${e.role} ${e.company}`} className="job">
                <div>
                  <h3>{e.role}</h3>
                  <p>{e.company}</p>
                  <p className="dates">{dates(e)}</p>
                </div>
                <ul>{(e.description ?? "").split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>}

        <CustomSections sections={c.sections} place="experience" pictures={pictures} />

        {ai.points.length > 0 && <section id="ai" className="ai band">
          <div className="wrap">
            <h2>{ai.heading}</h2>
            <dl className="skills">
              {ai.points.map((p) => <div key={p.area}><dt>{p.area}</dt><dd>{p.text}</dd></div>)}
            </dl>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="ai" pictures={pictures} />

        {c.skillGroups.length > 0 && <section id="skills" className="wrap">
          <h2>{c.techstackMeta.heading}</h2>
          {c.techstackMeta.subtitle && <p className="sub">{c.techstackMeta.subtitle}</p>}
          <dl className="skills">
            {c.skillGroups.map((g) => (
              <div key={g.name}>
                <dt>{g.name}</dt>
                <dd>{g.skills.map((s, i) => <span key={s.name}>{i > 0 && ", "}<Photo className="logo" src={s.imageUrl} alt="" width={22} height={22} />{s.name}</span>)}</dd>
              </div>
            ))}
          </dl>
        </section>}

        <CustomSections sections={c.sections} place="skills" pictures={pictures} />

        {c.journey.length > 0 && <section id="education" className="wrap edu">
          <Photo src={about.image} alt="Tanav with a backpack above a river valley in the mountains" width={1100} height={1467} sizes="(max-width: 860px) 92vw, 40vw" />
          <div>
            {about.bio && <p className="summary">{about.bio}</p>}
            <h2>{c.journeyMeta.heading}</h2>
            {c.journeyMeta.subtitle && <p className="sub">{c.journeyMeta.subtitle}</p>}
            <ul>
              {c.journey.map((e) => (
                <li key={e.title}><h3>{e.title}</h3><p>{e.place}</p><p className="dates">{e.year}</p></li>
              ))}
            </ul>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="education" pictures={pictures} />

        {c.certificates.length > 0 && (
          <section id="certificates" className="wrap certs">
            <h2>{c.certificatesMeta.heading}</h2>
            {c.certificatesMeta.subtitle && <p className="sub">{c.certificatesMeta.subtitle}</p>}
            {c.certificates.map((x) => (
              <article key={`${x.title} ${x.issueDate}`} className="job">
                <div>
                  <h3>{x.title}</h3>
                  {x.issuer && <p>{x.issuer}</p>}
                  <p className="dates">{x.issueDate}</p>
                </div>
                <div>
                  {x.skills.length > 0 && <p>Covers {x.skills.join(", ")}</p>}
                  {x.credentialId && <p className="dates">Credential ID: {x.credentialId}</p>}
                  {x.verifyUrl && <p><a href={x.verifyUrl} {...ext} data-cursor="View">View certificate<span className="sr"> for {x.title}</span></a></p>}
                </div>
              </article>
            ))}
          </section>
        )}

        <CustomSections sections={c.sections} place="certificates" pictures={pictures} />
      </main>

      <footer id="contact">
        <div className="wrap contact">
          <div>
            <h2>{contact.heading}</h2>
            {contact.subtitle && <p className="sub">{contact.subtitle}</p>}
            <a className="mail" data-cursor="Write" href={`mailto:${contact.email}`}>{contact.email}</a>
            {(contact.phone || contact.location) && <p className="sub">{[contact.phone, contact.location].filter(Boolean).join(", ")}</p>}
            <div className="actions">
              {contact.socials.filter((s) => s.visible).map((s) => <a key={s.platform} className="btn line" {...to(s.url)}>{s.platform}</a>)}
              {c.resumeFile.url && <a className="btn line" href={c.resumeFile.url} download data-cursor="PDF">Download CV</a>}
            </div>
          </div>
          <ContactForm />
        </div>
      </footer>
    </>
  );
}
