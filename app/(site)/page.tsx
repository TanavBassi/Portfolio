import ContactForm from "@/components/ContactForm";
import Cursor from "@/components/Cursor";
import CustomSections from "@/components/CustomSections";
import Header from "@/components/Header";
import Interactions from "@/components/Interactions";
import Loader from "@/components/Loader";
import NameRipple from "@/components/NameRipple";
import PathText from "@/components/PathText";
import Photo from "@/components/Photo";
import Portrait from "@/components/Portrait";
import Progress from "@/components/Progress";
import ProjectArt from "@/components/ProjectArt";
import Pull from "@/components/Pull";
import ScrollMotion from "@/components/ScrollMotion";
import SmoothScroll from "@/components/SmoothScroll";
import TornEdge from "@/components/TornEdge";
import Stage from "@/components/stage/Stage";
import { getSiteContent } from "@/lib/content/site";
import { ARTS, type Job } from "@/lib/content/types";
import { isKey } from "@/lib/stack";

// Saving in the dashboard refreshes this page straight away; this is a backstop.
export const revalidate = 3600;

const ext = { target: "_blank", rel: "noreferrer" };
const to = (href: string) => (/^https?:/.test(href) ? { href, ...ext } : { href, download: href.endsWith(".pdf") });
const css = (vars: Record<`--${string}`, string | number>) => vars as React.CSSProperties;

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
  const words = hero.name.trim().toUpperCase().split(/\s+/);
  const letters = words.join("").length;
  const longest = Math.max(...words.map((w) => w.length));
  const cards = c.projects.filter((p) => p.featured);
  const more = c.projects.filter((p) => !p.featured);
  const pictures = [about.image, ...c.projects.map((p) => p.imageUrl)].filter((x): x is string => !!x);
  const socials = contact.socials.filter((s) => s.visible);
  const cv = c.resumeFile.url;
  let letter = 0;

  return (
    <>
      <Loader name={hero.name} />
      <Cursor />
      <SmoothScroll />
      <ScrollMotion />
      <Interactions />
      <a className="skip" href="#work">Skip to projects</a>
      <Header
        name={navbar.logoText}
        items={navbar.items.filter((i) => i.visible).map(({ label, href }) => ({ label, href }))}
        hire={navbar.hireMeButton.visible ? { label: navbar.hireMeButton.label, href: navbar.hireMeButton.href } : null}
      />
      <Stage />
      <Progress />

      <Pull as="header" id="top" className="hero" style={css({ "--letters": letters, "--longest": longest })}>
        <h1 className="name">
          <span className="name-in" aria-hidden="true">
            {words.map((w, i) => (
              <span className="name-row" key={i}>{[...w].map((ch) => <span className="name-l" key={letter} style={css({ "--l": letter++ })}>{ch}</span>)}</span>
            ))}
          </span>
          <NameRipple />
          <span className="sr">{hero.name}, {hero.roles[0]}</span>
        </h1>
        <p className="role">{hero.roles[0]}</p>
        <div className="anchor hero-anchor" data-stage="hero" aria-hidden="true"><i className="poster" /></div>

        <div className="hero-copy">
          <p className="intro">{hero.description}</p>
          <div className="actions">
            {hero.ctaButtons.filter((b) => b.visible).map((b) => (
              <a key={b.label} className={`btn ${b.style === "outline" ? "line" : "sun"}`} {...to(b.href)} data-cursor={b.href.endsWith(".pdf") ? "PDF" : undefined}>{b.label}</a>
            ))}
          </div>
        </div>
        <div className="hero-side">
          {socials.map((s) => <a key={s.platform} className="social" {...to(s.url)}>{s.platform}</a>)}
          {cv && <a className="social" href={cv} download data-cursor="PDF">Download CV</a>}
        </div>
        <a className="scroll-hint" href="#about"><span className="sr">Scroll to About</span><i aria-hidden="true" /></a>
      </Pull>

      <main>
        <Pull id="about" className="about">
          <div className="anchor about-anchor" data-stage="about" aria-hidden="true" />
          <div className="wrap about-in">
            <div className="frame"><Portrait image={hero.image} name={hero.name} /></div>
            <div className="about-text">
              <h2 className="sr">About</h2>
              <p className="statement">{about.statement}</p>
              {about.bio && <p className="bio">{about.bio}</p>}
              {about.stats.length > 0 && (
                <dl className="facts">{about.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
              )}
            </div>
            {about.focus.length > 0 && (
              <ul className="focus">{about.focus.map((f) => <li key={f.title} className="shift" data-tilt="6"><h3>{f.title}</h3><p>{f.text}</p></li>)}</ul>
            )}
          </div>
        </Pull>

        <section id="work">
          <div className="wrap work-head"><h2>{c.projectsMeta.heading}</h2></div>
          {cards.length > 0 && <div className="stack" style={css({ "--behind": Math.min(cards.length - 1, 4) })}>
            <div className="stack-view">
              {cards.map((p, i) => {
                const art = ARTS.find((a) => a === p.art);
                const media = art || p.imageUrl;
                return (
                  <article key={p.title} className="card" style={css({ "--i": Math.min(i, 4) })}>
                    <div className="reveal"><div className={`card-in shift ${p.tone} ${media ? "" : "solo"}`}>
                      <div className="card-text">
                        <span className="num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                        <p className="kind">{p.kind}</p>
                        <h3>{p.title}</h3>
                        <p className="summary">{p.description}</p>
                        <ul className="did">{p.points.map((d) => <li key={d}>{d}</li>)}</ul>
                        {p.tags.length > 0 && <ul className="tags" aria-label="Built with">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
                        {(p.liveUrl || p.repoUrl) && (
                          <div className="actions">
                            {p.liveUrl && <a className="btn ink" href={p.liveUrl} {...ext} data-cursor="Visit">Open live site<span className="sr"> for {p.title}</span></a>}
                            {p.repoUrl && <a className="btn line" href={p.repoUrl} {...ext} data-cursor="Code">View code<span className="sr"> for {p.title}</span></a>}
                          </div>
                        )}
                      </div>
                      {media && <div className="card-media" data-tilt="4">
                        {art ? <ProjectArt art={art} /> : <div className="shot"><Photo className="zoom" src={p.imageUrl} alt={`Screenshot of ${p.title}`} width={1280} height={860} sizes="(max-width: 860px) 92vw, 55vw" /></div>}
                      </div>}
                    </div></div>
                    {i > 0 && <TornEdge seed={i} />}
                  </article>
                );
              })}
            </div>
          </div>}

          {more.length > 0 && (
            <div className="side"><div className="side-view">
              {c.projectsMeta.subtitle && <h3 className="more side-head">{c.projectsMeta.subtitle}</h3>}
              <ul className="track tiles-track">
                {more.map((p) => (
                  <li key={p.title} className={p.tone}>
                    <article className="tile shift">
                      <div className="shot">
                        {p.imageUrl
                          ? <Photo className="zoom" src={p.imageUrl} alt={`Screenshot of ${p.title}`} width={1280} height={860} sizes="(max-width: 860px) 86vw, 56vw" />
                          : <span className="no-image" aria-hidden="true">{p.title}</span>}
                      </div>
                      <div className="tile-text">
                        <h4>{p.title}</h4>
                        <p className="summary">{p.description}</p>
                        {p.points.length > 0 && <ul className="did">{p.points.map((d) => <li key={d}>{d}</li>)}</ul>}
                        {p.tags.length > 0 && <><h5>Built with</h5><ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul></>}
                        {c.projectsMeta.note && <p className="note">{c.projectsMeta.note}</p>}
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
              <div className="side-bar" aria-hidden="true"><i /></div>
            </div></div>
          )}
        </section>

        <CustomSections sections={c.sections} place="work" pictures={pictures} />

        {c.skillGroups.length > 0 && <section id="skills">
          <div className="wrap">
            <h2>{c.techstackMeta.heading}</h2>
            {c.techstackMeta.subtitle && <p className="lead">{c.techstackMeta.subtitle}</p>}
            <div className="tech">
              {c.skillGroups.map((g) => (
                <div key={g.name} className="tech-row">
                  <h3>{g.name}</h3>
                  <ul>
                    {g.skills.map((s, i) => (
                      <li key={s.name} className={isKey(s.name) ? "key" : undefined} style={css({ "--d": i })}>
                        <span><Photo className="logo" src={s.imageUrl} alt="" width={22} height={22} />{s.name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="skills" pictures={pictures} />

        {c.resume.length > 0 && <section id="experience">
          <div className="wrap">
            <h2>{c.resumeFile.heading}</h2>
            <ol className="xp">
              {c.resume.map((e) => (
                <li key={`${e.role} ${e.company}`}>
                  <p className="xp-when">{dates(e)}</p>
                  <div className="xp-what">
                    <h3>{e.role}</h3>
                    <p className="company">{e.company}</p>
                    <ul className="did">{(e.description ?? "").split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="experience" pictures={pictures} />

        {ai.points.length > 0 && <section id="ai" className="ai">
          <PathText text={hero.pathText} />
          <div className="wrap ai-in">
            <h2>{ai.heading}</h2>
            <dl>{ai.points.map((p) => <div key={p.area}><dt>{p.area}</dt><dd>{p.text}</dd></div>)}</dl>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="ai" pictures={pictures} />

        {c.journey.length > 0 && <section id="education">
          <div className="wrap edu">
            <div className="wipe"><Photo src={about.image} alt="Tanav with a backpack above a river valley in the mountains" width={1100} height={1467} sizes="(max-width: 860px) 92vw, 40vw" /></div>
            <div>
              <h2>{c.journeyMeta.heading}</h2>
              {c.journeyMeta.subtitle && <p className="lead">{c.journeyMeta.subtitle}</p>}
              <ul>{c.journey.map((e) => <li key={e.title}><h3>{e.title}</h3><p>{e.place}</p><p className="dates">{e.year}</p></li>)}</ul>
            </div>
          </div>
        </section>}

        <CustomSections sections={c.sections} place="education" pictures={pictures} />

        {c.certificates.length > 0 && (
          <section id="certificates" className="certs">
            <div className="wrap">
              <h2>{c.certificatesMeta.heading}</h2>
              {c.certificatesMeta.subtitle && <p className="lead">{c.certificatesMeta.subtitle}</p>}
              <div className="rows">
                {c.certificates.map((x) => (
                  <article key={`${x.title} ${x.issueDate}`}>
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
              </div>
            </div>
          </section>
        )}

        <CustomSections sections={c.sections} place="certificates" pictures={pictures} />
      </main>

      <footer id="contact">
        <div className="beams" aria-hidden="true"><i /><i /><i /></div>
        <div className="anchor contact-anchor" data-stage="contact" aria-hidden="true"><i className="poster" /></div>
        <div className="wrap">
          <div className="contact">
            <div>
              <h2>{contact.heading}</h2>
              {contact.subtitle && <p className="lead">{contact.subtitle}</p>}
              <a className="mail" data-cursor="Write" href={`mailto:${contact.email}`}>{contact.email}</a>
              {(contact.phone || contact.location) && <p className="lead">{[contact.phone, contact.location].filter(Boolean).join(", ")}</p>}
              <div className="actions">
                {socials.map((s) => <a key={s.platform} className="btn line" {...to(s.url)}>{s.platform}</a>)}
                {cv && <a className="btn line" href={cv} download data-cursor="PDF">Download CV</a>}
              </div>
            </div>
            <ContactForm />
          </div>
          <p className="end"><a href="/privacy">Privacy</a></p>
        </div>
      </footer>
    </>
  );
}
