"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { EstrellaNeon, EstrellasDobles } from "@/components/EstrellasRockstar";
import { HoodieVisual } from "@/components/HoodieVisual";

const WHATSAPP_NUMBER = "4123479527";

type CategoryFilter = "TODOS" | "HOMBRE" | "MUJER";
type GarmentFilter = "TODOS" | "HOODIE" | "SUETER / CHAQUETA" | "FRANELA";

interface ColorOption {
  name: string;
  hex: string;
}

interface ProductoTienda {
  _id: string;
  title?: string;
  name?: string;
  price?: number;
  tag?: string;
  category?: string;
  garmentType?: string;
  type?: string;
  sizes?: string[];
  colors?: Array<string | ColorOption>;
  stock?: number;
  soldOut?: boolean;
  imageUrl?: string;
  variant?: "backstage" | "starlight" | "tour";
}

interface CartItem {
  id: string;
  title: string;
  price: number;
  size: string;
  color: string;
  qty: number;
  maxStock: number;
}

const CATALOGO_PAWER_RESPALDO: ProductoTienda[] = [
  {
    _id: "chockystore-hoodie-01",
    title: "CHOCKYSTORE BACKSTAGE HOODIE",
    price: 85,
    tag: "PAWER DROP",
    category: "HOMBRE",
    garmentType: "HOODIE",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Negro", hex: "#141418" },
      { name: "Magenta", hex: "#ff2a85" },
      { name: "Oro", hex: "#ffd500" },
    ],
    stock: 7,
    variant: "backstage",
  },
  {
    _id: "chockystore-sueter-02",
    title: "STARLIGHT ZIP SUÉTER / CHAQUETA",
    price: 98,
    tag: "STAGE EDITION",
    category: "MUJER",
    garmentType: "SUETER / CHAQUETA",
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Magenta", hex: "#ff2a85" },
      { name: "Negro", hex: "#141418" },
      { name: "Blanco", hex: "#f4f4f5" },
    ],
    stock: 4,
    variant: "starlight",
  },
  {
    _id: "chockystore-franela-03",
    title: "CHOCKSTAR HEAVY FRANELA",
    price: 48,
    tag: "ESSENTIAL",
    category: "HOMBRE",
    garmentType: "FRANELA",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Oro", hex: "#ffd500" },
      { name: "Negro", hex: "#141418" },
      { name: "Gris", hex: "#71717a" },
    ],
    stock: 0,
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

function normalizeGarmentType(
  raw?: string
): "HOODIE" | "SUETER / CHAQUETA" | "FRANELA" {
  const value = (raw || "").trim().toUpperCase();
  if (
    value.includes("FRANELA") ||
    value.includes("TEE") ||
    value.includes("SHIRT") ||
    value.includes("CAMISETA")
  ) {
    return "FRANELA";
  }
  if (
    value.includes("SUETER") ||
    value.includes("SUÉTER") ||
    value.includes("CHAQUETA") ||
    value.includes("JACKET") ||
    value.includes("SWEATER") ||
    value.includes("CARDIGAN")
  ) {
    return "SUETER / CHAQUETA";
  }
  return "HOODIE";
}

function normalizeColors(
  raw?: Array<string | ColorOption>
): ColorOption[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      { name: "Negro", hex: "#141418" },
      { name: "Magenta", hex: "#ff2a85" },
      { name: "Oro", hex: "#ffd500" },
    ];
  }

  return raw.map((c) => {
    if (typeof c === "string") {
      const lower = c.toLowerCase();
      let hex = "#a1a1aa";
      if (lower.includes("negro") || lower.includes("black")) hex = "#141418";
      else if (
        lower.includes("magenta") ||
        lower.includes("rosa") ||
        lower.includes("pink")
      )
        hex = "#ff2a85";
      else if (
        lower.includes("oro") ||
        lower.includes("amarillo") ||
        lower.includes("gold")
      )
        hex = "#ffd500";
      else if (lower.includes("blanco") || lower.includes("white"))
        hex = "#f4f4f5";
      else if (lower.includes("rojo") || lower.includes("red"))
        hex = "#ef4444";
      else if (lower.includes("azul") || lower.includes("blue"))
        hex = "#3b82f6";
      return { name: c, hex };
    }
    return {
      name: c.name || "Color",
      hex: c.hex || "#ff2a85",
    };
  });
}

