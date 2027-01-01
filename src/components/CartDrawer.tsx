import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft, CheckCircle2, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, X} from 'lucide-react';
import {FREE_SHIPPING_THRESHOLD, formatPrice} from '../data/catalog';
import {useStore} from '../context/StoreContext';
import {JewelryImage} from './JewelryImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    shippingFee,
    cartTotal,
    isCartOpen,
    lastOrder,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    getProductById,
    placeOrder,
    clearLastOrder,
  } = useStore();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [form, setForm] = useState({
    customerName: '',
    email: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isCartOpen) {
      if (step === 'confirmed' && lastOrder) {
        // Keep confirmation ready next open until user dismisses or adds items
      } else {
        setStep('bag');
      }
      setFormError('');
    }
  }, [isCartOpen, lastOrder, step]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setCartOpen]);

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.email.trim() || !form.address.trim() || !form.city.trim()) {
      setFormError('Please complete your name, email, street address, and city.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setFormError('Please enter a valid email address for your receipt.');
      return;
    }
    setFormError('');
    placeOrder({
      customerName: form.customerName.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      postalCode: form.postalCode.trim() || '10001',
      country: form.country.trim() || 'United States',
    });
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close shopping bag"
        onClick={() => setCartOpen(false)}
        className="absolute inset-0 bg-[#1C1917]/40 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer panel */}
      <aside className="relative flex h-full w-full max-w-md flex-col bg-[#FAF9F6] border-l border-[#E7E5E4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E5E4] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="flex h-8 w-8 items-center justify-center text-[#1C1917] hover:text-[#B08D57]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
              {step === 'bag'
                ? 'Shopping Bag'
                : step === 'checkout'
                ? 'Express Checkout'
                : 'Order Confirmed'}
            </h2>
            {step === 'bag' && (
              <span className="text-xs font-medium tabular-nums text-[#78716C]">
                ({cartCount})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag drawer"
            className="flex h-9 w-9 items-center justify-center text-[#1C1917] transition-colors hover:text-[#B08D57]"
          >
            <X className="h-5 w-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Confirmed state */}
        {step === 'confirmed' && lastOrder ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8 zenvia-scroll">
            <div className="flex flex-col items-center text-center">
              <CheckCircle2 className="h-10 w-10 stroke-[1.4] text-[#B08D57]" />
              <p className="mt-4 text-[11px] font-medium tracking-[0.08em] text-[#78716C]">
                Order {lastOrder.orderNumber} · {lastOrder.placedAt}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium text-[#1C1917]">
                Thank you, {lastOrder.customerName.split(' ')[0]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#78716C]">
                Your atelier receipt has been prepared for {lastOrder.email}. Every Zenvia piece ships insured in our signature alabaster box.
              </p>
            </div>

            <div className="mt-8 border-t border-b border-[#E7E5E4] py-5">
              <p className="mb-3 text-[11px] font-semibold tracking-[0.06em] text-[#78716C]">
                Order Summary
              </p>
              <ul className="space-y-3">
                {lastOrder.items.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="flex justify-between text-sm">
                    <div className="pr-4">
                      <p className="font-medium text-[#1C1917]">
                        {item.name} × {item.quantity}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        {item.metal} · {item.size}
                      </p>
                    </div>
                    <span className="tabular-nums text-[#1C1917]">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-[#E7E5E4] pt-3 text-sm font-semibold text-[#1C1917]">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(lastOrder.total)}</span>
              </div>
            </div>

            <div className="mt-5 text-xs leading-relaxed text-[#78716C]">
              <p className="font-medium text-[#1C1917]">Shipping Destination</p>
              <p className="mt-1">
                {lastOrder.address}, {lastOrder.city} {lastOrder.postalCode}
                <br />
                {lastOrder.country}
              </p>
              <p className="mt-3 text-[11px] text-[#78716C]">
                Simulated client-side checkout. No payment was processed.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                clearLastOrder();
                setStep('bag');
                setCartOpen(false);
              }}
              className="mt-auto w-full bg-[#1C1917] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
            >
              Continue Exploring
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6 zenvia-scroll">
              <p className="text-xs leading-relaxed text-[#78716C]">
                Complete your delivery details below. Payment is simulated in this static preview—no card details required.
              </p>

              {formError && (
                <div className="border border-[#B08D57] bg-white px-3.5 py-2.5 text-xs text-[#1C1917]">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#1C1917]">
                  Full Name
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({...form, customerName: e.target.value})}
                  placeholder="Claire Bennett"
                  className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-email" className="block text-xs font-medium text-[#1C1917]">
                  Email Address
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  placeholder="claire@example.com"
                  className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#1C1917]">
                  Street Address
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({...form, address: e.target.value})}
                  placeholder="480 Mercer Street, Apt 4B"
                  className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#1C1917]">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({...form, city: e.target.value})}
                    placeholder="New York"
                    className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="chk-zip" className="block text-xs font-medium text-[#1C1917]">
                    Postal Code
                  </label>
                  <input
                    id="chk-zip"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({...form, postalCode: e.target.value})}
                    placeholder="10013"
                    className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="chk-country" className="block text-xs font-medium text-[#1C1917]">
                  Country
                </label>
                <input
                  id="chk-country"
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({...form, country: e.target.value})}
                  className="mt-1.5 w-full border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] focus:border-[#B08D57] focus:outline-none"
                />
              </div>

              <div className="flex items-start gap-2.5 border border-[#E7E5E4] bg-white p-3.5 text-xs text-[#78716C]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B08D57]" />
                <span>
                  Every order includes complimentary certificate of authenticity, lifetime care warranty, and 30-day free returns.
                </span>
              </div>
            </div>

            <div className="border-t border-[#E7E5E4] bg-white px-6 py-5">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-xs font-medium text-[#78716C]">Order Total</span>
                <span className="font-serif text-2xl font-medium tabular-nums text-[#1C1917]">
                  {formatPrice(cartTotal)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full bg-[#1C1917] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
              >
                Place Order
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Free shipping meter */}
            {cart.length > 0 && (
              <div className="border-b border-[#E7E5E4] bg-white px-6 py-3.5">
                <p className="text-xs text-[#1C1917]">
                  {remainingForFreeShipping === 0
                    ? 'You unlocked complimentary insured shipping.'
                    : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary insured shipping.`}
                </p>
                <div className="mt-2 h-1 w-full bg-[#E7E5E4]">
                  <div
                    className="h-full bg-[#B08D57] transition-all duration-300"
                    style={{width: `${progressPct}%`}}
                  />
                </div>
              </div>
            )}

            {/* Bag items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 zenvia-scroll">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-8 w-8 stroke-[1.25] text-[#B08D57]" />
                  <h3 className="mt-4 font-serif text-2xl font-medium text-[#1C1917]">
                    Your bag is currently empty
                  </h3>
                  <p className="mt-2 max-w-[260px] text-sm text-[#78716C]">
                    Explore finely crafted 18k gold, rose gold, sterling silver, and platinum essentials.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 bg-[#1C1917] px-7 py-3 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#E7E5E4]">
                  {cart.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                        <Link
                          to={`/product/${product.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="h-20 w-24 shrink-0 overflow-hidden bg-[#F2F0EC] border border-[#E7E5E4]"
                        >
                          <JewelryImage
                            frame={product.primaryImage}
                            aspectClass="h-full w-full"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${product.slug}`}
                                onClick={() => setCartOpen(false)}
                                className="block truncate font-serif text-lg leading-tight font-medium text-[#1C1917] hover:text-[#937343]"
                              >
                                {product.name}
                              </Link>
                              <p className="mt-0.5 text-xs text-[#78716C]">
                                {item.metal} · {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.key)}
                              aria-label={`Remove ${product.name}`}
                              className="p-1 text-[#78716C] transition-colors hover:text-[#1C1917]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E7E5E4] bg-white">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#1C1917] hover:bg-[#F2F0EC]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums text-[#1C1917]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-[#1C1917] hover:bg-[#F2F0EC]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm font-medium tabular-nums text-[#1C1917]">
                              {formatPrice(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer summary */}
            {cart.length > 0 && (
              <div className="border-t border-[#E7E5E4] bg-white px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#78716C]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#1C1917]">{formatPrice(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#78716C]">
                    <span>Insured Shipping</span>
                    <span className="tabular-nums text-[#1C1917]">
                      {shippingFee === 0 ? 'Complimentary' : formatPrice(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E7E5E4] pt-2.5 text-[15px] font-semibold text-[#1C1917]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatPrice(cartTotal)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 w-full bg-[#1C1917] py-3.5 text-xs font-medium tracking-[0.08em] text-[#FAF9F6] transition-colors hover:bg-[#937343]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
};
