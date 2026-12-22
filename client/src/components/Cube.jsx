import { formatMoney } from '../format.js';
import { CATEGORY_COLORS } from '../options.js';

export default function Cube({ subscription, highestCost, onClick }) {
  const { name, category, yearlyCost } = subscription;
  const size = 18 + 16 * (yearlyCost / highestCost);
  const label = `${name}, ${formatMoney(yearlyCost)} a year`;

  return (
    <button
      className="cube"
      style={{ '--size': size, '--color': CATEGORY_COLORS[category] }}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <span className="face front">{name[0].toUpperCase()}</span>
      <span className="face side" />
      <span className="face top" />
    </button>
  );
}
