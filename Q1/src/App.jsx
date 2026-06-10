import { useState, useEffect, useContext, createContext, useCallback } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line, AreaChart, Area } from "recharts";

// ─── GLOBAL CONTEXT ─────────────────────────────────────────────────────────
const AppContext = createContext(null);

const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};

const LOGISTICS_DATA = [
  { id: "SHP-001", origin: "Karachi", destination: "Lahore", carrier: "TCS", status: "Delivered", eta: "2026-06-01", weight: "2.4 kg" },
  { id: "SHP-002", origin: "Islamabad", destination: "Peshawar", carrier: "Leopards", status: "In Transit", eta: "2026-06-12", weight: "0.8 kg" },
  { id: "SHP-003", origin: "Lahore", destination: "Multan", carrier: "DHL", status: "Delayed", eta: "2026-06-08", weight: "5.1 kg" },
  { id: "SHP-004", origin: "Faisalabad", destination: "Karachi", carrier: "FedEx", status: "Delivered", eta: "2026-06-03", weight: "1.2 kg" },
  { id: "SHP-005", origin: "Multan", destination: "Islamabad", carrier: "TCS", status: "In Transit", eta: "2026-06-13", weight: "3.7 kg" },
  { id: "SHP-006", origin: "Peshawar", destination: "Lahore", carrier: "DHL", status: "Delayed", eta: "2026-06-07", weight: "0.5 kg" },
  { id: "SHP-007", origin: "Karachi", destination: "Quetta", carrier: "Leopards", status: "In Transit", eta: "2026-06-14", weight: "8.9 kg" },
  { id: "SHP-008", origin: "Lahore", destination: "Faisalabad", carrier: "FedEx", status: "Delivered", eta: "2026-06-02", weight: "2.0 kg" },
  { id: "SHP-009", origin: "Islamabad", destination: "Karachi", carrier: "TCS", status: "Delayed", eta: "2026-06-06", weight: "1.5 kg" },
  { id: "SHP-010", origin: "Quetta", destination: "Lahore", carrier: "DHL", status: "In Transit", eta: "2026-06-15", weight: "4.3 kg" },
];

