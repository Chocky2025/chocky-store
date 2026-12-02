"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { EstrellaNeon, EstrellasDobles } from "@/components/EstrellasRockstar";

interface HoodieProducto {
  _id: string;
  title?: string;
  name?: string;
  price?: number;
  tag?: string;
  sizes?: string[];
  imageUrl?: string;
}

interface CartItemLocal {
  id: string;
  title: string;
  price: number;
  size: string;
  qty: number;
}

const HOODIES_RESPALDO: HoodieProducto[] = [
  {
    _id: "chocky-01",
    title: "CHOCKY BACKSTAGE HEAVY HOODIE",
    price: 85,
    tag: "NEW DROP",
    sizes: ["S", "M", "L", "XL"],
    imageUrl:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "chocky-02",
    title: "STARLIGHT NEON WASHED HOODIE",
    price: 92,
    tag: "LIMITED",
    sizes: ["S", "M", "L", "XL"],
    imageUrl:
      "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "chocky-03",
    title: "GOLD & MAGENTA TOUR PULLOVER",
    price: 98,
    tag: "STAGE EDITION",
    sizes: ["M", "L", "XL"],
    imageUrl:
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
  },
];

export default function HomePage() {
  const [hoodies, setHoodies] = useState<HoodieProducto[]>(HOODIES_RESPALDO);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "chocky-01": "L",
    "chocky-02": "L",
    "chocky-03": "XL",
  });
  const [cartItems, setCartItems] = useState<CartItemLocal[]>([]);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

    if (!projectId) return;

    const query = encodeURIComponent(
      `*[_type == "product" || _type == "hoodie"]{
        _id,
        title,
        name,
        price,
        tag,
        sizes,
        "imageUrl": image.asset->url
      }`
    );

    fetch(`https://${projectId}.api.sanity.io/v2024-01-01/data/query/${dataset}?query=${query}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.result) && data.result.length > 0) {
          setHoodies(data.result);
        }
      })
      .catch(() => {});
  }, []);

  const handleSelectSize = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (item: HoodieProducto) => {
    const chosenSize = selectedSizes[item._id] || item.sizes?.[0] || "L";
    const itemName = item.title || item.name || "CHOCKY HOODIE";
    const itemPrice = item.price ?? 89;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (entry) => entry.id === item._id && entry.size === chosenSize
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          qty: updated[existingIndex].qty + 1,
        };
        return updated;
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

    setToastMsg(`Añadido: ${itemName} (${chosenSize})`);
    setTimeout(() => setToastMsg(null), 2400);
  };

  const handleRemoveItem = (indexToRemove: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const totalCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const totalPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);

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

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-[0.18em] uppercase text-zinc-300">
            <a href="#catalogo" className="hover:text-[#ff2a85] transition-colors">
              Hoodies
            </a>
            <a href="#simbolos" className="hover:text-[#ffd500] transition-colors">
              Símbolos
            </a>
            <Link href="/cart" className="hover:text-white transition-colors">
              Ver Carrito
            </Link>
          </nav>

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
      </header>

      {/* Panel desplegable del carrito al hacer clic en Carrito */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#0d0d12] p-6">
            <div>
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
                  Aún no has agregado hoodies.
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
                          Talla {entry.size} • Cant: {entry.qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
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

            <div className="border-t border-white/10 pt-4 space-y-4">
              <div className="flex items-center justify-between text-sm font-black uppercase">
                <span>Total</span>
                <span className="text-[#ffd500]">${totalPrice}</span>
              </div>
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="block w-full bg-[#ff2a85] py-3 text-center text-xs font-black tracking-[0.2em] uppercase text-white hover:bg-[#ff4796]"
              >
                Ir al Carrito Completo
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

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#catalogo"
                className="bg-[#ff2a85] px-7 py-3.5 text-xs font-black tracking-[0.2em] uppercase text-white shadow-[0_0_25px_rgba(255,42,133,0.45)] hover:bg-[#ff4796] transition-all"
              >
                Ver Hoodies
              </a>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="border border-white/20 px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase text-zinc-200 hover:border-[#ffd500] hover:text-[#ffd500] transition-all"
              >
                Ver Carrito ({totalCount})
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <EstrellaNeon size={230} />
          </div>
        </div>
      </section>

      {/* Catálogo de hoodies */}
      <section id="catalogo" className="mx-auto max-w-6xl py-16 px-5">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight uppercase">
            Hoodies
          </h2>
          <span className="text-xs tracking-[0.18em] uppercase text-zinc-400">
            {hoodies.length} piezas
          </span>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {hoodies.map((item) => {
            const title = item.title || item.name || "CHOCKY HOODIE";
            const sizes =
              item.sizes && item.sizes.length > 0 ? item.sizes : ["S", "M", "L", "XL"];
            const activeSize = selectedSizes[item._id] || sizes[0];

            return (
              <article
                key={item._id}
                className="group relative flex flex-col justify-between border border-white/10 bg-[#101015] p-5 transition-all duration-300 hover:border-[#ff2a85]/70 hover:-translate-y-1"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#ffd500]">
                      {item.tag || "CHOCKY"}
                    </span>
                    <EstrellaNeon size={28} />
                  </div>

                  <div className="mb-5 h-64 w-full overflow-hidden border border-white/5 bg-[#16161d]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs uppercase text-zinc-400">
                        {title}
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-extrabold tracking-wide uppercase">
                      {title}
                    </h3>
                    <span className="text-base font-black text-[#ff2a85]">
                      ${item.price ?? 89}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    {sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => handleSelectSize(item._id, sz)}
                        className={`h-8 w-9 text-xs font-bold uppercase border transition-colors ${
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

                <button
                  type="button"
                  onClick={() => handleAddToCart(item)}
                  className="mt-6 w-full border border-white/20 bg-white/5 py-3 text-xs font-black tracking-[0.2em] uppercase text-white transition-all hover:border-[#ff2a85] hover:bg-[#ff2a85]"
                >
                  Agregar al Carrito
                </button>
              </article>
            );
          })}
        </div>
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