import { useState } from 'react';
import { CATEGORIES } from '../options.js';
import SubscriptionRow from './SubscriptionRow.jsx';

export default function SubscriptionList({ subscriptions, onEdit, onChange, onDelete }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('renewal');

  const sortable = [...subscriptions].sort((a, b) => {
    if (a.isCancelled === b.isCancelled) {
      if (sort === 'renewal') return a.daysLeft - b.daysLeft;
      if (sort === 'price') return b.yearlyCost - a.yearlyCost;
      if (sort === 'name') return a.name.localeCompare(b.name);
      return 0;
    }
    return a.isCancelled ? 1 : -1;
  });

  const visible = sortable.filter(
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
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <option value="renewal">Renewal date</option>
          <option value="price">Price (high to low)</option>
          <option value="name">Name</option>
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