function getStockInfo(item: ProductoTienda) {
  const numericStock =
    typeof item.stock === "number" && !Number.isNaN(item.stock)
      ? Math.max(0, item.stock)
      : undefined;
  const isOutOfStock =
    Boolean(item.soldOut) || (numericStock !== undefined && numericStock <= 0);
  return {
    stock: numericStock ?? (isOutOfStock ? 0 : 10),
    hasExplicitStock: numericStock !== undefined,
    isOutOfStock,
  };
}

export default function HomePage() {
  const [productos, setProductos] = useState<ProductoTienda[]>(
    CATALOGO_PAWER_RESPALDO
  );
  const [loadingSanity, setLoadingSanity] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("TODOS");
  const [garmentFilter, setGarmentFilter] = useState<GarmentFilter>("TODOS");
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "chockystore-hoodie-01": "L",
    "chockystore-sueter-02": "M",
    "chockystore-franela-03": "L",
  });
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({
    "chockystore-hoodie-01": "Negro",
    "chockystore-sueter-02": "Magenta",
    "chockystore-franela-03": "Oro",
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
      `*[_type == "product" || _type == "hoodie" || _type == "garment"]{
        _id,
        title,
        name,
        price,
        tag,
        category,
        garmentType,
        type,
        sizes,
        colors,
        stock,
        soldOut,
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
    return productos.filter((item) => {
      const cat = normalizeCategory(item.category);
      const matchCategory =
        categoryFilter === "TODOS" ||
        cat === categoryFilter ||
        cat === "UNISEX";

      const garment = normalizeGarmentType(item.garmentType || item.type);
      const matchGarment =
        garmentFilter === "TODOS" || garment === garmentFilter;

      return matchCategory && matchGarment;
    });
  }, [productos, categoryFilter, garmentFilter]);

  const handleSelectSize = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleSelectColor = (productId: string, colorName: string) => {
    setSelectedColors((prev) => ({ ...prev, [productId]: colorName }));
  };

  const handleAddToCart = (item: ProductoTienda) => {
    const { stock, isOutOfStock } = getStockInfo(item);
    if (isOutOfStock) {
      setToastMsg("Este artículo está AGOTADO");
      setTimeout(() => setToastMsg(null), 2200);
      return;
    }

    const sizes =
      item.sizes && item.sizes.length > 0 ? item.sizes : ["S", "M", "L", "XL"];
    const colors = normalizeColors(item.colors);
    const chosenSize = selectedSizes[item._id] || sizes[0];
    const chosenColor = selectedColors[item._id] || colors[0].name;
    const itemName = item.title || item.name || "PRENDA CHOCKYSTORE";
    const itemPrice = item.price ?? 89;

    setCartItems((prev) => {
      const idx = prev.findIndex(
        (entry) =>
          entry.id === item._id &&
          entry.size === chosenSize &&
          entry.color === chosenColor
      );
      if (idx > -1) {
        const next = [...prev];
        const nextQty = Math.min(next[idx].qty + 1, stock);
        next[idx] = { ...next[idx], qty: nextQty, maxStock: stock };
        return next;
      }
      return [
        ...prev,
        {
          id: item._id,
          title: itemName,
          price: itemPrice,
          size: chosenSize,
          color: chosenColor,
          qty: 1,
          maxStock: stock,
        },
      ];
    });

    setToastMsg(`Agregado: ${itemName} • ${chosenColor} (${chosenSize})`);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleChangeQty = (index: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, idx) => {
          if (idx !== index) return item;
          const updated = item.qty + delta;
          return { ...item, qty: Math.min(updated, item.maxStock) };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const buildWhatsAppUrl = (customItem?: {
    title: string;
    price: number;
    size: string;
    color: string;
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
              color: customItem.color,
              qty: 1,
              maxStock: 99,
            },
          ]
        : [];

    const lines = itemsToSend.map(
      (it) =>
        `- ${it.title} | Color: ${it.color} | Talla: ${it.size} | Cant: ${it.qty} | $${it.price * it.qty}`
    );
    const total = itemsToSend.reduce((acc, it) => acc + it.price * it.qty, 0);

    const message = [
      "Hola CHOCKYSTORE, quiero hacer este pedido:",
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
              CHOCKYSTORE
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-[0.18em] uppercase text-zinc-300">
            <a
              href="#catalogo"
              onClick={() => {
                setCategoryFilter("TODOS");
                setGarmentFilter("TODOS");
              }}
              className="hover:text-[#ff2a85] transition-colors"
            >
              Catálogo
            </a>
            <a
              href="#catalogo"
              onClick={() => setGarmentFilter("HOODIE")}
              className="hover:text-[#ffd500] transition-colors"
            >
              Hoodies
            </a>
            <a
              href="#catalogo"
              onClick={() => setGarmentFilter("SUETER / CHAQUETA")}
              className="hover:text-[#ff2a85] transition-colors"
            >
              Suéteres
            </a>
            <a
              href="#catalogo"
              onClick={() => setGarmentFilter("FRANELA")}
              className="hover:text-[#ffd500] transition-colors"
            >
              Franelas
            </a>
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

      {/* Panel lateral del carrito */}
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
                      key={`${entry.id}-${entry.color}-${entry.size}-${idx}`}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase">{entry.title}</p>
                        <p className="mt-0.5 text-[11px] text-zinc-400">
                          Color {entry.color} • Talla {entry.size} • ${entry.price} c/u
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
                            disabled={entry.qty >= entry.maxStock}
                            className="h-6 w-6 border border-white/20 text-xs font-bold hover:border-[#ff2a85] disabled:opacity-40"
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

      {/* Catálogo estilo Pawer con prenda, género, colores, tallas y stock */}
      <section id="catalogo" className="mx-auto max-w-6xl py-16 px-5">
        <div className="mb-8 flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#ff2a85]">
                Drop Pawer • Stock en Tiempo Real
              </p>
              <h2 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight uppercase">
                Catálogo {categoryFilter !== "TODOS" ? `• ${categoryFilter}` : ""}{" "}
                {garmentFilter !== "TODOS" ? `• ${garmentFilter}` : ""}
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

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {(
              [
                "TODOS",
                "HOODIE",
                "SUETER / CHAQUETA",
                "FRANELA",
              ] as GarmentFilter[]
            ).map((typeTab) => (
              <button
                key={typeTab}
                type="button"
                onClick={() => setGarmentFilter(typeTab)}
                className={`px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase border transition-colors ${
                  garmentFilter === typeTab
                    ? "border-[#ffd500] bg-[#ffd500] text-black"
                    : "border-white/10 bg-[#0d0d12] text-zinc-400 hover:border-white/30 hover:text-white"
                }`}
              >
                {typeTab}
              </button>
            ))}
          </div>
        </div>

        {loadingSanity ? (
          <p className="py-10 text-sm text-zinc-400">Cargando catálogo...</p>
        ) : filteredProductos.length === 0 ? (
          <p className="py-10 text-sm text-zinc-400">
            No hay prendas con ese filtro por ahora.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {filteredProductos.map((item, index) => {
              const title = item.title || item.name || "PRENDA CHOCKYSTORE";
              const garmentLabel = normalizeGarmentType(
                item.garmentType || item.type
              );
              const sizes =
                item.sizes && item.sizes.length > 0
                  ? item.sizes
                  : ["S", "M", "L", "XL"];
              const colors = normalizeColors(item.colors);
              const activeSize = selectedSizes[item._id] || sizes[0];
              const activeColor = selectedColors[item._id] || colors[0].name;
              const price = item.price ?? 89;
              const catLabel = normalizeCategory(item.category);
              const { stock, hasExplicitStock, isOutOfStock } =
                getStockInfo(item);
              const fallbackVariant =
                item.variant ||
                (index === 1 ? "starlight" : index === 2 ? "tour" : "backstage");

              return (
                <article
                  key={item._id}
                  className={`group relative flex flex-col justify-between border p-5 transition-all duration-300 ${
                    isOutOfStock
                      ? "border-red-500/30 bg-[#0d0d11] opacity-85"
                      : "border-white/10 bg-[#101015] hover:border-[#ff2a85]/70 hover:-translate-y-1"
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="border border-white/15 bg-black/50 px-2 py-1 text-[10px] font-bold tracking-[0.16em] uppercase text-[#ffd500]">
                          {garmentLabel}
                        </span>
                        <span className="border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-bold tracking-[0.16em] uppercase text-zinc-300">
                          {catLabel}
                        </span>
                        {isOutOfStock ? (
                          <span className="border border-red-500/60 bg-red-500/20 px-2 py-1 text-[10px] font-black tracking-[0.16em] uppercase text-red-300">
                            AGOTADO
                          </span>
                        ) : (
                          hasExplicitStock && (
                            <span className="border border-emerald-400/40 bg-emerald-500/15 px-2 py-1 text-[10px] font-bold tracking-[0.14em] uppercase text-emerald-300">
                              Stock: {stock}
                            </span>
                          )
                        )}
                      </div>
                      <EstrellaNeon size={28} />
                    </div>

                    <div className="relative mb-5 h-64 w-full overflow-hidden border border-white/5 bg-[#16161d]">
                      <HoodieVisual
                        variant={fallbackVariant}
                        imageUrl={item.imageUrl}
                        alt={title}
                      />
                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/65">
                          <span className="border-2 border-red-500 bg-black/90 px-4 py-1.5 text-sm font-black tracking-[0.25em] uppercase text-red-400">
                            AGOTADO
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-extrabold tracking-wide uppercase">
                        {title}
                      </h3>
                      <span className="text-base font-black text-[#ff2a85]">
                        ${price}
                      </span>
                    </div>

                    {/* Colores */}
                    <div className="mt-3.5">
                      <p className="mb-1.5 text-[10px] font-bold tracking-[0.16em] uppercase text-zinc-400">
                        Color: <span className="text-white">{activeColor}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {colors.map((col) => (
                          <button
                            key={col.name}
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => handleSelectColor(item._id, col.name)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                              activeColor === col.name
                                ? "border-[#ff2a85] bg-white/10 text-white"
                                : "border-white/15 bg-transparent text-zinc-400 hover:border-white/40"
                            } disabled:opacity-40`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-white/30"
                              style={{ backgroundColor: col.hex }}
                            />
                            {col.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Tallas */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      {sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleSelectSize(item._id, sz)}
                          className={`h-8 min-w-9 px-2 text-xs font-bold uppercase border transition-colors ${
                            activeSize === sz
                              ? "border-[#ff2a85] bg-[#ff2a85] text-white"
                              : "border-white/15 bg-transparent text-zinc-300 hover:border-white/40"
                          } disabled:opacity-40`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 space-y-2.5">
                    <button
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleAddToCart(item)}
                      className="w-full border border-white/20 bg-white/5 py-3 text-xs font-black tracking-[0.2em] uppercase text-white transition-all hover:border-[#ff2a85] hover:bg-[#ff2a85] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/5"
                    >
                      {isOutOfStock ? "AGOTADO" : "Agregar al Carrito"}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/cart"
                        onClick={() => handleAddToCart(item)}
                        className={`border border-[#ffd500]/50 bg-[#ffd500]/10 py-2 text-center text-[11px] font-black tracking-[0.14em] uppercase text-[#ffd500] hover:bg-[#ffd500]/20 transition-colors ${
                          isOutOfStock ? "pointer-events-none opacity-40" : ""
                        }`}
                      >
                        Comprar
                      </Link>
                      <a
                        href={buildWhatsAppUrl({
                          title,
                          price,
                          size: activeSize,
                          color: activeColor,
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