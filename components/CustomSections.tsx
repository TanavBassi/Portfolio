import { getImageProps } from "next/image";
import ImageTrail from "@/components/ImageTrail";
import Photo from "@/components/Photo";
import { slug, type CustomSection, type SectionItem } from "@/lib/content/types";

const ext = { target: "_blank", rel: "noreferrer" };

function Title({ item }: { item: SectionItem }) {
  if (!item.title) return null;
  return <h3>{item.link ? <a href={item.link} {...(item.link.startsWith("http") ? ext : {})}>{item.title}</a> : item.title}</h3>;
}

function Picture({ item }: { item: SectionItem }) {
  return <Photo src={item.image} alt="" width={960} height={640} sizes="(max-width: 860px) 92vw, 40vw" />;
}

function Items({ layout, items }: Pick<CustomSection, "layout" | "items">) {
  switch (layout) {
    case "timeline":
      return (
        <ol className="timeline">
          {items.map((x, i) => (
            <li key={i}>
              <p className="when">{x.label}</p>
              <div><Title item={x} />{x.text && <p>{x.text}</p>}<Picture item={x} /></div>
            </li>
          ))}
        </ol>
      );
    case "steps":
      return (
        <ol className="steps" style={{ "--n": Math.min(items.length, 5) } as React.CSSProperties}>
          {items.map((x, i) => (
            <li key={i} style={{ "--up": i % 5 } as React.CSSProperties}>
              <Title item={x} />{x.label && <p className="label">{x.label}</p>}{x.text && <p>{x.text}</p>}<Picture item={x} />
            </li>
          ))}
        </ol>
      );
    case "list":
      return (
        <div className="rows">
          {items.map((x, i) => (
            <div key={i}><div><Title item={x} />{x.label && <p className="label">{x.label}</p>}</div><div>{x.text && <p>{x.text}</p>}<Picture item={x} /></div></div>
          ))}
        </div>
      );
    default:
      return (
        <ul className="tiles">
          {items.map((x, i) => (
            <li key={i} data-tilt="7" className="shift"><Picture item={x} /><Title item={x} />{x.label && <p className="label">{x.label}</p>}{x.text && <p>{x.text}</p>}</li>
          ))}
        </ul>
      );
  }
}

/** Small, optimised copies of the pictures that trail the cursor: the section's own first, then `others`. */
function trailImages(section: CustomSection, others: string[]) {
  const own = section.items.map((x) => x.image).filter(Boolean);
  return [...new Set([...own, ...others])].slice(0, 9).map((src) =>
    src.startsWith("/") || src.startsWith("https://res.cloudinary.com/")
      ? getImageProps({ src, alt: "", width: 240, height: 180 }).props.src
      : src,
  );
}

/** The dashboard's own sections that belong after the built-in section `place`. */
export default function CustomSections({ sections, place, pictures = [] }: { sections: CustomSection[]; place: CustomSection["place"]; pictures?: string[] }) {
  return sections.filter((s) => s.place === place).map((s) => (
    <section key={s.title} id={slug(s.title)} className={s.band ? "extra band" : "extra"}>
      {s.layout === "timeline" && <ImageTrail images={trailImages(s, pictures)} />}
      <div className="wrap">
        <h2>{s.title}</h2>
        {s.intro && <p className="lead">{s.intro}</p>}
        {s.items.length > 0 && <Items layout={s.layout} items={s.items} />}
      </div>
    </section>
  ));
}
