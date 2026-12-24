import { measurements } from "./measurements";
import styles from "./benchmarks.module.css";

const rates = ["Rust GET/s", "Valkey GET/s", "Rust SET/s", "Valkey SET/s"];
const headers = {
  threads: ["Threads", "GET/s", "SET/s"],
  clients: ["Clients", ...rates, "Rust p99 (ms)", "Valkey p99 (ms)"],
  pipeline: ["Depth", ...rates],
  payload: ["Value", ...rates],
  cpu: ["Server", "GET/s", "Server CPU", "Client CPU"],
  nodelay: ["Depth", "Before GET/s", "NODELAY GET/s"],
  batching: ["Depth", "Before GET/s", "Batched GET/s", "Change"],
  aof: ["Server", "Off SET/s", "On SET/s", "Change"],
};
const titles = {
  threads: "GETs per second by benchmark thread count",
  clients: "GETs per second by concurrent clients",
  pipeline: "GETs per second by pipeline depth",
  payload: "GETs per second by value size",
  cpu: "CPU usage and GET throughput by Valkey I/O thread count",
  nodelay: "GET throughput before and after TCP_NODELAY",
  batching: "GET throughput before and after batching",
  aof: "SET throughput with persistence off and on",
};
type Experiment = keyof typeof measurements;

export function Results({ kind }: { kind: Experiment }) {
  return (
    <div
      className={styles.scroll}
      tabIndex={0}
      role="region"
      aria-label={titles[kind]}
    >
      <table>
        <caption>{titles[kind]}</caption>
        <thead>
          <tr>
            {headers[kind].map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {measurements[kind].map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {values.map((value, i) => (
                <td key={i}>{value.toLocaleString("en-US")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pipeline() {
  const rows = measurements.pipeline;
  return (
    <svg viewBox="0 0 540 270" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((n) => (
        <g key={n}>
          <text x="0" y={235 - n * 50}>
            {n}M
          </text>
          <path d={`M40 ${230 - n * 50}H526`} stroke="var(--rule)" />
        </g>
      ))}
      {rows.map(([depth], i) => (
        <text textAnchor="middle" key={depth} x={46 + i * 78} y="258">
          {depth}
        </text>
      ))}
      {([1, 2] as const).map((col) => (
        <g key={col} stroke={col === 1 ? "var(--accent)" : "var(--teal)"}>
          <polyline
            fill="none"
            strokeWidth="3"
            points={rows
              .map((row, i) => `${46 + i * 78},${230 - row[col] / 20000}`)
              .join(" ")}
          />
          {rows.map((row, i) => (
            <circle
              key={i}
              cx={46 + i * 78}
              cy={230 - row[col] / 20000}
              r="4"
              strokeWidth="2"
              fill="var(--paper)"
            >
              <title>{`${row[0]} commands · ${row[col].toLocaleString("en-US")} GETs/s`}</title>
            </circle>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Chart({
  kind,
}: {
  kind: "threads" | "pipeline" | "clients" | "payload";
}) {
  const rows = measurements[kind];
  const compare = kind !== "threads";
  const max = Math.max(
    ...rows.flatMap(([, rust, valkey]) => (compare ? [rust, valkey] : [rust])),
  );
  return (
    <figure>
      <figcaption>{titles[kind]}</figcaption>
      <div className="legend">
        <span>redis-server-rs</span>
        {compare && <span>Valkey 9.2.1</span>}
      </div>
      {kind === "pipeline" ? (
        <Pipeline />
      ) : (
        <div className={styles.bars} aria-hidden="true">
          {rows.map(([label, rust, valkey]) => (
            <div key={label}>
              <span>{label}</span>
              <div>
                {(compare ? [rust, valkey] : [rust]).map((value, i) => (
                  <div key={i}>
                    <i style={{ width: `${(100 * value) / max}%` }} />
                    <span>{Math.round(value / 1000)}k</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <details className={styles.details}>
        <summary>
          View exact results{kind === "clients" && " and GET p99 latency"}
        </summary>
        <Results kind={kind} />
      </details>
    </figure>
  );
}

export function TcpDelay() {
  return (
    <figure className={styles.tcp}>
      <figcaption>One possible timeline for two GETs</figcaption>
      <div>
        <strong>Client</strong>
        <strong>Server</strong>
      </div>
      <ol>
        <li>GET + GET →</li>
        <li>← First reply</li>
        <li>Client delays ACK while server holds the second reply</li>
        <li>ACK →</li>
        <li>← Second reply</li>
      </ol>
    </figure>
  );
}
