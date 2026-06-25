export default function TabBar({ tabs, active, onChange }) {
  return (
    <nav className="tabbar" role="tablist" aria-label="Sections">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={active === tab}
          className={`tab${active === tab ? ' is-active' : ''}`}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </nav>
  );
}
