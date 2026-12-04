const { useState, useEffect, useRef, useMemo } = React;

// 1. Timeframe Datasets (Dynamic Data Sources)
const ANALYTICS_DATA = {
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    revenue: [4200, 5100, 4800, 6400, 7200, 6900, 8450],
    users: [1120, 1340, 1290, 1580, 1790, 1710, 2040],
    channels: [48, 27, 15, 10],
    kpis: [
      { id: 'rev', label: 'Weekly Revenue', value: '₹43,050', delta: '+14.2%', up: true, icon: '💰' },
      { id: 'usr', label: 'Active Developers', value: '10,870', delta: '+9.8%', up: true, icon: '👥' },
      { id: 'api', label: 'API Requests', value: '1.42M', delta: '+18.4%', up: true, icon: '⚡' },
      { id: 'lat', label: 'Avg P95 Latency', value: '42 ms', delta: '-6.1%', up: true, icon: '⏱️' }
    ]
  },
  '30D': {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    revenue: [38500, 44200, 51900, 62400],
    users: [8400, 9650, 11200, 13480],
    channels: [52, 24, 14, 10],
    kpis: [
      { id: 'rev', label: 'Monthly Revenue', value: '₹1,97,000', delta: '+21.6%', up: true, icon: '💰' },
      { id: 'usr', label: 'Active Developers', value: '42,730', delta: '+15.3%', up: true, icon: '👥' },
      { id: 'api', label: 'API Requests', value: '6.84M', delta: '+24.1%', up: true, icon: '⚡' },
      { id: 'lat', label: 'Avg P95 Latency', value: '39 ms', delta: '-8.4%', up: true, icon: '⏱️' }
    ]
  },
  '90D': {
    labels: ['Month 1', 'Month 2', 'Month 3'],
    revenue: [165000, 197000, 248500],
    users: [34200, 42730, 53900],
    channels: [55, 22, 13, 10],
    kpis: [
      { id: 'rev', label: 'Quarterly Revenue', value: '₹6,10,500', delta: '+28.9%', up: true, icon: '💰' },
      { id: 'usr', label: 'Active Developers', value: '130.8K', delta: '+19.7%', up: true, icon: '👥' },
      { id: 'api', label: 'API Requests', value: '21.5M', delta: '+31.0%', up: true, icon: '⚡' },
      { id: 'lat', label: 'Avg P95 Latency', value: '37 ms', delta: '-11.2%', up: true, icon: '⏱️' }
    ]
  }
};

const INITIAL_TRANSACTIONS = [
  { id: 'TXN-9041', customer: 'Aarav Sharma', plan: 'Pro Team (10 Seats)', amount: 14900, status: 'completed', time: '2 mins ago' },
  { id: 'TXN-9040', customer: 'Neha Verma', plan: 'Enterprise API Add-on', amount: 28500, status: 'completed', time: '18 mins ago' },
  { id: 'TXN-9039', customer: 'Rohan Kulkarni', plan: 'Starter Cloud', amount: 2499, status: 'pending', time: '41 mins ago' },
  { id: 'TXN-9038', customer: 'Priya Nair', plan: 'Pro Team (5 Seats)', amount: 7900, status: 'completed', time: '1 hr ago' },
  { id: 'TXN-9037', customer: 'Devansh Gupta', plan: 'Dedicated GPU Node', amount: 19200, status: 'failed', time: '2 hrs ago' },
  { id: 'TXN-9036', customer: 'Ananya Singh', plan: 'Pro Individual', amount: 1999, status: 'completed', time: '3 hrs ago' }
];

// 2. Reusable Component: Sidebar Navigation
function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'analytics', label: 'Revenue & Traffic', icon: '📈' },
    { id: 'transactions', label: 'Transactions', icon: '💳' }
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="brand-row">
          <div className="brand-icon">P</div>
          <span className="brand-title">PulseOps</span>
        </div>

        <p className="nav-section-label">Workspace</p>
        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="profile-card">
        <div className="avatar">JK</div>
        <div className="profile-meta">
          <strong>Janvi Kamal</strong>
          <span>Admin • Production</span>
        </div>
      </div>
    </aside>
  );
}

