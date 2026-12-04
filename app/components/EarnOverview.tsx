import type { EarningsBoard, ProjectEarnings } from "@/lib/earnings";

/**
 * Home page: what earns, without the figures. Projects and hackathon prizes by
 * name; the amounts live on /trustmrr.
 */
export default function EarnOverview({
  board,
  icons,
  dialogs = {},
}: {
  board: EarningsBoard;
  icons: Record<string, string | null>;
  /** Rows open the page's popup for the project when it has one (workDialogs.js). */
  dialogs?: Record<string, string>;
}) {
  const projects = board.projects.filter((p) => p.group !== "hackathon");
  const prizes = board.projects.filter((p) => p.group === "hackathon");

  const tag = (p: ProjectEarnings) =>
    p.group === "hackathon"
      ? (p.result ?? "prize")
      : p.kind === "recurring"
        ? "recurring"
        : (p.badge ?? "one-time");

  const Row = ({ p }: { p: ProjectEarnings }) => {
    const icon = icons[p.key];
    const external = /^https?:/.test(p.url);
    const body = (
      <>
        <span className="eo-mark" aria-hidden="true">
          {icon ? (
            <img src={icon} alt="" width={28} height={28} loading="lazy" />
          ) : (
            <i />
          )}
        </span>
        <span className="eo-text">
          <b>{p.name}</b>
          <span>
            {p.group === "hackathon" && p.result
              ? p.line.replace(`${p.result} · `, "")
              : p.line}
          </span>
        </span>
        <span
          className={`eo-tag${p.kind === "recurring" && p.group !== "hackathon" ? " is-live" : ""}`}
        >
          {tag(p)}
        </span>
      </>
    );
    return (
      <li>
        {dialogs[p.key] ? (
          <button
            type="button"
            className="eo-row"
            aria-haspopup="dialog"
            data-work-open={dialogs[p.key]}
          >
            {body}
          </button>
        ) : (
          <a
            className="eo-row"
            href={p.url}
            {...(external ? { target: "_blank", rel: "noopener" } : {})}
          >
            {body}
          </a>
        )}
      </li>
    );
  };

  return (
    <div className="earn earn-home">
      <div className="earn-panel eo">
        <p className="earn-kicker">
          TrustMRR
          <span className="earn-live">
            <i />
            live
          </span>
        </p>
        <div className="eo-cols">
          <div>
            <h3 className="eo-head">
              projects <span>{projects.length}</span>
            </h3>
            <ul className="eo-list">
              {projects.map((p) => (
                <Row key={p.key} p={p} />
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eo-head">
              hackathon prizes <span>{prizes.length}</span>
            </h3>
            <ul className="eo-list">
              {prizes.map((p) => (
                <Row key={p.key} p={p} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
