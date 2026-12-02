'use client'

import React, { useMemo, useState } from 'react'
import { urlFor } from '@/lib/sanity'
import { useCart, CartItem } from '@/context/CartContext'

export interface ColorVariant {
  colorName: string
  hex?: string
  image?: unknown
}

export interface Product {
  _id: string
  title: string
  slug?: { current: string }
  gender?: 'hombre' | 'mujer' | string
  category?: 'sueter-chaquetas' | 'hoodie' | 'franelas' | string
  price: number
  badge?: 'none' | 'new' | 'soldout' | string
  dropLabel?: string
  images?: unknown[]
  colorVariants?: ColorVariant[]
  sizes?: string[]
  description?: string
}

interface StoreFrontProps {
  products: Product[]
}

type SanityImageSource = Parameters<typeof urlFor>[0]
type PaymentMethod = 'pago-movil' | 'binance' | 'banesco'

const WHATSAPP_NUMBER = '584123479527'

const CATEGORIES = [
  { key: 'all', label: 'Todo' },
  { key: 'sueter-chaquetas', label: 'Suéter / Chaquetas' },
  { key: 'hoodie', label: 'Hoodie' },
  { key: 'franelas', label: 'Franelas' },
]

function resolveImageUrl(source: unknown, width = 900): string | null {
  if (!source) return null
  try {
    return urlFor(source as SanityImageSource).width(width).url()
  } catch {
    return null
  }
}

