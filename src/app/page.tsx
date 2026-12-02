"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { EstrellaNeon, EstrellasDobles } from "@/components/EstrellasRockstar";
import { HoodieVisual } from "@/components/HoodieVisual";

const WHATSAPP_NUMBER = "4123479527";

type CategoryFilter = "TODOS" | "HOMBRE" | "MUJER";

interface ProductoTienda {
  _id: string;
  title?: string;
  name?: string;
  price?: number;
  tag?: string;
  category?: string;
  sizes?: string[];
  imageUrl?: string;
  variant?: "backstage" | "starlight" | "tour";
}

interface CartItem {
  id: string;
  title: string;
  price: number;
  size: string;
  qty: number;
}

const CATALOGO_RESPALDO: ProductoTienda[] = [
  {
    _id: "chocky-m-01",
    title: "CHOCKY BACKSTAGE HEAVY HOODIE",
    price: 85,
    tag: "NEW DROP",
    category: "HOMBRE",
    sizes: ["S", "M", "L", "XL"],
    variant: "backstage",
  },
  {
    _id: "chocky-f-02",
    title: "STARLIGHT NEON WASHED HOODIE",
    price: 92,
    tag: "LIMITED",
    category: "MUJER",
    sizes: ["XS", "S", "M", "L"],
    variant: "starlight",
  },
  {
    _id: "chocky-u-03",
    title: "GOLD & MAGENTA TOUR PULLOVER",
    price: 98,
    tag: "STAGE EDITION",
    category: "HOMBRE",
    sizes: ["M", "L", "XL"],
    variant: "tour",
  },
];

function normalizeCategory(raw?: string): "HOMBRE" | "MUJER" | "UNISEX" {
  const value = (raw || "").trim().toUpperCase();
  if (
    value.includes("MUJER") ||
    value.includes("WOMAN") ||
    value.includes("WOMEN") ||
    value === "F"
  ) {
    return "MUJER";
  }
  if (
    value.includes("HOMBRE") ||
    value.includes("MAN") ||
    value.includes("MEN") ||
    value === "M"
  ) {
    return "HOMBRE";
  }
  return "UNISEX";
}

