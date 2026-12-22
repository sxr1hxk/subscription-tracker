import Icon from './Icon.jsx';

export default function IconButton({ icon, label, onClick }) {
  return (
    <button className={`icon-button ${icon}`} aria-label={label} title={label} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}
