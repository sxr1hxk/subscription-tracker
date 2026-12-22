import { useCallback, useEffect, useState } from 'react';
import {
  createSubscription,
  deleteSubscription,
  getSubscriptions,
  saveBudget,
  updateSubscription,
} from './api.js';
import Sidebar from './components/Sidebar.jsx';
import SubscriptionForm from './components/SubscriptionForm.jsx';
import Home from './views/Home.jsx';
import Plans from './views/Plans.jsx';

const VIEWS = { home: 'Home', plans: 'Plans' };

export default function App() {
  const [view, setView] = useState('home');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await getSubscriptions());
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  async function handleSave(values) {
    if (editing._id) await updateSubscription(editing._id, values);
    else await createSubscription(values);
    setNotice(`${values.name.trim()} ${editing._id ? 'updated' : 'added'}`);
    setEditing(null);
    await load();
  }

  async function handleSaveBudget(budget) {
    await saveBudget(budget);
    setNotice('Budget saved');
    await load();
  }

  async function handleChange(id, values) {
    try {
      await updateSubscription(id, values);
      await load();
    } catch (changeError) {
      setError(changeError.message);
    }
  }

  async function handleDelete({ _id, name }) {
    if (!window.confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await deleteSubscription(_id);
      setNotice(`${name} deleted`);
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <div className="app">
      <Sidebar
        views={VIEWS}
        current={view}
        onNavigate={setView}
        canAdd={Boolean(data)}
        onAdd={() => setEditing({})}
      />

      <main>
        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button onClick={load}>Try again</button>
          </div>
        )}

        {!data && !error && <p className="muted">Loading your subscriptions…</p>}

        {data && view === 'home' && (
          <Home data={data} onEdit={setEditing} onSaveBudget={handleSaveBudget} />
        )}
        {data && view === 'plans' && (
          <Plans
            data={data}
            onEdit={setEditing}
            onChange={handleChange}
            onDelete={handleDelete}
          />
        )}
      </main>

      <p className={notice ? 'notice visible' : 'notice'} role="status">
        {notice}
      </p>

      {editing && (
        <SubscriptionForm
          subscription={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
