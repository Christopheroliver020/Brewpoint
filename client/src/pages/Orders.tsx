import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import ConfirmButton from "../components/ConfirmButton";
import Pagination from "../components/Pagination";
import type { Order, PageResult } from "../types";

export default function Orders() {
  const [result, setResult] = useState<PageResult<Order> | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function load(nextPage = page, nextStatus = status) {
    setLoading(true);
    try {
      const response = await api<PageResult<Order>>(`/orders?limit=10&page=${nextPage}${nextStatus ? `&status=${nextStatus}` : ""}`);
      if (!response.data.length && nextPage > 1 && nextPage > response.pagination.totalPages) { setPage(response.pagination.totalPages); await load(response.pagination.totalPages, nextStatus); return; }
      setResult(response); setPage(nextPage); setError("");
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }
  useEffect(() => { void load(1, status); }, [status]);
  async function update(id: number, next: string) {
    try { await api(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) }); await load(); }
    catch (e) { setError((e as Error).message); }
  }
  async function remove(id: number) {
    try { await api<void>(`/orders/${id}`, { method: "DELETE" }); await load(); }
    catch (e) { setError((e as Error).message); }
  }
  return <><div className="page-heading"><div><span className="eyebrow">TRANSACTIONS</span><h1>Orders</h1><p>Track and update customer orders.</p></div><Link className="primary-btn" to="/orders/new">+ New order</Link></div>
    <div className="toolbar"><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{["PENDING", "PREPARING", "READY", "COMPLETED", "CANCELLED"].map(s => <option key={s}>{s}</option>)}</select></div>
    {error && <div className="alert">{error}</div>}
    {loading ? <p className="muted">Loading orders…</p> : !result?.data.length ? <div className="empty panel">No orders match this filter.</div> : <><div className="panel table-wrap"><table><thead><tr><th>Order number</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Update</th><th>Delete</th></tr></thead><tbody>{result.data.map(o => <tr key={o.id}><td>{o.orderNumber}</td><td>{o.customerName}</td><td>{o.items.map(i => `${i.product.name} × ${i.quantity}`).join(", ")}</td><td>₱{Number(o.total).toFixed(2)}</td><td>{new Date(o.createdAt).toLocaleString()}</td><td><span className={`status ${o.status.toLowerCase()}`}>{o.status}</span></td><td><select value={o.status} onChange={e => void update(o.id, e.target.value)}>{["PENDING", "PREPARING", "READY", "COMPLETED", "CANCELLED"].map(s => <option key={s}>{s}</option>)}</select></td><td><ConfirmButton className="text-action" title="Delete order?" message={`Delete order ${o.orderNumber} and its order items? This cannot be undone.`} confirmLabel="Delete order" danger onConfirm={() => remove(o.id)}>Delete</ConfirmButton></td></tr>)}</tbody></table></div><Pagination pagination={result.pagination} onPageChange={next => void load(next)}/></>}
  </>;
}