export default function HomePage() {
  const [productos, setProductos] = useState<ProductoTienda[]>(CATALOGO_RESPALDO);
  const [loadingSanity, setLoadingSanity] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("TODOS");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "chocky-m-01": "L",
    "chocky-f-02": "M",
    "chocky-u-03": "L",
  });
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

    if (!projectId) return;

    setLoadingSanity(true);
    const query = encodeURIComponent(
      `*[_type == "product" || _type == "hoodie"]{
        _id,
        title,
        name,
        price,
        tag,
        category,
        sizes,
        "imageUrl": image.asset->url
      }`
    );

    fetch(
      `https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${query}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.result) && data.result.length > 0) {
          setProductos(data.result);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSanity(false));
  }, []);

  const filteredProductos = useMemo(() => {
    if (categoryFilter === "TODOS") return productos;
    return productos.filter((item) => {
      const cat = normalizeCategory(item.category);
      return cat === categoryFilter || cat === "UNISEX";
    });
  }, [productos, categoryFilter]);

  const handleSelectSize = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (item: ProductoTienda) => {
    const sizes =
      item.sizes && item.sizes.length > 0 ? item.sizes : ["S", "M", "L", "XL"];
    const chosenSize = selectedSizes[item._id] || sizes[0];
    const itemName = item.title || item.name || "PRENDA CHOCKY";
    const itemPrice = item.price ?? 89;

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (entry) => entry.id === item._id && entry.size === chosenSize
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: item._id,
          title: itemName,
          price: itemPrice,
          size: chosenSize,
          qty: 1,
        },
      ];
    });

    setToastMsg(`Agregado: ${itemName} (${chosenSize})`);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleChangeQty = (index: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const buildWhatsAppUrl = (customItem?: {
    title: string;
    price: number;
    size: string;
  }) => {
    const itemsToSend: CartItem[] =
      cartItems.length > 0
        ? cartItems
        : customItem
        ? [
            {
              id: "direct",
              title: customItem.title,
              price: customItem.price,
              size: customItem.size,
              qty: 1,
            },
          ]
        : [];

    const lines = itemsToSend.map(
      (it) =>
        `- ${it.title} | Talla: ${it.size} | Cant: ${it.qty} | $${it.price * it.qty}`
    );
    const total = itemsToSend.reduce((acc, it) => acc + it.price * it.qty, 0);

    const message = [
      "Hola CHOCKY, quiero hacer este pedido:",
      ...lines,
      `Total: $${total}`,
    ].join("\n");

    const cleanPhone = WHATSAPP_NUMBER.replace(/\D/g, "");
    const fullPhone = cleanPhone.startsWith("58")
      ? cleanPhone
      : `58${cleanPhone}`;

    return `https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="min-h-screen bg-[#070709] text-white selection:bg-[#ff2a85] selection:text-white overflow-x-hidden">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 border border-[#ff2a85] bg-[#121016]/95 px-4 py-3 text-xs font-bold tracking-widest uppercase text-white shadow-[0_0_25px_rgba(255,42,133,0.45)]">
          {toastMsg}
        </div>
      )}

      {/* Barra superior */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3">
            <EstrellaNeon size={34} />
            <span className="text-xl font-black tracking-[0.22em] uppercase">
              CHOCKY
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-[0.18em] uppercase text-zinc-300">
            <a
              href="#catalogo"
              onClick={() => setCategoryFilter("TODOS")}
              className="hover:text-[#ff2a85] transition-colors"
            >
              Catálogo
            </a>
            <a
              href="#catalogo"
              onClick={() => setCategoryFilter("HOMBRE")}
              className="hover:text-[#ffd500] transition-colors"
            >
              Hombre
            </a>
            <a
              href="#catalogo"
              onClick={() => setCategoryFilter("MUJER")}
              className="hover:text-[#ff2a85] transition-colors"
            >
              Mujer
            </a>
            <Link href="/cart" className="hover:text-white transition-colors">
              Carrito
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold tracking-[0.14em] uppercase text-emerald-300 hover:bg-emerald-500/25 transition-all"
            >
              WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setCartOpen((prev) => !prev)}
              className="flex items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase hover:border-[#ff2a85] hover:bg-[#ff2a85]/15 transition-all"
            >
              <span>Carrito</span>
              <span className="rounded-sm bg-[#ff2a85] px-1.5 py-0.5 text-[11px] font-black text-white">
                {totalCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Panel lateral del carrito con compra y WhatsApp */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#0d0d12] p-6">
            <div className="overflow-y-auto pr-1">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h2 className="text-sm font-black tracking-[0.2em] uppercase">
                  Tu Carrito ({totalCount})
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="border border-white/20 px-3 py-1 text-xs font-bold uppercase hover:border-[#ff2a85]"
                >
                  Cerrar
                </button>
              </div>

              {cartItems.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-400">
                  Tu carrito está vacío. Agrega una prenda para comprar o enviar por
                  WhatsApp.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-white/10">
                  {cartItems.map((entry, idx) => (
                    <li
                      key={`${entry.id}-${entry.size}-${idx}`}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase">{entry.title}</p>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          Talla {entry.size} • ${entry.price} c/u
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleChangeQty(idx, -1)}
                            className="h-6 w-6 border border-white/20 text-xs font-bold hover:border-[#ff2a85]"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold">{entry.qty}</span>
                          <button
                            type="button"
                            onClick={() => handleChangeQty(idx, 1)}
                            className="h-6 w-6 border border-white/20 text-xs font-bold hover:border-[#ff2a85]"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span className="text-xs font-black text-[#ff2a85]">
                          ${entry.price * entry.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-[11px] uppercase text-zinc-400 hover:text-white"
                        >
                          Quitar
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <div className="flex items-center justify-between text-sm font-black uppercase">
                <span>Total</span>
                <span className="text-[#ffd500]">${totalPrice}</span>
              </div>

              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-emerald-500 py-3 text-center text-xs font-black tracking-[0.18em] uppercase text-black hover:bg-emerald-400 transition-colors"
              >
                Pedir por WhatsApp
              </a>

              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="block w-full bg-[#ff2a85] py-3 text-center text-xs font-black tracking-[0.2em] uppercase text-white hover:bg-[#ff4796] transition-colors"
              >
                Comprar / Ir al Carrito
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Portada principal */}
      <section className="relative mx-auto max-w-6xl px-5 pt-14 pb-20 md:pt-20 md:pb-24">
        <div className="pointer-events-none absolute -top-10 left-1/2 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ff2a85]/15 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black italic tracking-tight leading-[0.98] uppercase">
              <span className="text-[#ff2a85]">ESTILO CHOCKSTAR</span>{" "}
              <span className="block text-[#ffd500]">EN CADA PRENDA</span>
            </h1>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#catalogo"
                className="bg-[#ff2a85] px-7 py-3.5 text-xs font-black tracking-[0.2em] uppercase text-white shadow-[0_0_25px_rgba(255,42,133,0.45)] hover:bg-[#ff4796] transition-all"
              >
                Ver Catálogo
              </a>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="border border-white/20 px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase text-zinc-200 hover:border-[#ffd500] hover:text-[#ffd500] transition-all"
              >
                Carrito ({totalCount})
              </button>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-emerald-400/50 bg-emerald-500/10 px-6 py-3.5 text-xs font-bold tracking-[0.18em] uppercase text-emerald-300 hover:bg-emerald-500/20 transition-all"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <EstrellaNeon size={230} />
          </div>
        </div>
      </section>

      {/* Catálogo con filtros de Hombre / Mujer / Todos */}
      <section id="catalogo" className="mx-auto max-w-6xl py-16 px-5">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#ff2a85]">
              Colección Actual
            </p>
            <h2 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight uppercase">
              Catálogo {categoryFilter !== "TODOS" ? `• ${categoryFilter}` : ""}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["TODOS", "HOMBRE", "MUJER"] as CategoryFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCategoryFilter(tab)}
                className={`px-4 py-2 text-xs font-black tracking-[0.16em] uppercase border transition-colors ${
                  categoryFilter === tab
                    ? "border-[#ff2a85] bg-[#ff2a85] text-white"
                    : "border-white/15 bg-[#101015] text-zinc-300 hover:border-[#ffd500] hover:text-[#ffd500]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loadingSanity ? (
          <p className="py-10 text-sm text-zinc-400">Cargando catálogo...</p>
        ) : filteredProductos.length === 0 ? (
          <p className="py-10 text-sm text-zinc-400">
            No hay prendas en esta categoría por ahora.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {filteredProductos.map((item, index) => {
              const title = item.title || item.name || "PRENDA CHOCKY";
              const sizes =
                item.sizes && item.sizes.length > 0
                  ? item.sizes
                  : ["S", "M", "L", "XL"];
              const activeSize = selectedSizes[item._id] || sizes[0];
              const price = item.price ?? 89;
              const catLabel = normalizeCategory(item.category);
              const fallbackVariant =
                item.variant ||
                (index === 1 ? "starlight" : index === 2 ? "tour" : "backstage");

              return (
                <article
                  key={item._id}
                  className="group relative flex flex-col justify-between border border-white/10 bg-[#101015] p-5 transition-all duration-300 hover:border-[#ff2a85]/70 hover:-translate-y-1"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#ffd500]">
                          {item.tag || "CHOCKY"}
                        </span>
                        <span className="border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-bold tracking-[0.16em] uppercase text-zinc-300">
                          {catLabel}
                        </span>
                      </div>
                      <EstrellaNeon size={28} />
                    </div>

                    <div className="mb-5 h-64 w-full overflow-hidden border border-white/5 bg-[#16161d]">
                      <HoodieVisual
                        variant={fallbackVariant}
                        imageUrl={item.imageUrl}
                        alt={title}
                      />
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-extrabold tracking-wide uppercase">
                        {title}
                      </h3>
                      <span className="text-base font-black text-[#ff2a85]">
                        ${price}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleSelectSize(item._id, sz)}
                          className={`h-8 min-w-9 px-2 text-xs font-bold uppercase border transition-colors ${
                            activeSize === sz
                              ? "border-[#ff2a85] bg-[#ff2a85] text-white"
                              : "border-white/15 bg-transparent text-zinc-300 hover:border-white/40"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      className="w-full border border-white/20 bg-white/5 py-3 text-xs font-black tracking-[0.2em] uppercase text-white transition-all hover:border-[#ff2a85] hover:bg-[#ff2a85]"
                    >
                      Agregar al Carrito
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/cart"
                        onClick={() => handleAddToCart(item)}
                        className="border border-[#ffd500]/50 bg-[#ffd500]/10 py-2 text-center text-[11px] font-black tracking-[0.14em] uppercase text-[#ffd500] hover:bg-[#ffd500]/20 transition-colors"
                      >
                        Comprar
                      </Link>
                      <a
                        href={buildWhatsAppUrl({
                          title,
                          price,
                          size: activeSize,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border border-emerald-400/50 bg-emerald-500/10 py-2 text-center text-[11px] font-black tracking-[0.14em] uppercase text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sección de estrellas dobles */}
      <section
        id="simbolos"
        className="border-t border-white/10 bg-[#0c0c10] py-16 px-5"
      >
        <div className="mx-auto flex max-w-5xl justify-center">
          <EstrellasDobles size={420} className="max-w-full" />
        </div>
      </section>
    </div>
  );
}