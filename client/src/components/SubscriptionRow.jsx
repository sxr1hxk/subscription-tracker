import { formatDate, formatDaysLeft, formatMoney } from '../format.js';
import { CYCLES } from '../options.js';
import IconButton from './IconButton.jsx';
import Tile from './Tile.jsx';

function describeRenewal({ isCancelled, onTrial, daysLeft }) {
  if (isCancelled) return 'Cancelled';
  return `${onTrial ? 'Trial ends' : 'Renews'} ${formatDaysLeft(daysLeft)}`;
}

export default function SubscriptionRow({ subscription, onEdit, onChange, onDelete }) {
  const { _id, name, price, cycle, category, nextRenewal } = subscription;
  const { isUnused, isCancelled, onTrial, daysLeft } = subscription;
  const isSoon = !isCancelled && daysLeft <= 7;

  return (
    <li className={isCancelled ? 'row cancelled' : 'row'}>
      <Tile name={name} category={category} />
      <div className="details">
        <h3>
          {name}
          {onTrial && !isCancelled && <span className="tag">Free trial</span>}
          {isUnused && !isCancelled && <span className="tag warn">Not using</span>}
        </h3>
        <p className="muted">{category}</p>
      </div>
      <p className="renewal">
        <span className={isSoon ? 'soon' : ''}>{describeRenewal(subscription)}</span>
        {!isCancelled && <span className="muted">{formatDate(nextRenewal)}</span>}
      </p>
      <p className="price">
        {formatMoney(price)}
        <span className="muted">per {CYCLES[cycle]}</span>
      </p>
      <div className="actions" role="group" aria-label={`Actions for ${name}`}>
        {!isCancelled && (
          <IconButton
            icon={isUnused ? 'used' : 'unused'}
            label={isUnused ? 'Mark as used' : 'Mark as unused'}
            onClick={() => onChange(_id, { isUnused: !isUnused })}
          />
        )}
        <IconButton
          icon={isCancelled ? 'restore' : 'cancel'}
          label={isCancelled ? 'Restore' : 'Mark as cancelled'}
          onClick={() => onChange(_id, { isCancelled: !isCancelled })}
        />
        <IconButton icon="edit" label="Edit" onClick={() => onEdit(subscription)} />
        <IconButton icon="remove" label="Delete" onClick={() => onDelete(subscription)} />
      </div>
    </li>
  );
}
