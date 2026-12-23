// DataFast's card head: sliding tabs, with an optional figure on the right.
export default function OvTabs({ label, tabs, t, setT, aside }) {
  return (
    <header className="rs-rank-hd">
      <div className="df-tabs" role="tablist" aria-label={label}>
        {tabs.map((x, k) => (
          <button key={x.key} type="button" role="tab" aria-selected={k === t} className="df-tab" onClick={() => setT(k)}>
            {k === t && <span className="df-tab-ind" />}<span>{x.label}</span>{x.n != null && <small>{x.n}</small>}
          </button>
        ))}
      </div>
      {aside}
    </header>
  );
}