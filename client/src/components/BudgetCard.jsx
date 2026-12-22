import { useState } from 'react';
import { formatMoney } from '../format.js';

export default function BudgetCard({ budget, spent, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const left = budget - spent;

  async function handleSubmit(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('budget');
    try {
      await onSave(value);
      setIsEditing(false);
      setError('');
    } catch (saveError) {
      setError(saveError.fields?.budget ?? saveError.message);
    }
  }

  if (isEditing) {
    return (
      <section className="panel budget">
        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            Monthly budget (₹)
            <input name="budget" type="number" min="1" defaultValue={budget ?? ''} autoFocus />
          </label>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <button className="primary">Save budget</button>
        </form>
      </section>
    );
  }

  return (
    <section className="panel budget">
      <div className="panel-head">
        <h2>Budget</h2>
        <button className="link" onClick={() => setIsEditing(true)}>
          {budget ? 'Change' : 'Set'}
        </button>
      </div>
      {budget ? (
        <>
          <p className={left < 0 ? 'big over' : 'big'}>
            {formatMoney(Math.abs(left))} <small>{left < 0 ? 'over' : 'left'}</small>
          </p>
          <div className="meter" aria-hidden="true">
            <span
              className={left < 0 ? 'over' : ''}
              style={{ width: `${Math.min((spent / budget) * 100, 100)}%` }}
            />
          </div>
          <p className="muted">
            {formatMoney(spent)} of {formatMoney(budget)}
          </p>
        </>
      ) : (
        <p className="muted">Set a monthly limit to see how much you have left.</p>
      )}
    </section>
  );
}