const AppProvider = ({ children }) => {
  const [timeRange, setTimeRange] = useState("30 days");
  const [productList, setProductList] = useState([]);
  const [logisticFilter, setLogisticFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState("analytics");
  const [notification, setNotification] = useState(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const showNotification = useCallback((msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const res = await fetch("https://dummyjson.com/products?limit=30");
      const data = await res.json();
      setProductList(data.products || []);
    } catch {
      showNotification("Failed to fetch products", "error");
    } finally {
      setIsLoadingProducts(false);
    }
  }, [showNotification]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateProduct = useCallback((updatedProduct) => {
    setProductList(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  }, []);

  const addProduct = useCallback((newProduct) => {
    setProductList(prev => [newProduct, ...prev]);
  }, []);

  const deleteProduct = useCallback((id) => {
    setProductList(prev => prev.filter(p => p.id !== id));
  }, []);

  return (
    <AppContext.Provider value={{
      timeRange, setTimeRange,
      productList, setProductList,
      logisticFilter, setLogisticFilter,
      currentPage, setCurrentPage,
      notification, showNotification,
      isLoadingProducts,
      updateProduct, addProduct, deleteProduct,
      fetchProducts,
    }}>
      {children}
    </AppContext.Provider>
  );
};

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0f1e;
    --surface: #111827;
    --surface2: #1a2235;
    --surface3: #1e2d45;
    --border: #1e3050;
    --border2: #243558;
    --accent: #3b82f6;
    --accent2: #6366f1;
    --accent3: #22d3ee;
    --success: #10b981;
    --warning: #f59e0b;
    --danger: #ef4444;
    --text: #f1f5f9;
    --text2: #94a3b8;
    --text3: #64748b;
    --font: 'Inter', sans-serif;
    --mono: 'JetBrains Mono', monospace;
    --radius: 12px;
    --radius-sm: 8px;
    --shadow: 0 4px 24px rgba(0,0,0,0.4);
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font); }

  .app-shell {
    display: flex;
    height: 100vh;
    overflow: hidden;
  }

  /* SIDEBAR */
  .sidebar {
    width: 240px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    z-index: 10;
  }
  .sidebar-logo {
    padding: 24px 20px 20px;
    border-bottom: 1px solid var(--border);
  }
  .logo-mark {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .logo-icon {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .logo-text { font-weight: 700; font-size: 16px; letter-spacing: -0.3px; }
  .logo-sub { font-size: 10px; color: var(--text3); font-family: var(--mono); letter-spacing: 1px; text-transform: uppercase; }

  .nav-section { padding: 16px 12px; flex: 1; }
  .nav-label { font-size: 10px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: 1.2px; padding: 0 8px; margin-bottom: 8px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: var(--radius-sm);
    cursor: pointer; transition: all 0.15s;
    font-size: 14px; font-weight: 500; color: var(--text2);
    margin-bottom: 2px;
    border: 1px solid transparent;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active {
    background: linear-gradient(135deg, rgba(59,130,246,0.15), rgba(99,102,241,0.1));
    color: var(--accent);
    border-color: rgba(59,130,246,0.3);
  }
  .nav-item .nav-icon { font-size: 16px; width: 20px; text-align: center; }
  .nav-badge {
    margin-left: auto;
    background: var(--accent);
    color: white;
    font-size: 10px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 20px;
    font-family: var(--mono);
  }

  .sidebar-footer {
    padding: 16px;
    border-top: 1px solid var(--border);
  }
  .user-card {
    display: flex; align-items: center; gap: 10px;
    padding: 10px; border-radius: var(--radius-sm);
    background: var(--surface2);
  }
  .user-avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700;
  }
  .user-name { font-size: 13px; font-weight: 600; }
  .user-role { font-size: 11px; color: var(--text3); }

  /* MAIN AREA */
  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .topbar {
    height: 60px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 24px;
    gap: 16px;
    flex-shrink: 0;
  }
  .topbar-title { font-size: 17px; font-weight: 700; flex: 1; }
  .topbar-sub { font-size: 12px; color: var(--text3); font-family: var(--mono); }

  .content {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
  }
  .content::-webkit-scrollbar { width: 6px; }
  .content::-webkit-scrollbar-track { background: transparent; }
  .content::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

  /* NOTIFICATION */
  .notif-bar {
    position: fixed;
    top: 20px;
    right: 24px;
    z-index: 1000;
    padding: 12px 20px;
    border-radius: var(--radius-sm);
    font-size: 14px;
    font-weight: 500;
    display: flex; align-items: center; gap: 8px;
    box-shadow: var(--shadow);
    animation: slideIn 0.3s ease;
  }
  .notif-success { background: rgba(16,185,129,0.15); border: 1px solid var(--success); color: var(--success); }
  .notif-error { background: rgba(239,68,68,0.15); border: 1px solid var(--danger); color: var(--danger); }
  .notif-info { background: rgba(59,130,246,0.15); border: 1px solid var(--accent); color: var(--accent); }
  @keyframes slideIn { from { transform: translateX(30px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

  /* TIME FILTER */
  .time-filter {
    display: flex; gap: 6px;
    background: var(--surface2);
    padding: 4px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
  }
  .time-btn {
    padding: 6px 14px; border-radius: 6px;
    border: none; cursor: pointer;
    font-size: 12px; font-weight: 600; font-family: var(--font);
    color: var(--text2); background: transparent;
    transition: all 0.15s;
  }
  .time-btn.active {
    background: var(--accent);
    color: white;
    box-shadow: 0 2px 8px rgba(59,130,246,0.4);
  }
  .time-btn:hover:not(.active) { background: var(--surface3); color: var(--text); }

  /* KPI CARDS */
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
  .kpi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s;
  }
  .kpi-card::before {
    content: ''; position: absolute;
    top: 0; left: 0; right: 0; height: 2px;
  }
  .kpi-card.blue::before { background: linear-gradient(90deg, var(--accent), var(--accent2)); }
  .kpi-card.cyan::before { background: linear-gradient(90deg, var(--accent3), #3b82f6); }
  .kpi-card.green::before { background: linear-gradient(90deg, var(--success), #34d399); }
  .kpi-card.orange::before { background: linear-gradient(90deg, var(--warning), #f97316); }
  .kpi-card:hover { border-color: var(--border2); }
  .kpi-label { font-size: 12px; color: var(--text3); font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 10px; }
  .kpi-value { font-size: 28px; font-weight: 800; letter-spacing: -1px; margin-bottom: 8px; font-family: var(--mono); }
  .kpi-delta {
    font-size: 12px; font-weight: 600; display: flex; align-items: center; gap: 4px;
  }
  .kpi-delta.up { color: var(--success); }
  .kpi-delta.down { color: var(--danger); }
  .kpi-icon {
    position: absolute; right: 16px; top: 16px;
    font-size: 28px; opacity: 0.12;
  }

  /* CHART CARDS */
  .chart-row { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 24px; }
  .chart-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
  }
  .chart-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .chart-title { font-size: 15px; font-weight: 700; }
  .chart-sub { font-size: 12px; color: var(--text3); margin-top: 2px; }
  .chart-badge {
    padding: 4px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 600;
    background: rgba(59,130,246,0.1); color: var(--accent);
    border: 1px solid rgba(59,130,246,0.2);
  }

  /* TABLE */
  .table-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
    margin-bottom: 24px;
  }
  .table-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
  }
  table { width: 100%; border-collapse: collapse; }
  th {
    text-align: left;
    padding: 12px 16px;
    font-size: 11px;
    font-weight: 700;
    color: var(--text3);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    background: var(--surface2);
    border-bottom: 1px solid var(--border);
  }
  td {
    padding: 13px 16px;
    font-size: 13px;
    border-bottom: 1px solid var(--border);
    color: var(--text2);
  }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--surface2); color: var(--text); }

  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
  }
  .badge-delivered { background: rgba(16,185,129,0.12); color: var(--success); border: 1px solid rgba(16,185,129,0.2); }
  .badge-transit { background: rgba(59,130,246,0.12); color: var(--accent); border: 1px solid rgba(59,130,246,0.2); }
  .badge-delayed { background: rgba(239,68,68,0.12); color: var(--danger); border: 1px solid rgba(239,68,68,0.2); }
  .badge-category { background: rgba(99,102,241,0.12); color: var(--accent2); border: 1px solid rgba(99,102,241,0.2); }

  /* PRODUCT GRID */
  .search-bar-wrap { display: flex; gap: 12px; margin-bottom: 24px; align-items: center; }
  .search-input {
    flex: 1;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 16px;
    color: var(--text);
    font-size: 14px;
    font-family: var(--font);
    outline: none;
    transition: border-color 0.2s;
  }
  .search-input:focus { border-color: var(--accent); }
  .search-input::placeholder { color: var(--text3); }

  .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
  .product-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
    transition: all 0.2s;
    cursor: pointer;
  }
  .product-card:hover { border-color: var(--accent); transform: translateY(-2px); box-shadow: var(--shadow); }
  .product-img {
    width: 100%; height: 160px;
    object-fit: cover;
    background: var(--surface2);
  }
  .product-body { padding: 14px; }
  .product-title { font-size: 13px; font-weight: 600; margin-bottom: 4px; line-height: 1.4; }
  .product-price { font-size: 16px; font-weight: 800; color: var(--accent); font-family: var(--mono); }
  .product-actions { display: flex; gap: 8px; margin-top: 12px; }
  .btn {
    padding: 7px 14px; border-radius: var(--radius-sm);
    border: none; cursor: pointer;
    font-size: 12px; font-weight: 600; font-family: var(--font);
    transition: all 0.15s; display: inline-flex; align-items: center; gap: 5px;
  }
  .btn-primary { background: var(--accent); color: white; }
  .btn-primary:hover { background: #2563eb; }
  .btn-secondary { background: var(--surface2); color: var(--text2); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--surface3); color: var(--text); }
  .btn-danger { background: rgba(239,68,68,0.1); color: var(--danger); border: 1px solid rgba(239,68,68,0.2); }
  .btn-danger:hover { background: rgba(239,68,68,0.2); }
  .btn-success { background: var(--success); color: white; }
  .btn-success:hover { background: #059669; }
  .btn-outline { background: transparent; color: var(--accent); border: 1px solid var(--accent); }
  .btn-outline:hover { background: rgba(59,130,246,0.1); }

  /* MODAL */
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(0,0,0,0.7);
    z-index: 100;
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--surface);
    border: 1px solid var(--border2);
    border-radius: var(--radius);
    width: 100%; max-width: 560px;
    max-height: 85vh;
    overflow-y: auto;
    box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  }
  .modal-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 20px 24px;
    border-bottom: 1px solid var(--border);
    position: sticky; top: 0; background: var(--surface); z-index: 1;
  }
  .modal-title { font-size: 17px; font-weight: 700; }
  .modal-body { padding: 24px; }
  .close-btn {
    width: 32px; height: 32px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius-sm); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; color: var(--text2);
    transition: all 0.15s;
  }
  .close-btn:hover { background: var(--surface3); color: var(--text); }

  /* FORM */
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-full { grid-column: 1 / -1; }
  .form-group { display: flex; flex-direction: column; gap: 6px; }
  .form-label { font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.6px; }
  .form-input {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 10px 14px;
    color: var(--text);
    font-size: 14px;
    font-family: var(--font);
    outline: none;
    transition: border-color 0.2s;
  }
  .form-input:focus { border-color: var(--accent); }
  .form-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }

  /* STATS GRID */
  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
  .stat-box {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  .stat-box:hover { border-color: var(--border2); }
  .stat-box.clickable-filter:hover { border-color: var(--danger); }
  .stat-box.active-filter { border-color: var(--danger); background: rgba(239,68,68,0.05); }
  .stat-num { font-size: 36px; font-weight: 900; font-family: var(--mono); margin-bottom: 4px; }
  .stat-label { font-size: 12px; color: var(--text3); font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; }

  .info-banner {
    padding: 12px 16px;
    border-radius: var(--radius-sm);
    font-size: 13px;
    font-weight: 500;
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 20px;
    background: rgba(59,130,246,0.08);
    border: 1px solid rgba(59,130,246,0.25);
    color: var(--accent);
  }

  .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
  .page-title { font-size: 20px; font-weight: 800; }
  .page-sub { font-size: 13px; color: var(--text3); margin-top: 2px; }

  .loading-spin {
    display: inline-block; width: 18px; height: 18px;
    border: 2px solid var(--border2); border-top-color: var(--accent);
    border-radius: 50%; animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .empty-state {
    text-align: center; padding: 60px 20px; color: var(--text3);
  }
  .empty-icon { font-size: 48px; margin-bottom: 12px; }
  .empty-text { font-size: 16px; font-weight: 600; color: var(--text2); }
  .empty-sub { font-size: 13px; margin-top: 6px; }

  .ecom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
  .tag { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; margin-right: 4px; margin-bottom: 4px; background: var(--surface2); border: 1px solid var(--border); color: var(--text2); }

  .filter-chip {
    padding: 6px 14px; border-radius: 20px;
    border: 1px solid var(--border); cursor: pointer;
    font-size: 12px; font-weight: 600; font-family: var(--font);
    color: var(--text2); background: var(--surface2);
    transition: all 0.15s;
  }
  .filter-chip.active { background: var(--accent); color: white; border-color: var(--accent); }
  .filter-chip:hover:not(.active) { border-color: var(--border2); color: var(--text); }
  .chips-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 20px; }

  .skeleton {
    background: linear-gradient(90deg, var(--surface2) 0%, var(--surface3) 50%, var(--surface2) 100%);
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite;
    border-radius: 6px;
  }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

  .pagination { display: flex; gap: 6px; align-items: center; margin-top: 16px; justify-content: center; }
  .page-btn {
    width: 34px; height: 34px; border-radius: var(--radius-sm);
    border: 1px solid var(--border); background: var(--surface2);
    color: var(--text2); cursor: pointer; font-size: 13px;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s;
  }
  .page-btn.active { background: var(--accent); color: white; border-color: var(--accent); }
  .page-btn:hover:not(.active) { background: var(--surface3); }

  .stars { color: var(--warning); font-size: 12px; letter-spacing: 1px; }
  .stock-bar { height: 4px; background: var(--surface3); border-radius: 2px; margin-top: 8px; }
  .stock-fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, var(--success), #34d399); }
  .stock-fill.low { background: linear-gradient(90deg, var(--danger), #f87171); }
  .stock-fill.mid { background: linear-gradient(90deg, var(--warning), #fbbf24); }

  .progress-row { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .progress-label { font-size: 13px; color: var(--text2); width: 120px; flex-shrink: 0; }
  .progress-bar { flex: 1; height: 8px; background: var(--surface3); border-radius: 4px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 4px; transition: width 0.6s ease; }
  .progress-value { font-size: 12px; font-family: var(--mono); color: var(--text3); width: 40px; text-align: right; }
`;

// ─── ANALYTICS SCREEN ───────────────────────────────────────────────────────
const kpiData = {
  "7 days":    [{ label: "Unique Visitors", value: "14,208", delta: "+8.2%", dir: "up" },
                { label: "Total Pageviews", value: "62,104", delta: "+5.1%", dir: "up" },
                { label: "Bounce Rate", value: "38.7%", delta: "-2.4%", dir: "up" },
                { label: "Avg. Duration", value: "3m 12s", delta: "+11%", dir: "up" }],
  "30 days":   [{ label: "Unique Visitors", value: "58,430", delta: "+12.3%", dir: "up" },
                { label: "Total Pageviews", value: "241,867", delta: "+9.8%", dir: "up" },
                { label: "Bounce Rate", value: "41.2%", delta: "+1.8%", dir: "down" },
                { label: "Avg. Duration", value: "2m 58s", delta: "-3.5%", dir: "down" }],
  "3 months":  [{ label: "Unique Visitors", value: "182,940", delta: "+18.7%", dir: "up" },
                { label: "Total Pageviews", value: "791,230", delta: "+22.1%", dir: "up" },
                { label: "Bounce Rate", value: "39.4%", delta: "-4.1%", dir: "up" },
                { label: "Avg. Duration", value: "3m 04s", delta: "+6.2%", dir: "up" }],
  "12 months": [{ label: "Unique Visitors", value: "724,810", delta: "+31.4%", dir: "up" },
                { label: "Total Pageviews", value: "3.1M", delta: "+28.9%", dir: "up" },
                { label: "Bounce Rate", value: "37.8%", delta: "-8.3%", dir: "up" },
                { label: "Avg. Duration", value: "3m 28s", delta: "+14.7%", dir: "up" }],
};

const chartDataByRange = {
  "7 days":    [{ name:"Mon",v:1400},{ name:"Tue",v:2100},{ name:"Wed",v:1800},{ name:"Thu",v:2600},{ name:"Fri",v:3100},{ name:"Sat",v:2400},{ name:"Sun",v:1900}],
  "30 days":   [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].map(d=>({name:`D${d}`,v:Math.floor(1200+Math.sin(d*0.4)*600+Math.random()*400)})),
  "3 months":  ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep"].map((m,i)=>({name:m,v:Math.floor(18000+i*3200+Math.random()*4000)})),
  "12 months": ["J","F","M","A","M","J","J","A","S","O","N","D"].map((m,i)=>({name:m,v:Math.floor(45000+i*8000+Math.random()*12000)})),
};

const kpiColors = ["blue","cyan","green","orange"];
const kpiIcons = ["👁","📄","↩️","⏱"];

const AnalyticsScreen = () => {
  const { timeRange, setTimeRange, productList, isLoadingProducts } = useApp();
  const [orders, setOrders] = useState([]);
  const [fetchingOrders, setFetchingOrders] = useState(false);

  useEffect(() => {
    setFetchingOrders(true);
    fetch("https://dummyjson.com/products?limit=7")
      .then(r => r.json())
      .then(d => setOrders(d.products || []))
      .finally(() => setFetchingOrders(false));
  }, []);

  const metrics = kpiData[timeRange] || kpiData["30 days"];
  const chartData = chartDataByRange[timeRange] || chartDataByRange["30 days"];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Analytics Overview</div>
          <div className="page-sub">Real-time business intelligence dashboard</div>
        </div>
        <div className="time-filter">
          {["7 days","30 days","3 months","12 months"].map(r => (
            <button key={r} className={`time-btn${timeRange===r?" active":""}`} onClick={()=>setTimeRange(r)}>{r}</button>
          ))}
        </div>
      </div>

      <div className="kpi-grid">
        {metrics.map((m,i) => (
          <div key={m.label} className={`kpi-card ${kpiColors[i]}`}>
            <div className="kpi-icon">{kpiIcons[i]}</div>
            <div className="kpi-label">{m.label}</div>
            <div className="kpi-value">{m.value}</div>
            <div className={`kpi-delta ${m.dir}`}>{m.dir==="up"?"↑":"↓"} {m.delta} vs prev period</div>
          </div>
        ))}
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Visitor Trend</div>
              <div className="chart-sub">Sessions over {timeRange}</div>
            </div>
            <span className="chart-badge">LIVE</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3050" />
              <XAxis dataKey="name" tick={{fill:"#64748b",fontSize:11}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill:"#64748b",fontSize:11}} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}} />
              <Area type="monotone" dataKey="v" stroke="#3b82f6" strokeWidth={2} fill="url(#colorV)" name="Visitors"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Top Categories</div>
              <div className="chart-sub">By product count</div>
            </div>
          </div>
          {isLoadingProducts ? (
            <div style={{padding:"40px",textAlign:"center"}}><div className="loading-spin" style={{width:32,height:32,borderWidth:3}}/></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={
                Object.entries(productList.reduce((acc, p) => {
                  acc[p.category] = (acc[p.category] || 0) + 1;
                  return acc;
                }, {})).slice(0,6).map(([name,v])=>({name:name.replace("'s","").substring(0,10),v}))
              }>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e3050" />
                <XAxis dataKey="name" tick={{fill:"#64748b",fontSize:10}} axisLine={false} tickLine={false} />
                <YAxis tick={{fill:"#64748b",fontSize:11}} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}} />
                <Bar dataKey="v" fill="#6366f1" radius={[4,4,0,0]} name="Products"/>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <div>
            <div className="chart-title">Recent Orders</div>
            <div className="chart-sub">Latest 7 products from API</div>
          </div>
          {fetchingOrders && <div className="loading-spin"/>}
        </div>
        <table>
          <thead>
            <tr>
              <th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && !fetchingOrders ? (
              <tr><td colSpan={6} style={{textAlign:"center",padding:"32px",color:"var(--text3)"}}>No data available</td></tr>
            ) : orders.map(o => (
              <tr key={o.id}>
                <td>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <img src={o.thumbnail} alt="" style={{width:36,height:36,borderRadius:8,objectFit:"cover",background:"var(--surface2)"}} />
                    <div>
                      <div style={{fontWeight:600,color:"var(--text)",fontSize:13,maxWidth:180,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{o.title}</div>
                      <div style={{fontSize:11,color:"var(--text3)"}}>ID #{o.id}</div>
                    </div>
                  </div>
                </td>
                <td><span className="badge badge-category">{o.category}</span></td>
                <td><span style={{fontFamily:"var(--mono)",fontWeight:700,color:"var(--accent)"}}>${o.price}</span></td>
                <td>{o.stock}</td>
                <td><span className="stars">{"★".repeat(Math.round(o.rating||0))}</span> <span style={{fontSize:11,color:"var(--text3)"}}>{o.rating}</span></td>
                <td><span className={`badge ${o.stock>50?"badge-delivered":o.stock>10?"badge-transit":"badge-delayed"}`}>{o.stock>50?"In Stock":o.stock>10?"Low Stock":"Critical"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── PRODUCTS SCREEN ─────────────────────────────────────────────────────────
const ProductsScreen = ({ onEdit, onAdd }) => {
  const { productList, isLoadingProducts, deleteProduct, showNotification } = useApp();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [page, setPage] = useState(1);
  const PER_PAGE = 12;

  useEffect(() => {
    if (!query.trim()) { setResults(null); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`);
        const d = await r.json();
        setResults(d.products || []);
      } catch { showNotification("Search failed", "error"); }
      finally { setSearching(false); }
    }, 400);
    return () => clearTimeout(t);
  }, [query, showNotification]);

  const displayed = results !== null ? results : productList;
  const totalPages = Math.ceil(displayed.length / PER_PAGE);
  const paged = displayed.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const handleDelete = async (id) => {
    try {
      await fetch(`https://dummyjson.com/products/${id}`, { method: "DELETE" });
      deleteProduct(id);
      showNotification(`Product #${id} deleted`);
    } catch { showNotification("Delete failed", "error"); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Product Catalog</div>
          <div className="page-sub">{displayed.length} products loaded from API</div>
        </div>
        <button className="btn btn-primary" onClick={onAdd}>＋ Add Product</button>
      </div>
      <div className="search-bar-wrap">
        <input className="search-input" placeholder="🔍  Search products by name, category..." value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}} />
        {searching && <div className="loading-spin"/>}
        {results !== null && <span style={{fontSize:13,color:"var(--text3)"}}>{results.length} results</span>}
        {query && <button className="btn btn-secondary" onClick={()=>{setQuery("");setResults(null);}}>Clear</button>}
      </div>
      {isLoadingProducts && !productList.length ? (
        <div className="product-grid">
          {Array(8).fill(0).map((_,i)=>(
            <div key={i} className="product-card">
              <div className="skeleton" style={{height:160}}/>
              <div className="product-body">
                <div className="skeleton" style={{height:14,marginBottom:8}}/>
                <div className="skeleton" style={{height:18,width:"60%"}}/>
              </div>
            </div>
          ))}
        </div>
      ) : paged.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div className="empty-text">No products found</div>
          <div className="empty-sub">Try a different search term</div>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {paged.map(p => (
              <div key={p.id} className="product-card">
                <img className="product-img" src={p.thumbnail} alt={p.title} />
                <div className="product-body">
                  <div style={{marginBottom:6}}>
                    <span className="badge badge-category" style={{fontSize:10}}>{p.category}</span>
                  </div>
                  <div className="product-title">{p.title}</div>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:6}}>
                    <div className="product-price">${p.price}</div>
                    <div className="stars" style={{fontSize:11}}>★ {p.rating}</div>
                  </div>
                  <div className="stock-bar">
                    <div className="stock-fill" style={{width:`${Math.min((p.stock/100)*100,100)}%`}} />
                  </div>
                  <div style={{fontSize:11,color:"var(--text3)",marginTop:4}}>{p.stock} in stock</div>
                  <div className="product-actions">
                    <button className="btn btn-primary" style={{flex:1}} onClick={()=>onEdit(p)}>✏️ Edit</button>
                    <button className="btn btn-danger" onClick={()=>handleDelete(p.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {totalPages > 1 && (
            <div className="pagination">
              <button className="page-btn" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>‹</button>
              {Array.from({length:totalPages},(_,i)=>i+1).filter(p=>p===1||p===totalPages||Math.abs(p-page)<=1).reduce((acc,p,i,arr)=>{
                if(i>0&&arr[i-1]!==p-1)acc.push("...");
                acc.push(p); return acc;
              },[]).map((p,i)=>
                p==="..." ? <span key={`e${i}`} style={{padding:"0 4px",color:"var(--text3)"}}>…</span>
                : <button key={p} className={`page-btn${page===p?" active":""}`} onClick={()=>setPage(p)}>{p}</button>
              )}
              <button className="page-btn" onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}>›</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ─── ADD/EDIT PRODUCT MODAL ──────────────────────────────────────────────────
const ProductFormModal = ({ product, onClose }) => {
  const { addProduct, updateProduct, showNotification } = useApp();
  const isEdit = !!product?.id;
  const [form, setForm] = useState({
    title: product?.title || "",
    price: product?.price || "",
    stock: product?.stock || "",
    category: product?.category || "",
    brand: product?.brand || "",
    description: product?.description || "",
    discountPercentage: product?.discountPercentage || "",
    rating: product?.rating || "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    if (!form.title || !form.price) { showNotification("Title and price are required", "error"); return; }
    setLoading(true);
    try {
      let res, data;
      if (isEdit) {
        res = await fetch(`https://dummyjson.com/products/${product.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        data = await res.json();
        updateProduct({ ...product, ...data, ...form });
        showNotification(`Product "${form.title}" updated successfully!`);
      } else {
        res = await fetch("https://dummyjson.com/products/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        data = await res.json();
        addProduct({ ...data, ...form, id: data.id || Date.now(), thumbnail: "https://dummyjson.com/icon/1/150" });
        showNotification(`Product "${form.title}" added to catalog!`);
      }
      onClose();
    } catch { showNotification("API request failed", "error"); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">{isEdit ? `Edit Product #${product.id}` : "Add New Product"}</div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {isEdit && (
            <div style={{marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
              <img src={product.thumbnail} alt="" style={{width:60,height:60,borderRadius:10,objectFit:"cover"}}/>
              <div>
                <div style={{fontWeight:700}}>{product.title}</div>
                <div style={{fontSize:12,color:"var(--text3)"}}>Category: {product.category}</div>
              </div>
            </div>
          )}
          <div className="form-grid">
            <div className="form-group form-full">
              <label className="form-label">Product Title *</label>
              <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Premium Wireless Headphones" />
            </div>
            <div className="form-group">
              <label className="form-label">Price (USD) *</label>
              <input className="form-input" name="price" type="number" value={form.price} onChange={handleChange} placeholder="0.00" />
            </div>
            <div className="form-group">
              <label className="form-label">Stock Qty</label>
              <input className="form-input" name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-input" name="category" value={form.category} onChange={handleChange} placeholder="e.g. electronics" />
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <input className="form-input" name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Sony" />
            </div>
            <div className="form-group">
              <label className="form-label">Discount %</label>
              <input className="form-input" name="discountPercentage" type="number" value={form.discountPercentage} onChange={handleChange} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Rating (0-5)</label>
              <input className="form-input" name="rating" type="number" step="0.1" max="5" value={form.rating} onChange={handleChange} placeholder="4.5" />
            </div>
            <div className="form-group form-full">
              <label className="form-label">Description</label>
              <textarea className="form-input" name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Product description..." style={{resize:"vertical"}}/>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-success" onClick={handleSubmit} disabled={loading}>
              {loading ? <span className="loading-spin"/> : isEdit ? "💾 Save Changes" : "✅ Add Product"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── ADD PRODUCT SCREEN ──────────────────────────────────────────────────────
const AddProductScreen = () => {
  const { addProduct, showNotification } = useApp();
  const [form, setForm] = useState({ title:"", price:"", stock:"", category:"", brand:"", description:"", discountPercentage:"", rating:"" });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const handleChange = e => setForm(f=>({...f,[e.target.name]:e.target.value}));

  const handleSubmit = async () => {
    if (!form.title || !form.price) { showNotification("Title and price are required", "error"); return; }
    setLoading(true);
    try {
      const res = await fetch("https://dummyjson.com/products/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      const newProd = { ...data, ...form, id: data.id || Date.now(), thumbnail: "https://dummyjson.com/icon/1/150" };
      addProduct(newProd);
      setSubmitted(newProd);
      showNotification(`"${form.title}" added to global product list!`);
      setForm({ title:"", price:"", stock:"", category:"", brand:"", description:"", discountPercentage:"", rating:"" });
    } catch { showNotification("Failed to add product", "error"); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Add New Product</div>
          <div className="page-sub">POST → dummyjson.com/products/add · Updates global product state</div>
        </div>
      </div>
      {submitted && (
        <div className="info-banner" style={{background:"rgba(16,185,129,0.08)",borderColor:"rgba(16,185,129,0.25)",color:"var(--success)",marginBottom:24}}>
          ✅ Last added: <strong>"{submitted.title}"</strong> — API ID: #{submitted.id} — Now in global product list
        </div>
      )}
      <div className="chart-card" style={{maxWidth:700}}>
        <div className="chart-title" style={{marginBottom:20}}>Product Details</div>
        <div className="form-grid">
          <div className="form-group form-full">
            <label className="form-label">Product Title *</label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Bluetooth Speaker Pro X" />
          </div>
          <div className="form-group">
            <label className="form-label">Price (USD) *</label>
            <input className="form-input" name="price" type="number" value={form.price} onChange={handleChange} placeholder="29.99" />
          </div>
          <div className="form-group">
            <label className="form-label">Stock Quantity</label>
            <input className="form-input" name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="100" />
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <input className="form-input" name="category" value={form.category} onChange={handleChange} placeholder="electronics" />
          </div>
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input className="form-input" name="brand" value={form.brand} onChange={handleChange} placeholder="BrandName" />
          </div>
          <div className="form-group">
            <label className="form-label">Discount %</label>
            <input className="form-input" name="discountPercentage" type="number" value={form.discountPercentage} onChange={handleChange} placeholder="0" />
          </div>
          <div className="form-group">
            <label className="form-label">Rating (0–5)</label>
            <input className="form-input" name="rating" type="number" step="0.1" max="5" value={form.rating} onChange={handleChange} placeholder="4.5" />
          </div>
          <div className="form-group form-full">
            <label className="form-label">Description</label>
            <textarea className="form-input" name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Describe your product..." style={{resize:"vertical"}}/>
          </div>
        </div>
        <div className="form-actions" style={{marginTop:20}}>
          <button className="btn btn-secondary" onClick={()=>setForm({title:"",price:"",stock:"",category:"",brand:"",description:"",discountPercentage:"",rating:""})}>Reset</button>
          <button className="btn btn-success" style={{minWidth:160}} onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="loading-spin"/>  Submitting…</> : "✅ Add to Catalog"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── ECOMMERCE SCREEN ────────────────────────────────────────────────────────
const DEVICE_DATA = [
  { name: "Desktop", value: 52, color: "#3b82f6" },
  { name: "Mobile", value: 35, color: "#6366f1" },
  { name: "Tablet", value: 13, color: "#22d3ee" },
];

const EcommerceScreen = () => {
  const { timeRange, productList, isLoadingProducts } = useApp();

  const categoryStats = Object.entries(
    productList.reduce((acc, p) => {
      if (!acc[p.category]) acc[p.category] = { count: 0, totalValue: 0, totalStock: 0 };
      acc[p.category].count += 1;
      acc[p.category].totalValue += p.price * (p.stock || 0);
      acc[p.category].totalStock += (p.stock || 0);
      return acc;
    }, {})
  ).map(([name, d]) => ({ name, ...d }))
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 8);

  const maxVal = categoryStats.reduce((m, c) => Math.max(m, c.totalValue), 1);

  const totalRevenue = productList.reduce((s, p) => s + p.price * (p.stock || 0), 0);
  const avgPrice = productList.length ? (productList.reduce((s, p) => s + p.price, 0) / productList.length).toFixed(2) : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">E-Commerce Insights</div>
          <div className="page-sub">Powered by global product state · Context-bound time filter</div>
        </div>
        <span className="chart-badge">CONTEXT: {timeRange}</span>
      </div>

      <div className="info-banner">
        📊 Display optimized for last <strong>{timeRange}</strong> — Metrics and charts reflect the selected time window
      </div>

      <div className="kpi-grid" style={{marginBottom:24}}>
        <div className="kpi-card blue">
          <div className="kpi-label">Catalog Size</div>
          <div className="kpi-value">{productList.length}</div>
          <div className="kpi-delta up">↑ products loaded</div>
        </div>
        <div className="kpi-card cyan">
          <div className="kpi-label">Total Inventory Value</div>
          <div className="kpi-value">${(totalRevenue/1000).toFixed(0)}K</div>
          <div className="kpi-delta up">↑ across all categories</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Avg. Product Price</div>
          <div className="kpi-value">${avgPrice}</div>
          <div className="kpi-delta up">↑ catalog average</div>
        </div>
        <div className="kpi-card orange">
          <div className="kpi-label">Categories</div>
          <div className="kpi-value">{categoryStats.length}</div>
          <div className="kpi-delta up">↑ unique categories</div>
        </div>
      </div>

      <div className="ecom-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Device Segmentation</div>
              <div className="chart-sub">Sessions by device type · {timeRange}</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={DEVICE_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {DEVICE_DATA.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}} formatter={(v)=>[`${v}%`,"Share"]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:8}}>
            {DEVICE_DATA.map(d=>(
              <div key={d.name} style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:d.color}}/>
                <span style={{color:"var(--text2)"}}>{d.name}</span>
                <span style={{fontFamily:"var(--mono)",fontWeight:700,color:"var(--text)"}}>{d.value}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Category Performance</div>
              <div className="chart-sub">Inventory value by category</div>
            </div>
          </div>
          {isLoadingProducts ? (
            <div style={{textAlign:"center",padding:40}}><div className="loading-spin" style={{width:32,height:32,borderWidth:3}}/></div>
          ) : (
            <div style={{marginTop:8}}>
              {categoryStats.map(c => (
                <div key={c.name} className="progress-row">
                  <div className="progress-label" style={{textTransform:"capitalize",fontSize:12}}>{c.name.substring(0,14)}</div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width:`${(c.totalValue/maxVal)*100}%`,background:"linear-gradient(90deg,#3b82f6,#6366f1)"}}/>
                  </div>
                  <div className="progress-value">${(c.totalValue/1000).toFixed(0)}K</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-header">
          <div className="chart-title">Category Inventory Breakdown</div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={categoryStats.slice(0,7)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3050" />
            <XAxis dataKey="name" tick={{fill:"#64748b",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>v.substring(0,8)}/>
            <YAxis tick={{fill:"#64748b",fontSize:10}} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}} />
            <Bar dataKey="totalStock" fill="#22d3ee" radius={[4,4,0,0]} name="Total Stock" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── LOGISTICS SCREEN ────────────────────────────────────────────────────────
const LogisticsScreen = () => {
  const { logisticFilter, setLogisticFilter } = useApp();

  const filtered = logisticFilter === "All"
    ? LOGISTICS_DATA
    : LOGISTICS_DATA.filter(s => s.status === logisticFilter);

  const counts = {
    All: LOGISTICS_DATA.length,
    Delivered: LOGISTICS_DATA.filter(s=>s.status==="Delivered").length,
    "In Transit": LOGISTICS_DATA.filter(s=>s.status==="In Transit").length,
    Delayed: LOGISTICS_DATA.filter(s=>s.status==="Delayed").length,
  };

  const getBadge = (status) => {
    if (status==="Delivered") return "badge-delivered";
    if (status==="In Transit") return "badge-transit";
    return "badge-delayed";
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Logistics & Shipments</div>
          <div className="page-sub">Real-time tracking matrix · Click Delayed to activate filter</div>
        </div>
        {logisticFilter !== "All" && (
          <button className="btn btn-secondary" onClick={()=>setLogisticFilter("All")}>✕ Clear Filter</button>
        )}
      </div>

      <div className="stats-row" style={{marginBottom:24}}>
        <div
          className={`stat-box${logisticFilter==="Delivered"?" active-filter":""}`}
          style={{borderColor:"var(--success)"}}
          onClick={()=>setLogisticFilter(logisticFilter==="Delivered"?"All":"Delivered")}
        >
          <div className="stat-num" style={{color:"var(--success)"}}>{counts.Delivered}</div>
          <div className="stat-label">Delivered</div>
        </div>
        <div
          className={`stat-box${logisticFilter==="In Transit"?" active-filter":""}`}
          style={{borderColor:logisticFilter==="In Transit"?"var(--accent)":"var(--border)",cursor:"pointer"}}
          onClick={()=>setLogisticFilter(logisticFilter==="In Transit"?"All":"In Transit")}
        >
          <div className="stat-num" style={{color:"var(--accent)"}}>{counts["In Transit"]}</div>
          <div className="stat-label">In Transit</div>
        </div>
        <div
          className={`stat-box clickable-filter${logisticFilter==="Delayed"?" active-filter":""}`}
          style={{borderColor:logisticFilter==="Delayed"?"var(--danger)":"var(--border)",cursor:"pointer"}}
          onClick={()=>setLogisticFilter(logisticFilter==="Delayed"?"All":"Delayed")}
        >
          <div className="stat-num" style={{color:"var(--danger)"}}>{counts.Delayed}</div>
          <div className="stat-label">Delayed ⚠️</div>
          {logisticFilter!=="Delayed" && <div style={{fontSize:10,color:"var(--text3)",marginTop:4}}>Click to filter</div>}
        </div>
      </div>

      {logisticFilter !== "All" && (
        <div className="info-banner" style={{background:"rgba(239,68,68,0.05)",borderColor:"rgba(239,68,68,0.25)",color:"var(--danger)"}}>
          🔍 Filter active: showing <strong>{logisticFilter}</strong> shipments only ({filtered.length} of {LOGISTICS_DATA.length} total)
        </div>
      )}

      <div className="chips-row">
        {["All","Delivered","In Transit","Delayed"].map(f=>(
          <button key={f} className={`filter-chip${logisticFilter===f?" active":""}`} onClick={()=>setLogisticFilter(f)}>
            {f} <span style={{opacity:0.7,marginLeft:2}}>({counts[f]})</span>
          </button>
        ))}
      </div>

      <div className="table-card">
        <div className="table-header">
          <div>
            <div className="chart-title">Shipment Tracking Matrix</div>
            <div className="chart-sub">{filtered.length} shipments · Hardcoded logistics data</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Shipment ID</th><th>Origin</th><th>Destination</th><th>Carrier</th><th>Weight</th><th>ETA</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id}>
                <td><span style={{fontFamily:"var(--mono)",fontWeight:700,color:"var(--text)"}}>{s.id}</span></td>
                <td>{s.origin}</td>
                <td>{s.destination}</td>
                <td><span style={{fontWeight:600,color:"var(--text)"}}>{s.carrier}</span></td>
                <td><span style={{fontFamily:"var(--mono)"}}>{s.weight}</span></td>
                <td style={{fontFamily:"var(--mono)",fontSize:12}}>{s.eta}</td>
                <td><span className={`badge ${getBadge(s.status)}`}>
                  {s.status==="Delivered"?"✓":s.status==="In Transit"?"⟳":"⚠"} {s.status}
                </span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Carrier Distribution</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={
              Object.entries(LOGISTICS_DATA.reduce((a,s)=>{a[s.carrier]=(a[s.carrier]||0)+1;return a},{}))
                .map(([name,v])=>({name,v}))
            }>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e3050"/>
              <XAxis dataKey="name" tick={{fill:"#64748b",fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:"#64748b",fontSize:11}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}}/>
              <Bar dataKey="v" fill="#6366f1" radius={[4,4,0,0]} name="Shipments"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Status Overview</div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={[
                {name:"Delivered",value:counts.Delivered,color:"#10b981"},
                {name:"In Transit",value:counts["In Transit"],color:"#3b82f6"},
                {name:"Delayed",value:counts.Delayed,color:"#ef4444"},
              ]} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value">
                {[{c:"#10b981"},{c:"#3b82f6"},{c:"#ef4444"}].map((d,i)=><Cell key={i} fill={d.c}/>)}
              </Pie>
              <Tooltip contentStyle={{background:"#111827",border:"1px solid #1e3050",borderRadius:"8px",color:"#f1f5f9"}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// ─── APP SHELL ───────────────────────────────────────────────────────────────
const navItems = [
  { id:"analytics", label:"Analytics", icon:"📊", badge:null },
  { id:"products",  label:"Products",  icon:"📦", badge:null },
  { id:"add",       label:"Add Product", icon:"➕", badge:null },
  { id:"ecommerce", label:"E-Commerce",  icon:"🛒", badge:null },
  { id:"logistics", label:"Logistics",   icon:"🚚", badge:"3" },
];

const pageTitles = {
  analytics: "Analytics Dashboard",
  products:  "Product Catalog",
  add:       "Add Product",
  ecommerce: "E-Commerce Insights",
  logistics: "Logistics & Shipping",
};

const Shell = () => {
  const { currentPage, setCurrentPage, notification, productList } = useApp();
  const [editProduct, setEditProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleEdit = (p) => { setEditProduct(p); setShowModal(true); };
  const handleAdd  = ()  => { setCurrentPage("add"); };
  const closeModal = ()  => { setShowModal(false); setEditProduct(null); };

  // Update badge for products
  const navWithBadge = navItems.map(n =>
    n.id==="products" ? {...n, badge: productList.length ? String(productList.length) : null} : n
  );

  return (
    <>
      <style>{CSS}</style>
      {notification && (
        <div className={`notif-bar notif-${notification.type}`}>
          {notification.type==="success"?"✓":notification.type==="error"?"✕":"ℹ"} {notification.msg}
        </div>
      )}
      <div className="app-shell">
        <nav className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">
              <div className="logo-icon">⚡</div>
              <div>
                <div className="logo-text">NexusIQ</div>
                <div className="logo-sub">Enterprise Suite</div>
              </div>
            </div>
          </div>
          <div className="nav-section">
            <div className="nav-label">Navigation</div>
            {navWithBadge.map(n => (
              <div key={n.id} className={`nav-item${currentPage===n.id?" active":""}`} onClick={()=>setCurrentPage(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
                {n.badge && <span className="nav-badge">{n.badge}</span>}
              </div>
            ))}
          </div>
          <div className="sidebar-footer">
            <div className="user-card">
              <div className="user-avatar">AD</div>
              <div>
                <div className="user-name">Admin User</div>
                <div className="user-role">Enterprise Plan</div>
              </div>
            </div>
          </div>
        </nav>
        <div className="main">
          <header className="topbar">
            <div className="topbar-title">{pageTitles[currentPage]}</div>
            <span className="topbar-sub">NexusIQ Enterprise · June 2026</span>
          </header>
          <div className="content">
            {currentPage==="analytics" && <AnalyticsScreen/>}
            {currentPage==="products"  && <ProductsScreen onEdit={handleEdit} onAdd={handleAdd}/>}
            {currentPage==="add"       && <AddProductScreen/>}
            {currentPage==="ecommerce" && <EcommerceScreen/>}
            {currentPage==="logistics" && <LogisticsScreen/>}
          </div>
        </div>
      </div>
      {showModal && <ProductFormModal product={editProduct} onClose={closeModal}/>}
    </>
  );
};

// ─── ROOT ────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
