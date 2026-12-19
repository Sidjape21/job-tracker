import { useState } from 'react';
import { STATUSES, formatDate } from '../constants.js';

const isOverdue = (iso) => iso && new Date(iso) < new Date(new Date().setHours(0, 0, 0, 0));

export default function ApplicationRow({ app, onStatus, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li className="row">
      <div className="row-main">
        <h3>{app.company}</h3>
        <p>
          {app.role}
          {app.location ? `, ${app.location}` : ''}
        </p>
        {app.notes && <p className="notes">{app.notes}</p>}
      </div>

      <div className="row-meta">
        <span>Applied {formatDate(app.appliedDate)}</span>
        {app.followUpDate && (
          <span className={isOverdue(app.followUpDate) ? 'due' : ''}>
            Follow up {formatDate(app.followUpDate)}
          </span>
        )}
        {app.jobUrl && (
          <a href={app.jobUrl} target="_blank" rel="noreferrer">Job post</a>
        )}
      </div>

      <div className="row-actions">
        <select
          className={`status-select st-${app.status}`}
          value={app.status}
          onChange={(e) => onStatus(app, e.target.value)}
          aria-label={`Status for ${app.company}`}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        {confirming ? (
          <span className="confirm">
            Delete?
            <button className="link danger" onClick={() => onDelete(app)}>Yes</button>
            <button className="link" onClick={() => setConfirming(false)}>No</button>
          </span>
        ) : (
          <>
            <button className="link" onClick={() => onEdit(app)}>Edit</button>
            <button className="link danger" onClick={() => setConfirming(true)}>Delete</button>
          </>
        )}
      </div>
    </li>
  );
}
