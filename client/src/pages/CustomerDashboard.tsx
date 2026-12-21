import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock3, Coffee, ShoppingBag, Wallet } from "lucide-react";
import { useAuth } from "../auth";
import { api } from "../services/api";
import type { Order, PageResult, Product } from "../types";

type Overview = { products: number; orders: number; active: number; totalSpent: number; recent: Order[] };

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api<PageResult<Product>>("/products?available=true&limit=1&page=1"),
      api<PageResult<Order>>("/orders?limit=5&page=1"),
      api<PageResult<Order>>("/orders?status=PENDING&limit=1&page=1"),
      api<PageResult<Order>>("/orders?status=PREPARING&limit=1&page=1"),
      api<PageResult<Order>>("/orders?status=READY&limit=1&page=1"),
      api<{ totalSpent: number }>("/orders/summary"),
    ]).then(([products, orders, pending, preparing, ready, summary]) => {
      setOverview({
        products: products.pagination.total,
        orders: orders.pagination.total,
        active: pending.pagination.total + preparing.pagination.total + ready.pagination.total,
        totalSpent: summary.totalSpent,
        recent: orders.data,
      });
    }).catch(reason => setError((reason as Error).message));
  }, []);

  return <>
    <div className="page-heading"><div><span className="eyebrow">CUSTOMER OVERVIEW</span><h1>Welcome back, {user?.name.split(" ")[0]}!</h1><p>Your coffee break starts here. Browse the menu or check an order.</p></div><Link className="primary-btn" to="/orders/new"><Coffee size={17}/> Place an order</Link></div>
    {error && <div className="alert">{error}</div>}
    {!overview && !error ? <p className="muted">Loading your overview…</p> : overview && <>
      <div className="stats-grid">
        <article className="stat-card"><div className="stat-icon"><Coffee/></div><p>Available drinks</p><strong>{overview.products}</strong></article>
        <article className="stat-card"><div className="stat-icon"><ShoppingBag/></div><p>Your preorders</p><strong>{overview.orders}</strong></article>
        <article className="stat-card"><div className="stat-icon"><Clock3/></div><p>In progress</p><strong>{overview.active}</strong></article>
        <article className="stat-card"><div className="stat-icon"><Wallet/></div><p>Total spent</p><strong>₱{overview.totalSpent.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong><small className="stat-note">Completed orders</small></article>
      </div>
      <article className="panel"><div className="panel-head"><div><h3>Recent orders</h3><p>Your latest Brewpoint preorders</p></div><Link className="dashboard-link" to="/my-orders">View all <ArrowRight size={15}/></Link></div>
        {overview.recent.length === 0 ? <div className="empty">No preorders yet. Browse the menu and order your first coffee.</div> : <div className="table-wrap"><table><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Placed</th><th>Status</th></tr></thead><tbody>{overview.recent.map(order => <tr key={order.id}><td>{order.orderNumber}</td><td>{order.items.map(item => `${item.product.name} × ${item.quantity}`).join(", ")}</td><td>₱{Number(order.total).toFixed(2)}</td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td><span className={`status ${order.status.toLowerCase()}`}>{order.status}</span></td></tr>)}</tbody></table></div>}
      </article>
      <div className="customer-shortcuts"><Link className="panel" to="/menu"><Coffee/><span><b>Browse the coffee menu</b><small>See available drinks and prices</small></span><ArrowRight/></Link><Link className="panel" to="/my-orders"><ShoppingBag/><span><b>View your order history</b><small>Check order statuses and details</small></span><ArrowRight/></Link></div>
    </>}
  </>;
}
