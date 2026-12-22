import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import SubscriptionList from '../components/SubscriptionList.jsx';

export default function Plans({ data, onEdit, onChange, onDelete }) {
  return (
    <div className="plans-view">
      <SubscriptionList
        subscriptions={data.subscriptions}
        onEdit={onEdit}
        onChange={onChange}
        onDelete={onDelete}
      />
      <CategoryBreakdown categories={data.summary.byCategory} />
    </div>
  );
}