export default function StoreFront({ products }: StoreFrontProps) {
  const { items, total, addItem, removeItem, updateQuantity, clearCart } = useCart()

  const [selectedGender, setSelectedGender] = useState<'all' | 'hombre' | 'mujer'>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')

  const [activeProduct, setActiveProduct] = useState<Product | null>(null)
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number>(0)
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false)

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pago-movil')
  const [customerName, setCustomerName] = useState<string>('')
  const [customerNote, setCustomerNote] = useState<string>('')
  const [isSubmittingOrder, setIsSubmittingOrder] = useState<boolean>(false)
  const [orderStatusMessage, setOrderStatusMessage] = useState<string | null>(null)

  const totalItems = useMemo(
    () => items.reduce((acc: number, item: CartItem) => acc + Number(item.quantity || 0), 0),
    [items]
  )

  const galleryUrls = useMemo(() => {
    if (!activeProduct) return []
    const urls: string[] = []

    if (Array.isArray(activeProduct.images)) {
      for (const img of activeProduct.images) {
        const u = resolveImageUrl(img, 900)
        if (u && !urls.includes(u)) urls.push(u)
      }
    }

    if (Array.isArray(activeProduct.colorVariants)) {
      for (const variant of activeProduct.colorVariants) {
        const u = resolveImageUrl(variant?.image, 900)
        if (u && !urls.includes(u)) urls.push(u)
      }
    }

    return urls
  }, [activeProduct])

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((product) => {
      const matchesGender =
        selectedGender === 'all' || product.gender === selectedGender

      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory

      const matchesSearch =
        !q ||
        product.title.toLowerCase().includes(q) ||
        (product.description ?? '').toLowerCase().includes(q) ||
        (product.category ?? '').toLowerCase().includes(q)

      return matchesGender && matchesCategory && matchesSearch
    })
  }, [products, selectedGender, selectedCategory, searchQuery])

  function openProductModal(product: Product) {
    setActiveProduct(product)
    setActiveGalleryIdx(0)
    setAddedFeedback(false)

    const defaultSize =
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes[0]
        : 'M'
    setSelectedSize(defaultSize)

    const defaultColor =
      Array.isArray(product.colorVariants) && product.colorVariants.length > 0
        ? product.colorVariants[0].colorName
        : ''
    setSelectedColor(defaultColor)
  }

  function closeProductModal() {
    setActiveProduct(null)
    setAddedFeedback(false)
  }

  function handleSelectColor(variant: ColorVariant) {
    setSelectedColor(variant.colorName)
    const variantUrl = resolveImageUrl(variant.image, 900)
    if (!variantUrl) return

    const idx = galleryUrls.indexOf(variantUrl)
    if (idx !== -1) {
      setActiveGalleryIdx(idx)
    }
  }

  function handleAddToCart() {
    if (!activeProduct) return
    if (activeProduct.badge === 'soldout') return

    const chosenImageUrl =
      galleryUrls[activeGalleryIdx] ||
      galleryUrls[0] ||
      resolveImageUrl(activeProduct.images?.[0], 700) ||
      undefined

    const colorSuffix = selectedColor ? ` (${selectedColor})` : ''

    const item: CartItem = {
      id: `${activeProduct._id}-${selectedSize || 'STD'}-${selectedColor || 'BASE'}`,
      productId: activeProduct._id,
      title: `${activeProduct.title}${colorSuffix}`,
      price: activeProduct.price,
      size: selectedSize || 'M',
      quantity: 1,
      image: chosenImageUrl,
    }

    addItem(item)
    setAddedFeedback(true)
    setTimeout(() => {
      setAddedFeedback(false)
    }, 1200)
  }

  function getPaymentLabel(method: PaymentMethod): string {
    if (method === 'pago-movil') {
      return 'Pago Móvil (Banesco • 04125723545 • C.I. 82255639)'
    }
    if (method === 'binance') {
      return 'Binance (USDT)'
    }
    return 'Transferencia Banesco'
  }

  async function handleCheckoutWhatsApp() {
    if (items.length === 0 || isSubmittingOrder) return

    setIsSubmittingOrder(true)
    setOrderStatusMessage(null)

    let createdOrderId: string | undefined

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim() || null,
          note: customerNote.trim() || null,
          payment_method: paymentMethod,
          total,
          items,
        }),
      })

      if (response.ok) {
        const data = await response.json().catch(() => ({}))
        createdOrderId = data?.order?.id || data?.id
      }
    } catch (err) {
      console.error('Error guardando orden en /api/orders:', err)
    }

    const lines = [
      'Hola CHOCKY, quiero realizar el siguiente pedido:',
      createdOrderId ? `Orden: ${String(createdOrderId).slice(0, 8)}` : null,
      customerName.trim() ? `Cliente: ${customerName.trim()}` : null,
      '',
      ...items.map(
        (item: CartItem) =>
          `• ${item.title} | Talla: ${item.size} | Cant: ${item.quantity} | $${(
            item.price * item.quantity
          ).toFixed(2)}`
      ),
      '',
      `Total: $${total.toFixed(2)}`,
      `Método de pago: ${getPaymentLabel(paymentMethod)}`,
      customerNote.trim() ? `Nota: ${customerNote.trim()}` : null,
    ]
      .filter((line): line is string => line !== null)
      .join('\n')

    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`
    window.open(waUrl, '_blank', 'noopener,noreferrer')

    clearCart()
    setCustomerName('')
    setCustomerNote('')
    setIsSubmittingOrder(false)
    setOrderStatusMessage('Pedido enviado a WhatsApp.')
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-800/80 bg-neutral-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              setSelectedGender('all')
              setSelectedCategory('all')
              setSearchQuery('')
            }}
            className="text-left text-xl font-black tracking-[0.25em] text-white uppercase"
          >
            CHOCKY
          </button>

          <div className="hidden max-w-md flex-1 md:block">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar prenda, hoodie, franela..."
              className="w-full rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setOrderStatusMessage(null)
              setIsCartOpen(true)
            }}
            className="flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase transition hover:border-white hover:bg-white hover:text-black"
          >
            <span>Carrito</span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-black">
              {totalItems}
            </span>
          </button>
        </div>

        {/* Mobile Search */}
        <div className="border-t border-neutral-900 px-4 py-2.5 md:hidden">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar prenda..."
            className="w-full rounded-full border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm text-white placeholder-neutral-500 focus:border-white focus:outline-none"
          />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Hero / Header */}
        <section className="mb-8 flex flex-col justify-between gap-6 border-b border-neutral-800/80 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-neutral-400 uppercase">
              Streetwear • Drop Exclusivo
            </p>
            <h1 className="text-3xl font-black tracking-tight text-white uppercase sm:text-5xl">
              Colección CHOCKY
            </h1>
          </div>

          {/* Gender & Category Filters */}
          <div className="flex flex-col gap-3 sm:items-end">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'all', label: 'Todos' },
                  { key: 'hombre', label: 'Hombre' },
                  { key: 'mujer', label: 'Mujer' },
                ] as const
              ).map((g) => {
                const active = selectedGender === g.key
                return (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setSelectedGender(g.key)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                      active
                        ? 'bg-white text-black'
                        : 'border border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600'
                    }`}
                  >
                    {g.label}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.key
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-neutral-200 text-black'
                        : 'border border-neutral-800 bg-neutral-900/70 text-neutral-400 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 px-6 py-16 text-center">
            <p className="text-base font-medium text-neutral-300">
              No se encontraron prendas con esos filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedGender('all')
                setSelectedCategory('all')
                setSearchQuery('')
              }}
              className="mt-4 rounded-full bg-white px-5 py-2 text-xs font-bold tracking-wider text-black uppercase"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div
            key={`${selectedGender}-${selectedCategory}`}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredProducts.map((product) => {
              const firstImg = resolveImageUrl(product.images?.[0], 700)
              const secondImg = resolveImageUrl(product.images?.[1], 700)
              const isSoldOut = product.badge === 'soldout'

              return (
                <article
                  key={product._id}
                  onClick={() => openProductModal(product)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-neutral-800/90 bg-neutral-900/50 transition hover:border-neutral-600"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-900">
                    {firstImg ? (
                      <>
                        <img
                          src={firstImg}
                          alt={product.title}
                          className={`h-full w-full object-cover transition duration-500 ${
                            secondImg
                              ? 'group-hover:opacity-0'
                              : 'group-hover:scale-105'
                          }`}
                        />
                        {secondImg && (
                          <img
                            src={secondImg}
                            alt={`${product.title} vista alternativa`}
                            className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100"
                          />
                        )}
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs tracking-widest text-neutral-500 uppercase">
                        Sin imagen
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {product.badge === 'new' && (
                        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-black tracking-wider text-black uppercase">
                          New
                        </span>
                      )}
                      {isSoldOut && (
                        <span className="rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black tracking-wider text-white uppercase">
                          Agotado
                        </span>
                      )}
                      {product.dropLabel && (
                        <span className="rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-sm">
                          {product.dropLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <h2 className="truncate text-sm font-bold text-white">
                        {product.title}
                      </h2>
                      <span className="shrink-0 text-sm font-black text-white">
                        ${product.price.toFixed(2)}
                      </span>
                    </div>

                    {Array.isArray(product.colorVariants) &&
                      product.colorVariants.length > 0 && (
                        <div className="mt-2.5 flex items-center gap-1.5">
                          {product.colorVariants.map((v, idx) => (
                            <span
                              key={`${v.colorName}-${idx}`}
                              title={v.colorName}
                              style={{ backgroundColor: v.hex || '#525252' }}
                              className="h-3.5 w-3.5 rounded-full border border-white/25"
                            />
                          ))}
                        </div>
                      )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          onClick={closeProductModal}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-neutral-800 bg-neutral-950 md:grid-cols-2"
          >
            <div className="bg-neutral-900 p-4">
              <div className="aspect-square w-full overflow-hidden rounded-2xl bg-neutral-950">
                {galleryUrls[activeGalleryIdx] ? (
                  <img
                    src={galleryUrls[activeGalleryIdx]}
                    alt={activeProduct.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-neutral-500 uppercase">
                    Sin imagen
                  </div>
                )}
              </div>

              {galleryUrls.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {galleryUrls.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveGalleryIdx(idx)}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border ${
                        activeGalleryIdx === idx
                          ? 'border-white'
                          : 'border-neutral-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {activeProduct.dropLabel && (
                      <p className="mb-1 text-[11px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
                        {activeProduct.dropLabel}
                      </p>
                    )}
                    <h2 className="text-2xl font-black text-white uppercase">
                      {activeProduct.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={closeProductModal}
                    className="rounded-full border border-neutral-800 px-3 py-1 text-xs text-neutral-400 hover:border-white hover:text-white"
                  >
                    Cerrar
                  </button>
                </div>

                <p className="mt-3 text-2xl font-black text-white">
                  ${activeProduct.price.toFixed(2)}
                </p>

                {activeProduct.description && (
                  <p className="mt-4 text-sm leading-relaxed text-neutral-300">
                    {activeProduct.description}
                  </p>
                )}

                {Array.isArray(activeProduct.colorVariants) &&
                  activeProduct.colorVariants.length > 0 && (
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                        Color: <span className="text-white">{selectedColor}</span>
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.colorVariants.map((variant, idx) => {
                          const isSelected = selectedColor === variant.colorName
                          return (
                            <button
                              key={`${variant.colorName}-${idx}`}
                              type="button"
                              onClick={() => handleSelectColor(variant)}
                              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                isSelected
                                  ? 'border-white bg-white text-black'
                                  : 'border-neutral-800 bg-neutral-900 text-neutral-200 hover:border-neutral-600'
                              }`}
                            >
                              <span
                                style={{ backgroundColor: variant.hex || '#525252' }}
                                className="h-3 w-3 rounded-full border border-black/20"
                              />
                              <span>{variant.colorName}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                {Array.isArray(activeProduct.sizes) &&
                  activeProduct.sizes.length > 0 && (
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                        Talla
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.sizes.map((size) => {
                          const isSelected = selectedSize === size
                          return (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              className={`rounded-xl border px-4 py-2 text-xs font-bold uppercase transition ${
                                isSelected
                                  ? 'border-white bg-white text-black'
                                  : 'border-neutral-800 bg-neutral-900 text-neutral-200 hover:border-neutral-600'
                              }`}
                            >
                              {size}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
              </div>

              <div className="mt-8 border-t border-neutral-800 pt-5">
                {activeProduct.badge === 'soldout' ? (
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-full bg-neutral-800 py-3.5 text-xs font-black tracking-widest text-neutral-500 uppercase"
                  >
                    Agotado
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="w-full rounded-full bg-white py-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-neutral-200"
                  >
                    {addedFeedback ? 'Agregado al carrito ✓' : 'Agregar al carrito'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-neutral-800 bg-neutral-950 p-5"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="text-base font-black tracking-widest text-white uppercase">
                Tu carrito ({totalItems})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="rounded-full border border-neutral-800 px-3 py-1 text-xs text-neutral-400 hover:border-white hover:text-white"
              >
                Cerrar
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-4">
              {orderStatusMessage && (
                <div className="rounded-xl border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-300">
                  {orderStatusMessage}
                </div>
              )}

              {items.length === 0 ? (
                <p className="py-12 text-center text-sm text-neutral-400">
                  Tu carrito está vacío.
                </p>
              ) : (
                <>
                  {items.map((item: CartItem) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-2xl border border-neutral-800/90 bg-neutral-900/50 p-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-neutral-800 text-[10px] text-neutral-400 uppercase">
                          Img
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-neutral-400">
                          Talla: {item.size} • ${(item.price * item.quantity).toFixed(2)}
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-6 w-6 rounded-md border border-neutral-700 text-xs font-bold text-white hover:bg-neutral-800"
                          >
                            -
                          </button>
                          <span className="text-xs font-semibold text-white">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-6 w-6 rounded-md border border-neutral-700 text-xs font-bold text-white hover:bg-neutral-800"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="ml-auto text-[11px] text-neutral-400 hover:text-red-400"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Datos opcionales del cliente */}
                  <div className="space-y-2.5 pt-2">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tu nombre (opcional)"
                      className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      placeholder="Ciudad o nota de entrega (opcional)"
                      className="w-full rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-white focus:outline-none"
                    />
                  </div>

                  {/* Métodos de pago */}
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                      Método de pago
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'pago-movil', label: 'Pago Móvil' },
                          { id: 'binance', label: 'Binance' },
                          { id: 'banesco', label: 'Banesco' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                            paymentMethod === m.id
                              ? 'border-white bg-white text-black'
                              : 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-600'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-3 text-xs text-neutral-300">
                      {paymentMethod === 'pago-movil' && (
                        <div className="space-y-1">
                          <p className="font-bold text-white">Banesco • Pago Móvil</p>
                          <p>Teléfono: 04125723545</p>
                          <p>C.I.: 82255639</p>
                        </div>
                      )}
                      {paymentMethod === 'binance' && (
                        <p>Pago en USDT por Binance (coordina detalles al enviar).</p>
                      )}
                      {paymentMethod === 'banesco' && (
                        <p>Transferencia Banesco (coordina detalles al enviar).</p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-neutral-800 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
                    Total
                  </span>
                  <span className="text-lg font-black text-white">
                    ${total.toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSubmittingOrder}
                  onClick={handleCheckoutWhatsApp}
                  className="w-full rounded-full bg-white py-3.5 text-xs font-black tracking-widest text-black uppercase transition hover:bg-neutral-200 disabled:opacity-60"
                >
                  {isSubmittingOrder ? 'Procesando...' : 'Pedir por WhatsApp'}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}