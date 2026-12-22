import { useState } from 'react';
import { CATEGORIES } from '../options.js';
import SubscriptionRow from './SubscriptionRow.jsx';

export default function SubscriptionList({ subscriptions, onEdit, onChange, onDelete }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const visible = subscriptions.filter(
    (item) =>
      item.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!category || item.category === category),
  );

  return (
    <section className="panel plans">
      <div className="toolbar">
        <h2>Subscriptions</h2>
        <input
          type="search"
          placeholder="Search by name"
          aria-label="Search by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>

      {visible.length === 0 && (
        <p className="muted">
          {subscriptions.length === 0
            ? 'Nothing here yet. Add your first subscription.'
            : 'No subscriptions match your search.'}
        </p>
      )}

      <ul className="rows">
        {visible.map((subscription) => (
          <SubscriptionRow
            key={subscription._id}
            subscription={subscription}
            onEdit={onEdit}
            onChange={onChange}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  );
}
