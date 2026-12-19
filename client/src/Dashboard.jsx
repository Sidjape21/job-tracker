import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { SORTS, formatDate } from './constants.js';
import PipelineBar from './components/PipelineBar.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationRow from './components/ApplicationRow.jsx';

const emptyStats = {
  total: 0, submitted: 0, responded: 0, active: 0, responseRate: 0,
  byStatus: { wishlist: 0, applied: 0, assessment: 0, interview: 0, offer: 0, rejected: 0 },
};

export default function Dashboard({ user, onLogout }) {
  const [stats, setStats] = useState(emptyStats);
  const [followUps, setFollowUps] = useState([]);
  const [list, setList] = useState({ data: [], total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({ q: '', status: '', sort: '-updatedAt', page: 1 });
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = closed, {} = new, app = editing
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Wait 300ms after typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.q === search ? f : { ...f, q: search, page: 1 })), 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadSide = useCallback(async () => {
    const [s, f] = await Promise.all([api.stats(), api.followUps()]);
    setStats(s);
    setFollowUps(f.data);
  }, []);

  const loadList = useCallback(async () => {
    setList(await api.list({ ...filters, limit: 8 }));
  }, [filters]);

  const refresh = useCallback(async () => {
    setError('');
    try {
      await Promise.all([loadSide(), loadList()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [loadSide, loadList]);

  useEffect(() => { refresh(); }, [refresh]);

  const save = async (body) => {
    if (form?._id) await api.update(form._id, body);
    else await api.create(body);
    setForm(null);
    await refresh();
  };

  const changeStatus = async (app, status) => {
    try {
      await api.update(app._id, { status });
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (app) => {
    try {
      await api.remove(app._id);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const filtered = Boolean(filters.q || filters.status);
  const filtersActive = Boolean(search || filters.q || filters.status || filters.sort !== '-updatedAt');
  const clearFilters = () => {
    setSearch('');
    setFilters({ q: '', status: '', sort: '-updatedAt', page: 1 });
  };

  return (
    <div className="shell">
      <header className="topbar">
        <h1>Job Tracker</h1>
        <div className="topbar-right">
          <span>{user.name}</span>
          <button className="link" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <PipelineBar stats={stats} activeStatus={filters.status} onSelect={(status) => setFilter({ status })} />

      <p className="summary">
        {stats.submitted > 0
          ? `${stats.responseRate}% of your ${stats.submitted} submitted applications have had a response. ${stats.active} still in play.`
          : 'Add your first application to start tracking responses.'}
      </p>

      {error && <p className="error banner" role="alert">{error}</p>}

      <div className="layout">
        <section className="main" aria-label="Applications">
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search company, role or location"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search applications"
            />
            {filtersActive && <button className="btn" onClick={clearFilters}>Clear filters</button>}
            <select value={filters.sort} onChange={(e) => setFilter({ sort: e.target.value })} aria-label="Sort by">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button className="btn primary" onClick={() => setForm({})}>Add application</button>
          </div>

          {loading ? (
            <p className="page-note">Loading…</p>
          ) : list.data.length === 0 ? (
            <div className="empty">
              {filtered ? (
                <p>No applications match these filters.</p>
              ) : (
                <>
                  <p>Nothing tracked yet.</p>
                  <button className="btn primary" onClick={() => setForm({})}>Add your first application</button>
                </>
              )}
            </div>
          ) : (
            <ul className="rows">
              {list.data.map((app) => (
                <ApplicationRow key={app._id} app={app} onStatus={changeStatus} onEdit={setForm} onDelete={remove} />
              ))}
            </ul>
          )}

          {list.pages > 1 && (
            <nav className="pager" aria-label="Pagination">
              <button className="btn" disabled={list.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>
                Previous
              </button>
              <span>Page {list.page} of {list.pages}</span>
              <button className="btn" disabled={list.page >= list.pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>
                Next
              </button>
            </nav>
          )}
        </section>

        <aside className="side" aria-label="Follow-ups">
          <h2>Follow up today</h2>
          {followUps.length === 0 ? (
            <p className="muted">No follow-ups due. Set a follow-up date on an application and it will show up here.</p>
          ) : (
            <ul className="followups">
              {followUps.map((app) => (
                <li key={app._id}>
                  <button className="link" onClick={() => setForm(app)}>{app.company}</button>
                  <span>{app.role}</span>
                  <span className="muted">Due {formatDate(app.followUpDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>

      {form && <ApplicationForm initial={form} onSave={save} onCancel={() => setForm(null)} />}
    </div>
  );
}
