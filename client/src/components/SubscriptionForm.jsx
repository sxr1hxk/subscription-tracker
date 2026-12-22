import { useEffect, useRef, useState } from 'react';
import { todayString } from '../format.js';
import { CATEGORIES, CYCLES, QUICK_PICKS } from '../options.js';

function Field({ label, error, children }) {
  return (
    <label className="field">
      {label}
      {children}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export default function SubscriptionForm({ subscription, onSave, onClose }) {
  const dialog = useRef(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [values, setValues] = useState({
    name: subscription.name ?? '',
    price: subscription.price ?? '',
    cycle: subscription.cycle ?? 'monthly',
    category: subscription.category ?? 'Entertainment',
    billingDate: subscription.billingDate ?? todayString(),
    isTrial: subscription.isTrial ?? false,
  });

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  function handleInput({ target }) {
    const value = target.type === 'checkbox' ? target.checked : target.value;
    setValues((current) => ({ ...current, [target.name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await onSave(values);
    } catch (saveError) {
      setError(saveError);
      setIsSaving(false);
    }
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="form-title">
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="form-title">{subscription._id ? 'Edit subscription' : 'Add subscription'}</h2>

        {error && !error.fields && (
          <p className="field-error" role="alert">
            {error.message}
          </p>
        )}

        {!subscription._id && (
          <div className="quick-picks" role="group" aria-label="Quick picks">
            {QUICK_PICKS.map((pick) => (
              <button
                key={pick.name}
                type="button"
                onClick={() => setValues((current) => ({ ...current, ...pick }))}
              >
                {pick.name}
              </button>
            ))}
          </div>
        )}

        <Field label="Name" error={error?.fields?.name}>
          <input name="name" value={values.name} onChange={handleInput} autoFocus />
        </Field>

        <div className="field-pair">
          <Field label="Price (₹)" error={error?.fields?.price}>
            <input
              name="price"
              type="number"
              min="1"
              step="any"
              value={values.price}
              onChange={handleInput}
            />
          </Field>
          <Field label="Billed every" error={error?.fields?.cycle}>
            <select name="cycle" value={values.cycle} onChange={handleInput}>
              {Object.entries(CYCLES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Category" error={error?.fields?.category}>
          <select name="category" value={values.category} onChange={handleInput}>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </Field>

        <label className="checkbox">
          <input
            name="isTrial"
            type="checkbox"
            checked={values.isTrial}
            onChange={handleInput}
          />
          This is a free trial
        </label>

        <Field
          label={values.isTrial ? 'Trial ends on' : 'Next payment date'}
          error={error?.fields?.billingDate}
        >
          <input
            name="billingDate"
            type="date"
            value={values.billingDate}
            onChange={handleInput}
          />
        </Field>

        <div className="form-actions">
          <button type="button" onClick={() => dialog.current.close()}>
            Close
          </button>
          <button className="primary" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
