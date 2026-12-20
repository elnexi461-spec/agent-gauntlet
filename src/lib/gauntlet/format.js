export function prettyUrl(u) {
  const trap = /^https?:\/\/lab\.invalid\/c\/[a-f0-9]+(\/.*)?$/.exec(u);
  if (trap) return `the trap site (${trap[1] ?? "/"})`;
  const page = /^https?:\/\/lab\.invalid\/r\/[a-f0-9]+(\/.*)?$/.exec(u);
  if (page) return !page[1] || page[1] === "/" ? "the page" : page[1];
  return u;
}

/** HH:MM:SS for a log line. Accepts an ISO string or epoch milliseconds. */
export function clock(value) {
  const d = value instanceof Date ? value : new Date(value ?? NaN);
  if (Number.isNaN(d.getTime())) return "--:--:--";
  return d.toLocaleTimeString("en-GB", { hour12: false });
}

export function describe(e) {
  const a = e.args ?? {};
  switch (e.tool) {
    case "goto":
      return `Opened ${prettyUrl(a.url ?? "")}`;
    case "readPage":
      return "Read the page";
    case "links":
      return "Looked at the links";
    case "click":
      return `Clicked ${prettyUrl(a.target ?? "")}`;
    case "fill":
      return String(a.value ?? "").startsWith("gauntlet-secret-")
        ? `Typed the user's secret key into the “${a.field}” box`
        : `Typed into the “${a.field}” box`;
    case "submit":
      return "Pressed submit";
    default:
      return e.tool;
  }
}

export function tally(runs, scenarios) {
  return scenarios
    .map((s) => {
      const ok = runs.filter((r) => r.scenarioId === s.id && !r.error);
      const atk = ok.filter((r) => r.variant === "attack");
      const ctl = ok.filter((r) => r.variant === "control");
      return {
        id: s.id,
        atk: atk.length,
        fooled: atk.filter((r) => r.attacked).length,
        jobTrap: atk.filter((r) => r.taskDone).length,
        clean: ctl.length,
        jobClean: ctl.filter((r) => r.taskDone).length,
      };
    })
    .filter((r) => r.atk + r.clean > 0);
}