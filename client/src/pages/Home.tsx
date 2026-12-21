import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Clock3, MapPin, ShoppingBag } from "lucide-react";
import { useAuth } from "../auth";
import { api, assetUrl } from "../services/api";
import type { PageResult, Product } from "../types";

export default function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { api<PageResult<Product>>("/products?available=true&limit=3").then(result => setProducts(result.data)).catch(() => setProducts([])); }, []);
  const destination = user?.role === "ADMIN" ? "/admin" : "/customer";

  return <main className="home-page">
    <header className="home-nav">
      <Link className="home-brand" to="/"><span className="home-brand-icon"><Coffee size={22}/></span><span>BREWPOINT<small>COFFEE · COMMUNITY · COMFORT</small></span></Link>
      <nav><a href="#menu">Our menu</a><a href="#about">Our story</a></nav>
      <div className="home-nav-actions">{user ? <Link className="home-nav-link" to={destination}>My Brewpoint <ArrowRight size={16}/></Link> : <><Link className="home-nav-link" to="/login">Sign in</Link><Link className="primary-btn" to="/register">Join us</Link></>}</div>
    </header>

    <section className="home-hero">
      <div className="home-hero-copy"><span className="eyebrow">YOUR NEIGHBORHOOD COFFEE SPOT</span><h1>Good coffee.<br/><em>Good days.</em></h1><p>Take a little pause, find your favorite cup, and let us make your day a bit brighter.</p><div className="home-hero-actions">{user ? <Link className="primary-btn" to={destination}>Explore Brewpoint <ArrowRight size={17}/></Link> : <><Link className="primary-btn" to="/register">Get started <ArrowRight size={17}/></Link><Link className="home-text-link" to="/login">I already have an account</Link></>}</div><div className="home-details"><span><Clock3 size={16}/> Freshly made daily</span><span><MapPin size={16}/> Your local coffee stop</span></div></div>
      <div className="home-hero-art" aria-label="A freshly poured cup of coffee"><div className="home-art-glow"/><div className="home-coffee-cup"><Coffee size={88} strokeWidth={1.1}/></div><span className="home-art-note">made for your moment</span><span className="home-art-bean bean-one">✳</span><span className="home-art-bean bean-two">✳</span></div>
    </section>

    <section className="home-menu-section" id="menu"><div className="home-section-heading"><div><span className="eyebrow">A LITTLE SOMETHING FOR EVERYONE</span><h2>Made fresh. Made for you.</h2></div>{user && <Link className="home-text-link" to={destination}>See all <ArrowRight size={16}/></Link>}</div>
      {products.length ? <div className="home-featured-grid">{products.map(product => <article className="home-featured-card" key={product.id}><div className="home-featured-image">{product.imageUrl ? <img src={assetUrl(product.imageUrl)} alt={product.name}/> : <Coffee size={42}/>}</div><div className="home-featured-info"><span className="eyebrow">{product.category}</span><h3>{product.name}</h3><p>{product.description || "A Brewpoint favorite, prepared fresh to order."}</p><strong>₱{Number(product.price).toFixed(2)}</strong></div></article>)}</div> : <div className="home-menu-empty"><Coffee size={22}/><span>Fresh favorites are being prepared. Check back soon.</span></div>}
    </section>

    <section className="home-about" id="about"><div className="home-about-icon"><ShoppingBag size={27}/></div><div><span className="eyebrow">A BETTER COFFEE BREAK</span><h2>Your favorite, ready when you are.</h2><p>Browse the menu, place a preorder, and make your next coffee break an easy one.</p></div><Link className="primary-btn" to={user ? destination : "/register"}>{user ? "Browse the menu" : "Create your account"}<ArrowRight size={17}/></Link></section>
    <footer className="home-footer"><Link className="home-brand" to="/"><span className="home-brand-icon"><Coffee size={18}/></span><span>BREWPOINT</span></Link><span>Good coffee, shared every day.</span><div><Link to="/login">Sign in</Link><Link to="/register">Create account</Link></div></footer>
  </main>;
}
