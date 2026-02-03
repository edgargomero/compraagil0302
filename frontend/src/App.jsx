import { useState, useEffect } from 'react';
import './index.css';

// Simple Grid for Tenders
function TenderCard({ tender }) {
  const isHealth = tender.Category === 'Health Mind';
  const accentColor = isHealth ? 'var(--accent-health)' : 'var(--accent-tourism)';

  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        borderLeft: `4px solid ${accentColor}`,
        transition: 'transform 0.2s',
        marginBottom: '1rem' // Spacing if not using grid gap
      }}
      onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
      onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: accentColor,
            fontWeight: 600
          }}>
            {tender.Category}
          </span>
          <h3 style={{ marginTop: '0.5rem', fontSize: '1.25rem' }}>{tender.NombreCotizacion}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', margin: '0.25rem 0' }}>
            {tender.NombreUnidaddeCompra}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
            {new Intl.NumberFormat('es-CL', { style: 'currency', currency: tender.moneda || 'CLP' }).format(tender.MontoTotalDisponble || 0)}
          </div>
          <span style={{
            fontSize: '0.75rem',
            padding: '0.25rem 0.5rem',
            borderRadius: '999px',
            background: tender.Estado === 'Publicada' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(148, 163, 184, 0.2)',
            color: tender.Estado === 'Publicada' ? '#4ade80' : '#cbd5e1'
          }}>
            {tender.Estado}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Cierre: {tender.FechaCierreParaCotizar}
        </span>
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'transparent',
            color: 'var(--primary-color)',
            fontWeight: 600
          }}
        >
          {expanded ? 'Ver menos' : 'Ver detalles'}
        </button>
      </div>

      {expanded && (
        <div style={{
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--glass-border)',
          fontSize: '0.9rem',
          color: 'var(--text-muted)'
        }}>
          <p><strong>Descripción:</strong> {tender.DescripcionCotizacion}</p>
          <p><strong>Producto:</strong> {tender.ProductoCotizado}</p>
          <p><strong>Dirección:</strong> {tender.DireccionEntrega}</p>
          <p><strong>ID Cotización:</strong> {tender.CodigoCotizacion}</p>
        </div>
      )}
    </div>
  );
}

function App() {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'Health Mind', 'Tourism'
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  useEffect(() => {
    fetch('/tenders.json')
      .then(res => res.json())
      .then(data => {
        setTenders(data);
        setLoading(false);
      })
      .catch(err => console.error("Error fetching tenders:", err));
  }, []);

  const filteredTenders = tenders.filter(t => {
    const matchesTab = activeTab === 'all' || t.Category === activeTab;
    const matchesSearch =
      t.NombreCotizacion?.toLowerCase().includes(search.toLowerCase()) ||
      t.DescripcionCotizacion?.toLowerCase().includes(search.toLowerCase());

    // Date filter: Show tenders closing on or after the selected date
    const matchesDate = !dateFilter || (t.FechaCierreParaCotizar && t.FechaCierreParaCotizar >= dateFilter);

    return matchesTab && matchesSearch && matchesDate;
  });

  const stats = {
    total: tenders.length,
    health: tenders.filter(t => t.Category === 'Health Mind').length,
    tourism: tenders.filter(t => t.Category === 'Tourism').length
  };

  return (
    <div className="container">
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ marginBottom: '1rem' }}>Licitaciones Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Explorador de Oportunidades de Negocio</p>
      </header>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700 }}>{stats.total}</div>
          <div style={{ color: 'var(--text-muted)' }}>Total Licitaciones</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', borderBottom: '3px solid var(--accent-health)' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-health)' }}>{stats.health}</div>
          <div style={{ color: 'var(--text-muted)' }}>Salud Mental</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', borderBottom: '3px solid var(--accent-tourism)' }}>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-tourism)' }}>{stats.tourism}</div>
          <div style={{ color: 'var(--text-muted)' }}>Turismo</div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem', alignItems: 'center' }}>
        <div className="glass-panel" style={{ display: 'flex', padding: '0.25rem', borderRadius: '0.5rem' }}>
          {['all', 'Health Mind', 'Tourism'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.5rem 1.5rem',
                borderRadius: '0.375rem',
                background: activeTab === tab ? 'var(--primary-color)' : 'transparent',
                color: activeTab === tab ? 'white' : 'var(--text-muted)',
                fontWeight: 500
              }}
            >
              {tab === 'all' ? 'Todas' : tab === 'Health Mind' ? 'Salud Mental' : 'Turismo'}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }}>
          <input
            type="text"
            placeholder="Buscar por nombre, descripción..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ flex: '0 0 200px' }}>
          <input
            type="date"
            placeholder="Fecha Cierre (Mín)"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            style={{ colorScheme: 'dark' }}
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Cargando licitaciones...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {filteredTenders.slice(0, 50).map((t, i) => ( // Limit to 50 for performance in this demo
            <TenderCard key={i} tender={t} />
          ))}
        </div>
      )}

      {!loading && filteredTenders.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          No se encontraron licitaciones con los filtros actuales.
        </div>
      )}
    </div>
  );
}

export default App;
