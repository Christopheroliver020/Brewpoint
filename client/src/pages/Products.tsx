import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Trash2, Edit } from "lucide-react";
import { api } from "../services/api";
import ConfirmButton from "../components/ConfirmButton";
import Pagination from "../components/Pagination";
import type { PageResult, Product } from "../types";

export default function Products() {
  const [result, setResult] = useState<PageResult<Product> | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  async function load(nextPage = page, searchTerm = search) {
    setLoading(true);
    try {
      const response = await api<PageResult<Product>>(`/products?search=${encodeURIComponent(searchTerm)}&page=${nextPage}&limit=10`);
      if (response.data.length === 0 && nextPage > 1 && nextPage > response.pagination.totalPages) {
        setPage(response.pagination.totalPages);
        await load(response.pagination.totalPages, searchTerm);
        return;
      }
      setResult(response); setPage(nextPage); setError("");
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(1); }, []);

  async function remove(id: number) {
    try { await api<void>(`/products/${id}`, { method: "DELETE" }); await load(page); }
    catch (e) { setError((e as Error).message); }
  }

  return <><div className="page-heading"><div><span className="eyebrow">MENU CATALOG</span><h1>Coffee menu</h1><p>Manage the drinks and products offered by Brewpoint.</p></div><Link className="primary-btn" to="/products/new"><Plus size={18}/> Add product</Link></div>
    <div className="toolbar"><div className="search"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && void load(1, search)} placeholder="Search products…"/></div><button className="secondary-btn" onClick={() => void load(1, search)}>Search</button></div>
    {error && <div className="alert">{error}</div>}
    {loading ? <p className="muted">Loading products…</p> : !result?.data.length ? <div className="empty panel">No products found.</div> : <><div className="panel table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Size</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead><tbody>{result.data.map(p => <tr key={p.id}><td><strong>{p.name}</strong><small className="subtext">{p.description}</small></td><td>{p.category}</td><td>{p.size}</td><td>₱{Number(p.price).toFixed(2)}</td><td><span className={`status ${p.isAvailable ? "ready" : "cancelled"}`}>{p.isAvailable ? "Available" : "Unavailable"}</span></td><td><div className="actions"><Link to={`/products/${p.id}/edit`} aria-label="Edit"><Edit size={17}/></Link><ConfirmButton className="text-action" ariaLabel={`Delete ${p.name}`} title="Delete menu product?" message={`Delete ${p.name}? This cannot be undone.`} confirmLabel="Delete product" danger onConfirm={() => remove(p.id)}><Trash2 size={17}/></ConfirmButton></div></td></tr>)}</tbody></table></div><Pagination pagination={result.pagination} onPageChange={next => void load(next)}/></>}
  </>;
}
