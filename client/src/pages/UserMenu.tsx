import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, assetUrl } from "../services/api";
import Pagination from "../components/Pagination";
import type { Product, PageResult } from "../types";

export default function UserMenu() {
  const [result, setResult] = useState<PageResult<Product> | null>(null);
  const [error, setError] = useState("");
  async function load(nextPage: number) {
    try { setResult(await api<PageResult<Product>>(`/products?available=true&limit=9&page=${nextPage}`)); setError(""); }
    catch (e) { setError((e as Error).message); }
  }
  useEffect(() => { void load(1); }, []);
  const data = result?.data ?? [];

  return <><div className="page-heading"><div><span className="eyebrow">FRESHLY MADE</span><h1>Our coffee menu</h1><p>Browse available drinks and place a preorder.</p></div><Link className="primary-btn" to="/orders/new">Preorder now</Link></div>
    {error && <div className="alert">{error}</div>}
    <div className="menu-grid">{data.map(p => <article className="panel menu-card" key={p.id}><div className="menu-art">{p.imageUrl ? <img src={assetUrl(p.imageUrl)} alt={p.name}/> : <span>☕</span>}</div><span className="eyebrow">{p.category}</span><h3>{p.name}</h3><p>{p.description}</p><div className="menu-price">₱{Number(p.price).toFixed(2)} <small>{p.size}</small></div></article>)}</div>
    {!data.length && !error && <p className="muted">No menu items are currently available.</p>}
    {result && <Pagination pagination={result.pagination} onPageChange={next => void load(next)}/>}
  </>;
}
