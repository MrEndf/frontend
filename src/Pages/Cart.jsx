import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import ProductImage from '../Components/ProductImage'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getErrorMessage } from '../utils/helpers'

const Cart = () => {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart()
  const { user } = useAuth()
  const location = useLocation()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)

  // Le serveur recalcule les prix : on lui envoie seulement les produits et les quantités
  const handleCheckout = async () => {
    setSubmitting(true)
    setError('')
    try {
      const res = await api.post('/orders', {
        items: items.map(item => ({ productId: item.id, quantity: item.quantity }))
      })
      setOrder(res.data)
      clearCart()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (order) {
    return (
      <section className="section">
        <div className="container prose">
          <h1>Commande enregistrée</h1>
          <p className="alert alert-success" role="status">
            Votre commande n°{order.orderId} d'un montant de {formatPrice(order.total)} a bien été enregistrée.
          </p>
          <p>Vous pouvez suivre son état depuis la page « Mes commandes ».</p>
          <div className="button-row">
            <Link to="/orders" className="btn btn-primary">Voir mes commandes</Link>
            <Link to="/products" className="btn btn-outline">Continuer mes achats</Link>
          </div>
        </div>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className="section">
        <div className="container">
          <h1 className="page-title">Mon panier</h1>
          <div className="empty-state">
            <p>Votre panier est vide.</p>
            <Link to="/products" className="btn btn-primary">Découvrir les produits</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">Mon panier</h1>

        <div className="cart-layout">
          <ul className="cart-list">
            {items.map(item => (
              <li key={item.id} className="cart-item">
                <div className="thumb">
                  <ProductImage src={item.image_url} name={item.name} />
                </div>

                <div className="cart-info">
                  <Link to={`/products/${item.id}`}>{item.name}</Link>
                  <span>{formatPrice(item.price)}</span>
                  <button type="button" className="link-button" onClick={() => removeItem(item.id)}>
                    Retirer
                  </button>
                </div>

                <div className="qty">
                  <button
                    type="button"
                    aria-label={`Diminuer la quantité de ${item.name}`}
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span aria-live="polite">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label={`Augmenter la quantité de ${item.name}`}
                    disabled={item.quantity >= 99}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <p className="cart-line-total">{formatPrice(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <aside className="summary">
            <h2>Récapitulatif</h2>
            <div className="summary-row">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <p className="summary-note">
              Le paiement en ligne n'est pas encore disponible : votre commande est enregistrée
              et la boutique vous contacte pour la suite.
            </p>

            {error && <p className="alert alert-error" role="alert">{error}</p>}

            {user ? (
              <button type="button" className="btn btn-primary btn-block" onClick={handleCheckout} disabled={submitting}>
                {submitting ? 'Envoi en cours...' : 'Passer la commande'}
              </button>
            ) : (
              <Link to="/login" state={{ from: location.pathname }} className="btn btn-primary btn-block">
                Se connecter pour commander
              </Link>
            )}

            <button type="button" className="link-button summary-clear" onClick={clearCart}>
              Vider le panier
            </button>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default Cart
