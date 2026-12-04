const { useState, useEffect, useRef, useMemo, createElement: h } = React;

// 1. Timeframe Datasets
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

// 2. Sidebar Component
function Sidebar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'analytics', label: 'Revenue & Traffic', icon: '📈' },
    { id: 'transactions', label: 'Transactions', icon: '💳' }
  ];

  return h('aside', { className: 'sidebar' },
    h('div', null,
      h('div', { className: 'brand-row' },
        h('div', { className: 'brand-icon' }, 'P'),
        h('span', { className: 'brand-title' }, 'PulseOps')
      ),
      h('p', { className: 'nav-section-label' }, 'Workspace'),
      h('nav', { className: 'nav-list' },
        navItems.map((item) =>
          h('button', {
            key: item.id,
            type: 'button',
            className: `nav-item ${activeTab === item.id ? 'active' : ''}`,
            onClick: () => setActiveTab(item.id)
          },
            h('span', null, item.icon),
            h('span', null, item.label)
          )
        )
      )
    ),
    h('div', { className: 'profile-card' },
      h('div', { className: 'avatar' }, 'JK'),
      h('div', { className: 'profile-meta' },
        h('strong', null, 'Janvi Kamal'),
        h('span', null, 'Admin • Production')
      )
    )
  );
}

// 3. KPI Card Component
function KpiCard({ label, value, delta, up, icon }) {
  return h('article', { className: 'kpi-card' },
    h('div', { className: 'kpi-top' },
      h('span', { className: 'kpi-label' }, label),
      h('span', { className: 'kpi-icon' }, icon)
    ),
    h('div', { className: 'kpi-value' }, value),
    h('span', { className: `kpi-trend ${up ? 'trend-up' : 'trend-down'}` }, `${delta} vs previous period`)
  );
}

// 4. Revenue & Users Line Chart Component
function RevenueLineChart({ dataset }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || typeof Chart === 'undefined') return;
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(ctx, {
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

    return () => chartRef.current && chartRef.current.destroy();
  }, [dataset]);

  return h('div', { className: 'panel-card' },
    h('div', { className: 'panel-head' },
      h('div', null,
        h('h2', null, 'Revenue & User Growth'),
        h('span', { className: 'panel-sub' }, 'Real-time subscription & usage telemetry')
      )
    ),
    h('div', { className: 'chart-canvas-wrap' },
      h('canvas', { ref: canvasRef })
    )
  );
}

// 5. Traffic Channels Doughnut Chart Component
function ChannelDoughnutChart({ channels }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || typeof Chart === 'undefined') return;
    const ctx = canvasRef.current.getContext('2d');
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Organic Search', 'GitHub & Open Source', 'Direct API', 'Referrals'],
        datasets: [{
          data: channels,
          backgroundColor: ['#6366f1', '#38bdf8', '#10b981', '#f59e0b'],
          borderWidth: 0
        }]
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

    return () => chartRef.current && chartRef.current.destroy();
  }, [channels]);

  return h('div', { className: 'panel-card' },
    h('div', { className: 'panel-head' },
      h('div', null,
        h('h2', null, 'Traffic Channels'),
        h('span', { className: 'panel-sub' }, 'Developer sign-up attribution (%)')
      )
    ),
    h('div', { className: 'chart-canvas-wrap' },
      h('canvas', { ref: canvasRef })
    )
  );
}

// 6. Transactions Table Component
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

  return h('div', { className: 'panel-card' },
    h('div', { className: 'panel-head' },
      h('div', null,
        h('h2', null, 'Recent Billing & API Events'),
        h('span', { className: 'panel-sub' }, `Showing ${filtered.length} of ${transactions.length} records`)
      ),
      h('div', { className: 'table-controls' },
        h('input', {
          type: 'search',
          className: 'input-dark',
          placeholder: 'Search ID, customer, plan...',
          value: query,
          onChange: (e) => setQuery(e.target.value)
        }),
        h('select', {
          className: 'select-dark',
          value: statusFilter,
          onChange: (e) => setStatusFilter(e.target.value)
        },
          h('option', { value: 'all' }, 'All Statuses'),
          h('option', { value: 'completed' }, 'Completed'),
          h('option', { value: 'pending' }, 'Pending'),
          h('option', { value: 'failed' }, 'Failed')
        ),
        h('button', {
          type: 'button',
          className: 'btn btn-surface',
          onClick: () => onExportCSV(filtered)
        }, '⬇ Export CSV')
      )
    ),
    h('div', { className: 'table-wrap' },
      h('table', null,
        h('thead', null,
          h('tr', null,
            h('th', null, 'Order ID'),
            h('th', null, 'Customer'),
            h('th', null, 'Plan / Resource'),
            h('th', null, 'Amount'),
            h('th', null, 'Status'),
            h('th', null, 'Timestamp')
          )
        ),
        h('tbody', null,
          filtered.map((item) =>
            h('tr', { key: item.id },
              h('td', null, h('strong', null, item.id)),
              h('td', null, item.customer),
              h('td', null, item.plan),
              h('td', null, `₹${item.amount.toLocaleString('en-IN')}`),
              h('td', null,
                h('span', { className: `status-pill status-${item.status}` }, item.status.toUpperCase())
              ),
              h('td', { style: { color: '#94a3b8' } }, item.time)
            )
          )
        )
      )
    )
  );
}

