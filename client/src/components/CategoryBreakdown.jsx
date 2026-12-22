import { formatMoney } from '../format.js';
import { CATEGORY_COLORS } from '../options.js';

export default function CategoryBreakdown({ categories }) {
  const highest = categories[0]?.monthly;

  return (
    <section className="panel categories">
      <h2>Where it goes</h2>
      {categories.length === 0 && <p className="muted">No paid subscriptions yet.</p>}
      <ul>
        {categories.map(({ category, monthly }) => (
          <li key={category}>
            <span>{category}</span>
            <strong>{formatMoney(monthly)}</strong>
            <div
              className="bar"
              style={{
                width: `${(monthly / highest) * 100}%`,
                background: CATEGORY_COLORS[category],
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
