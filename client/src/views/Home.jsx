import BudgetCard from '../components/BudgetCard.jsx';
import Cube from '../components/Cube.jsx';
import Tile from '../components/Tile.jsx';
import { formatDaysLeft, formatMoney } from '../format.js';

const MAX_CUBES = 5;

export default function Home({ data, onEdit, onSaveBudget }) {
  const { subscriptions, summary, budget } = data;
  const active = subscriptions.filter((item) => !item.isCancelled);
  const biggest = [...active].sort((a, b) => b.yearlyCost - a.yearlyCost).slice(0, MAX_CUBES);

  return (
    <div className="home">
      <section className="hero">
        <div className="total">
          <p>You're spending</p>
          <strong>{formatMoney(summary.monthlyTotal)}</strong>
          <p>every month. That's {formatMoney(summary.yearlyTotal)} a year.</p>
        </div>
        <div className="scene">
          {biggest.map((item) => (
            <Cube
              key={item._id}
              subscription={item}
              highestCost={biggest[0].yearlyCost}
              onClick={() => onEdit(item)}
            />
          ))}
        </div>
      </section>

      <section className="panel upcoming">
        <h2>Coming up</h2>
        {active.length === 0 && <p className="muted">Add a subscription to see what's next.</p>}
        <ul>
          {active.slice(0, 4).map((item) => (
            <li key={item._id}>
              <button className="ticket" onClick={() => onEdit(item)}>
                <Tile name={item.name} category={item.category} />
                <strong>{item.name}</strong>
                <span className={item.daysLeft <= 7 ? 'soon' : 'muted'}>
                  {item.onTrial && <span className="trial-word">Trial ends </span>}
                  {formatDaysLeft(item.daysLeft)}
                </span>
                <span className="ticket-price">{formatMoney(item.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <BudgetCard budget={budget} spent={summary.monthlyTotal} onSave={onSaveBudget} />

      <section className="panel savings">
        <h2>You could save</h2>
        <p className="big">
          {formatMoney(summary.possibleSavings)} <small>a year</small>
        </p>
        <p>
          {summary.possibleSavings > 0
            ? 'by dropping plans you marked as unused.'
            : 'Mark plans you don’t use to see savings.'}
        </p>
      </section>
    </div>
  );
}
