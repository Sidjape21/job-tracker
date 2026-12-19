import { useState } from 'react';
import { STATUSES, toInputDate } from '../constants.js';

const blank = {
  company: '',
  role: '',
  location: '',
  jobUrl: '',
  status: 'applied',
  appliedDate: toInputDate(new Date().toISOString()),
  followUpDate: '',
  notes: '',
};

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const editing = Boolean(initial?._id);
  const [form, setForm] = useState(
    editing
      ? {
          ...blank,
          ...initial,
          appliedDate: toInputDate(initial.appliedDate),
          followUpDate: toInputDate(initial.followUpDate),
        }
      : blank
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { company, role, location, jobUrl, status, appliedDate, followUpDate, notes } = form;
      await onSave({ company, role, location, jobUrl, status, appliedDate, followUpDate, notes });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="form-title">
      <form className="panel" onSubmit={submit} noValidate>
        <h2 id="form-title">{editing ? 'Edit application' : 'Add application'}</h2>

        <div className="grid2">
          <label>
            Company
            <input value={form.company} onChange={set('company')} autoFocus required />
          </label>
          <label>
            Role
            <input value={form.role} onChange={set('role')} required />
          </label>
          <label>
            Location
            <input value={form.location} onChange={set('location')} placeholder="Pune, Remote…" />
          </label>
          <label>
            Status
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
          <label>
            Date applied
            <input type="date" value={form.appliedDate} onChange={set('appliedDate')} />
          </label>
          <label>
            Follow up on
            <input type="date" value={form.followUpDate} onChange={set('followUpDate')} />
          </label>
        </div>

        <label>
          Job link
          <input value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://…" />
        </label>
        <label>
          Notes
          <textarea rows="3" value={form.notes} onChange={set('notes')} />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="actions">
          <button type="button" className="btn" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </div>
  );
}
