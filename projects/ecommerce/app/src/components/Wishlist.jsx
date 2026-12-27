import ProductCard from "./ProductCard.jsx";

export default function Wishlist({ products, wishlist, onOpen, onAdd, onWish, onStore }) {
  return (
    <section className="orders">
      <button type="button" className="back" onClick={onStore}>
        ← All products
      </button>

      <h2>Saved items</h2>
      <p className="lede">Kept in this browser, so they are here when you come back.</p>

      {products.length === 0 ? (
        <div className="empty">
          <h3>Nothing saved yet</h3>
          <p>Tap the heart on a product and it will wait for you here.</p>
          <button type="button" className="btn btn-primary" onClick={onStore}>
            Browse products
          </button>
        </div>
      ) : (
        <div className="grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={onOpen}
              onAdd={onAdd}
              onWish={onWish}
              wished={wishlist.includes(product.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
