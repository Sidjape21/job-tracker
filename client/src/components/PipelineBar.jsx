import { STATUSES } from '../constants.js';

// The pipeline bar: one segment per stage, width proportional to how many
// applications are in it. Clicking a stage filters the list below.
export default function PipelineBar({ stats, activeStatus, onSelect }) {
  const { byStatus, total } = stats;

  return (
    <section className="pipeline" aria-label="Applications by stage">
      <div className="pipeline-bar" role="img" aria-label={`${total} applications in total`}>
        {total === 0 ? (
          <span className="seg empty" style={{ flex: 1 }} />
        ) : (
          STATUSES.filter((s) => byStatus[s.value] > 0).map((s) => (
            <span key={s.value} className={`seg st-${s.value}`} style={{ flex: byStatus[s.value] }} />
          ))
        )}
      </div>

      <ul className="pipeline-legend">
        {STATUSES.map((s) => (
          <li key={s.value}>
            <button
              className={`stage-btn ${activeStatus === s.value ? 'on' : ''}`}
              onClick={() => onSelect(activeStatus === s.value ? '' : s.value)}
              aria-pressed={activeStatus === s.value}
            >
              <span className={`dot st-${s.value}`} />
              <span className="stage-count">{byStatus[s.value]}</span>
              <span className="stage-name">{s.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
