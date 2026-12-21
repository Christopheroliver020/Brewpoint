import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import Pagination from "../components/Pagination";
import type { Order, PageResult } from "../types";

export default function MyOrders() {
  const [result, setResult] = useState<PageResult<Order> | null>(null);
  const [error, setError] = useState("");
  async function load(page: number) {
    try { setResult(await api<PageResult<Order>>(`/orders?limit=10&page=${page}`)); setError(""); }
    catch (e) { setError((e as Error).message); }
  }
  useEffect(() => { void load(1); }, []);
  const data = result?.data ?? [];
  return <><div className="page-heading"><div><span className="eyebrow">ORDER HISTORY</span><h1>My orders</h1><p>Review your recent preorders.</p></div><Link className="primary-btn" to="/orders/new">Place an order</Link></div>
    {error && <div className="alert">{error}</div>}
    {!data.length && !error ? <div className="panel empty">You have not placed any orders yet.</div> : <><div className="panel table-wrap"><table><thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Placed</th><th>Status</th></tr></thead><tbody>{data.map(o => <tr key={o.id}><td>{o.orderNumber}</td><td>{o.items.map(i => `${i.product.name} × ${i.quantity}`).join(", ")}</td><td>₱{Number(o.total).toFixed(2)}</td><td>{new Date(o.createdAt).toLocaleString()}</td><td><span className={`status ${o.status.toLowerCase()}`}>{o.status}</span></td></tr>)}</tbody></table></div>{result && <Pagination pagination={result.pagination} onPageChange={page => void load(page)}/>}</>}
  </>;
}
