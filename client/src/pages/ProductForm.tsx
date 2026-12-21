import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, assetUrl } from "../services/api";
import type { Product } from "../types";

const blank = { name: "", description: "", category: "Hot Coffee", size: "Regular", price: "", imageUrl: "", isAvailable: true };

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read that image."));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

export default function ProductForm() {
  const { id } = useParams();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [imageData, setImageData] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (edit) api<Product>(`/products/${id}`).then(product => {
      const imageUrl = product.imageUrl ?? "";
      setForm({ name: product.name, description: product.description ?? "", category: product.category, size: product.size, price: String(product.price), imageUrl, isAvailable: product.isAvailable });
      setImagePreview(imageUrl);
    }).catch(e => setError(e.message));
  }, [id, edit]);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm(current => ({ ...current, [name]: name === "isAvailable" ? (e.target as HTMLInputElement).checked : value }));
    if (name === "imageUrl") { setImageData(""); setImagePreview(value); }
  }

  async function chooseImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { setError("Choose a PNG, JPG, WEBP, or GIF image."); e.target.value = ""; return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image files must be smaller than 5 MB."); e.target.value = ""; return; }
    try { const data = await readImage(file); setImageData(data); setImagePreview(data); setError(""); }
    catch (e) { setError((e as Error).message); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (form.name.trim().length < 2 || Number(form.price) <= 0 || !form.category) { setError("Enter a product name (at least 2 characters), category, and positive price."); return; }
    setSaving(true);
    try {
      await api(`/products${edit ? `/${id}` : ""}`, { method: edit ? "PUT" : "POST", body: JSON.stringify({ ...form, price: Number(form.price), ...(imageData ? { imageData } : {}) }) });
      navigate("/products");
    } catch (e) { setError((e as Error).message); }
    finally { setSaving(false); }
  }

  return <><div className="page-heading"><div><span className="eyebrow">MENU CATALOG</span><h1>{edit ? "Edit product" : "Add product"}</h1><p>Enter the product information below.</p></div></div>
    <form className="panel form-panel" onSubmit={submit}>
      {error && <div className="alert">{error}</div>}
      <label>Product name<input name="name" value={form.name} onChange={change} required minLength={2} maxLength={100}/></label>
      <label>Description<textarea name="description" value={form.description} onChange={change} maxLength={500}/></label>
      <div className="form-grid">
        <label>Category<select name="category" value={form.category} onChange={change}><option>Hot Coffee</option><option>Iced Coffee</option><option>Non-Coffee</option><option>Pastries</option></select></label>
        <label>Size<select name="size" value={form.size} onChange={change}><option>Regular</option><option>Large</option><option>Small</option></select></label>
        <label>Price (PHP)<input type="number" name="price" value={form.price} onChange={change} min="0.01" step="0.01" required/></label>
        <label>Image URL (optional)<input name="imageUrl" value={form.imageUrl} onChange={change} type="text" placeholder="https://example.com/coffee.jpg"/></label>
      </div>
      <label>Or choose an image from your computer<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={chooseImage}/><small className="muted">PNG, JPG, WEBP, or GIF. Maximum 5 MB.</small></label>
      {imagePreview && <div className="image-preview"><img src={assetUrl(imagePreview)} alt="Product image preview"/><button type="button" className="secondary-btn" onClick={() => { setImageData(""); setImagePreview(""); setForm(current => ({ ...current, imageUrl: "" })); }}>Remove image</button></div>}
      <label className="check-label"><input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={change}/> Available for ordering</label>
      <div className="form-actions"><Link className="secondary-btn" to="/products">Cancel</Link><button className="primary-btn" disabled={saving}>{saving ? "Saving…" : edit ? "Save changes" : "Create product"}</button></div>
    </form>
  </>;
}
