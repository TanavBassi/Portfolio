import type { Art } from "@/lib/content/types";

const alts = {
  guardian: "Illustration of a school pickup moving from requested to picked up",
  everbond: "Illustration of two matched profiles starting a conversation",
  attendance: "Illustration of a week of attendance with one day on leave",
};

export default function ProjectArt({ art }: { art: Art }) {
  return (
    <figure className="art">
      <div role="img" aria-label={alts[art]} className={`art-body art-${art}`}>
        {art === "guardian" && (
          <ol className="route">
            <li className="done"><b>Pickup requested</b><span>by parent</span></li>
            <li className="done"><b>Approved</b><span>by school</span></li>
            <li className="now"><b>At the gate</b><span>checking identity</span></li>
            <li><b>Picked up</b><span>parent notified</span></li>
          </ol>
        )}
        {art === "everbond" && (
          <>
            <div className="pair"><i /><i /></div>
            <p className="msg">Mountains or sea?</p>
            <p className="msg me">Mountains, every time.</p>
          </>
        )}
        {art === "attendance" && (
          <div className="week">
            {[["Mon", 88], ["Tue", 100], ["Wed", 76], ["Thu", 0], ["Fri", 94]].map(([d, h]) => (
              <div key={d}>
                <div className="bar-day">
                  {h ? <i style={{ height: `${h}%` }} /> : <em>Leave</em>}
                </div>
                <span>{d}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <figcaption>Illustration, not a screenshot</figcaption>
    </figure>
  );
}
