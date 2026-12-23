const customers = [
  { name: 'Atlas Studio', email: 'team@atlas.example', plan: 'Starter', scans: 12, mentions: '31%' },
  { name: 'Cedar Commerce', email: 'growth@cedar.example', plan: 'Business', scans: 42, mentions: '68%' },
  { name: 'Northwind Labs', email: 'ops@northwind.example', plan: 'Enterprise', scans: 73, mentions: '81%' },
];

export default function DemoCustomers({ showLive }) {
  return <div className="uw-cu">
    <h1>Customers</h1>
    <div className="uw-cu-card">
      <h3>Demo data</h3>
      <p>These sample customers are fictional. No production records are changed.</p>
      <button type="button" className="uw-ad-btn" onClick={showLive}>Show live customers</button>
    </div>
    <div className="uw-ad-table-wrap">
      <table className="uw-ad-table">
        <thead><tr><th>Customer</th><th>Plan</th><th>Scans</th><th>Mention rate</th></tr></thead>
        <tbody>{customers.map((customer) => <tr key={customer.email}>
          <td><strong>{customer.name}</strong><div className="uw-ad-slug">{customer.email}</div></td>
          <td>{customer.plan}</td><td>{customer.scans}</td><td>{customer.mentions}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </div>;
}