// 3. Reusable Component: KPI Metric Card
function KpiCard({ label, value, delta, up, icon }) {
  return (
    <article className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon">{icon}</span>
      </div>
      <div className="kpi-value">{value}</div>
      <span className={`kpi-trend ${up ? 'trend-up' : 'trend-down'}`}>
        {delta} vs previous period
      </span>
    </article>
  );
}

// 4. Reusable Component: Revenue & Users Line Chart (Chart.js)
function RevenueLineChart({ dataset }) {
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    chartInstanceRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: dataset.labels,
        datasets: [
          {
            label: 'Revenue (₹)',
            data: dataset.revenue,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.16)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 4
          },
          {
            label: 'Active Users',
            data: dataset.users,
            borderColor: '#38bdf8',
            backgroundColor: 'transparent',
            borderDash: [5, 5],
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#cbd5e1', font: { family: 'Inter' } } }
        },
        scales: {
          x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });

    return () => chartInstanceRef.current?.destroy();
  }, [dataset]);

  return (
    <div className="panel-card">
      <div className="panel-head">
        <div>
          <h2>Revenue &amp; User Growth</h2>
          <span className="panel-sub">Real-time subscription &amp; usage telemetry</span>
        </div>
      </div>
      <div className="chart-canvas-wrap">
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
}

// 5. Reusable Component: Acquisition Channels Doughnut Chart
function ChannelDoughnutChart({ channels }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Organic Search', 'GitHub & Open Source', 'Direct API', 'Referrals'],
        datasets: [
          {
            data: channels,
            backgroundColor: ['#6366f1', '#38bdf8', '#10b981', '#f59e0b'],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#cbd5e1', padding: 14, font: { family: 'Inter', size: 12 } }
          }
        }
      }
    });

    return () => chartRef.current?.destroy();
  }, [channels]);

  return (
    <div className="panel-card">
      <div className="panel-head">
        <div>
          <h2>Traffic Channels</h2>
          <span className="panel-sub">Developer sign-up attribution (%)</span>
        </div>
      </div>
      <div className="chart-canvas-wrap">
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
}

// 6. Reusable Component: Filterable Activity & Transactions Table
function TransactionsTable({ transactions, onExportCSV }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    return transactions.filter((row) => {
      const matchQuery =
        row.customer.toLowerCase().includes(query.toLowerCase()) ||
        row.id.toLowerCase().includes(query.toLowerCase()) ||
        row.plan.toLowerCase().includes(query.toLowerCase());
      const matchStatus = statusFilter === 'all' || row.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [transactions, query, statusFilter]);

  return (
    <div className="panel-card">
      <div className="panel-head">
        <div>
          <h2>Recent Billing &amp; API Events</h2>
          <span className="panel-sub">Showing {filtered.length} of {transactions.length} records</span>
        </div>

        <div className="table-controls">
          <input
            type="search"
            className="input-dark"
            placeholder="Search ID, customer, plan..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="select-dark"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <button type="button" className="btn btn-surface" onClick={() => onExportCSV(filtered)}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Plan / Resource</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td><strong>{item.id}</strong></td>
                <td>{item.customer}</td>
                <td>{item.plan}</td>
                <td>₹{item.amount.toLocaleString('en-IN')}</td>
                <td>
                  <span className={`status-pill status-${item.status}`}>
                    {item.status.toUpperCase()}
                  </span>
                </td>
                <td style={{ color: '#94a3b8' }}>{item.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// 7. Root Application Component
function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeframe, setTimeframe] = useState('30D');
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [liveStream, setLiveStream] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // New Record Form State
  const [newCustomer, setNewCustomer] = useState('');
  const [newPlan, setNewPlan] = useState('Pro Team (5 Seats)');
  const [newAmount, setNewAmount] = useState('7900');

  // Simulated Live Data Feed when toggled ON
  useEffect(() => {
    if (!liveStream) return;
    const names = ['Kabir Mehta', 'Sneha Reddy', 'Vikram Joshi', 'Meera Nair', 'Arjun Das'];
    const plans = ['Starter Cloud', 'Pro Individual', 'Enterprise API Add-on', 'Dedicated GPU Node'];

    const interval = setInterval(() => {
      const randomName = names[Math.floor