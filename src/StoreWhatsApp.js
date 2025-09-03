import React, { useEffect, useMemo, useState } from "react";
import { categories, products } from "./data.js/data";
import { formatBRL } from "./helpers/helpers";
import  SearchBar  from './components/header';

// ================= CONFIGURAÇÕES =================
const WHATSAPP_NUMBER = "5581981913919"; 
const RESTAURANT_NAME = "Mr Burguer";


const encodeWhatsAppMessage = (message) =>
  encodeURIComponent(message).replace(/%20/g, "+");

// ================= COMPONENTE PRINCIPAL =================
export default function StoreWhatsApp() {
  const [activeCategory, setActiveCategory] = useState(categories[0].id);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [note, setNote] = useState("");
  const [table, setTable] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  
  const toggleCart = () => setCartOpen(prev => !prev);

  useEffect(() => {
    const saved = localStorage.getItem("mvp-cart-v1");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => { localStorage.setItem("mvp-cart-v1", JSON.stringify(cart)); }, [cart]);

  const productsFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.categoryId === activeCategory &&
        (q.length === 0 || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q))
    );
  }, [activeCategory, query]);

  const addToCart = (productId) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (!existing) return [...prev, { productId, qty: 1 }];
      return prev.map((i) => i.productId === productId ? { ...i, qty: Math.min(i.qty + 1, 99) } : i);
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const cartDetailed = useMemo(() =>
    cart.map((ci) => ({
      item: ci,
      product: products.find((p) => p.id === ci.productId),
    })).filter(x => x.product),
    [cart]
  );

  const cartSubtotal = useMemo(() => cartDetailed.reduce((acc, x) => acc + x.product.price * x.item.qty, 0), [cartDetailed]);

  const buildWhatsAppMessage = () => {
    const lines = [];
    lines.push(`Olá, ${RESTAURANT_NAME}! Gostaria de fazer um pedido.`);
    if (customerName) lines.push(`Nome: ${customerName}`);
    if (table) lines.push(`Mesa: ${table}`);
    lines.push("");
    lines.push("Itens:");
    cartDetailed.forEach(({ item, product }) => {
      lines.push(`${item.qty}x ${product.name} - ${formatBRL(product.price)}`);
    });
    lines.push("");
    lines.push(`Total: ${formatBRL(cartSubtotal)}`);
    if (note) { lines.push(""); lines.push("Observações:"); lines.push(note); }
    lines.push(""); lines.push("*Pedido via site*");
    return lines.join("\n");
  };

  const handleSendWhatsApp = () => {
    if (cart.length === 0) return;
    const message = buildWhatsAppMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeWhatsAppMessage(message)}`;
    window.open(url, "_blank");
  };
  const setQty = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
    } else {
      setCart(prev =>
        prev.map(item =>
          item.productId === productId ? { ...item, qty } : item
        )
      );
    }
  };

  return (
    <div className="container">
      <SearchBar
        restaurant_name={RESTAURANT_NAME}
        value={query}
        onChange={setQuery}
      />

      <nav className="categories">
        {categories.map(c => (
          <button key={c.id} onClick={() => setActiveCategory(c.id)} className={activeCategory === c.id ? "active" : ""}>
            {c.name}
          </button>
        ))}
      </nav>

      <main>
        <section className="products">
          {productsFiltered.map(p => (
            <div key={p.id} className="product-card">
              {p.image && <img src={p.image} alt={p.name} />}
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <span>{formatBRL(p.price)}</span>
              <button onClick={() => addToCart(p.id)}>Adicionar</button>
            </div>
          ))}
          {productsFiltered.length === 0 && <p>Nenhum item encontrado nesta categoria.</p>}
        </section>

        <div className={`cart ${cartOpen ? 'open' : 'collpsed'}`}>
          <button className="cart-toggle" onClick={toggleCart}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="cart-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-2 9h14l-2-9M7 13h10"
            />
          </svg>
            {cartDetailed.length > 0 && <span className="cart-count">{cartDetailed.length}</span>}
          </button>
          {cartOpen &&(
            <div className="cart-content">
              <h2>Seu Carrinho</h2>
              <div>item - quantidade</div>
              {cartDetailed.length === 0 && <p>Seu carrinho está vazio.</p>}
              {cartDetailed.map(({ item, product }) => (
                <div key={product.id} className="cart-item">
                  <img src={product.image} alt={product.name} />
                  <span>{product.name} x{item.qty}</span>
                  <button onClick={() => setQty(product.id, 0)}>Remover</button>
                </div>
              ))}
            </div>
          )}
          <div className="cart-total">Total: {formatBRL(cartSubtotal)}</div>
          {cartDetailed.length > 0 &&(
            <button className="cart-send" onClick={handleSendWhatsApp}>Finalizar Compra</button>
          )}
        </div>
      </main>
    </div>
  );
}