// 7. Root App Component
function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [timeframe, setTimeframe] = useState('30D');
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [liveStream, setLiveStream] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [newCustomer, setNewCustomer] = useState('');
  const [newPlan, setNewPlan] = useState('Pro Team (5 Seats)');
  const [newAmount, setNewAmount] = useState('7900');

  useEffect(() => {
    if (!liveStream) return;
    const names = ['Kabir Mehta', 'Sneha Reddy', 'Vikram Joshi', 'Meera Nair', 'Arjun Das'];
    const plans = ['Starter Cloud', 'Pro Individual', 'Enterprise API Add-on', 'Dedicated GPU Node'];

    const interval = setInterval(() => {
      const liveEvent = {
        id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
        customer: names[Math.floor(Math.random() * names.length)],
        plan: plans[Math.floor(Math.random() * plans.length)],
        amount: (Math.floor(Math.random() * 18) + 2) * 1000,
        status: 'completed',
        time: 'Just now'
      };
      setTransactions((prev) => [liveEvent, ...prev.slice(0, 14)]);
    }, 3500);

    return () => clearInterval(interval);
  }, [liveStream]);

  function handleExportCSV(rows) {
    const header = 'Order ID,Customer,Plan,Amount (INR),Status,Timestamp\n';
    const csvBody = rows
      .map((r) => `${r.id},"${r.customer}","${r.plan}",${r.amount},${r.status},"${r.time}"`)
      .join('\n');
    const blob = new Blob([header + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pulseops-report-${timeframe}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleCreateRecord(e) {
    e.preventDefault();
    if (!newCustomer.trim()) return;
    const record = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      customer: newCustomer.trim(),
      plan: newPlan,
      amount: Number(newAmount) || 4999,
      status: 'completed',
      time: 'Just now'
    };
    setTransactions((prev) => [record, ...prev]);
    setNewCustomer('');
    setShowModal(false);
  }

  const currentDataset = ANALYTICS_DATA[timeframe];

  return h('div', { className: 'dashboard-shell' },
    h(Sidebar, { activeTab, setActiveTab }),
    h('main', { className: 'main-area' },
      h('header', { className: 'topbar' },
        h('div', null,
          h('h1', null, 'Executive Analytics Dashboard'),
          h('p', null, 'React 18 component-driven telemetry, revenue trends & live event stream')
        ),
        h('div', { className: 'topbar-controls' },
          h('div', { className: 'timeframe-group' },
            ['7D', '30D', '90D'].map((tf) =>
              h('button', {
                key: tf,
                type: 'button',
                className: `tf-btn ${timeframe === tf ? 'active' : ''}`,
                onClick: () => setTimeframe(tf)
              }, tf)
            )
          ),
          h('button', {
            type: 'button',
            className: 'btn btn-surface',
            onClick: () => setLiveStream((prev) => !prev)
          },
            h('span', { className: `live-dot ${liveStream ? 'on' : ''}` }),
            liveStream ? 'Live Feed: ON' : 'Live Feed: OFF'
          ),
          h('button', {
            type: 'button',
            className: 'btn btn-primary',
            onClick: () => setShowModal(true)
          }, '+ Log Transaction')
        )
      ),
      h('section', { className: 'kpi-grid' },
        currentDataset.kpis.map((kpi) => h(KpiCard, { key: kpi.id, ...kpi }))
      ),
      (activeTab === 'overview' || activeTab === 'analytics') &&
        h('section', { className: 'charts-grid' },
          h(RevenueLineChart, { dataset: currentDataset }),
          h(ChannelDoughnutChart, { channels: currentDataset.channels })
        ),
      (activeTab === 'overview' || activeTab === 'transactions') &&
        h(TransactionsTable, { transactions, onExportCSV: handleExportCSV }),
      showModal &&
        h('div', { className: 'modal-backdrop', onClick: () => setShowModal(false) },
          h('div', { className: 'modal-box', onClick: (e) => e.stopPropagation() },
            h('h2', null, 'Log New Subscription Event'),
            h('form', { className: 'form-stack', onSubmit: handleCreateRecord },
              h('label', null,
                'Customer Name',
                h('input', {
                  type: 'text',
                  className: 'input-dark',
                  placeholder: 'e.g. Siddharth Rao',
                  value: newCustomer,
                  onChange: (e) => setNewCustomer(e.target.value),
                  required: true
                })
              ),
              h('label', null,
                'Subscription Plan',
                h('select', {
                  className: 'select-dark',
                  value: newPlan,
                  onChange: (e) => setNewPlan(e.target.value)
                },
                  h('option', null, 'Starter Cloud'),
                  h('option', null, 'Pro Team (5 Seats)'),
                  h('option', null, 'Enterprise API Add-on'),
                  h('option', null, 'Dedicated GPU Node')
                )
              ),
              h('label', null,
                'Amount (INR)',
                h('input', {
                  type: 'number',
                  className: 'input-dark',
                  min: '500',
                  value: newAmount,
                  onChange: (e) => setNewAmount(e.target.value),
                  required: true
                })
              ),
              h('div', { style: { display: 'flex', gap: '0.6rem', marginTop: '0.4rem' } },
                h('button', { type: 'submit', className: 'btn btn-primary' }, 'Add to Dashboard'),
                h('button', {
                  type: 'button',
                  className: 'btn btn-surface',
                  onClick: () => setShowModal(false)
                }, 'Cancel')
              )
            )
          )
        )
    )
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(h(App));