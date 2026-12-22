import { CATEGORY_COLORS } from '../options.js';

export default function Tile({ name, category }) {
  return (
    <span className="tile" style={{ '--color': CATEGORY_COLORS[category] }} aria-hidden="true">
      {name[0].toUpperCase()}
    </span>
  );
}
