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

const HOODIES_RESPALDO: HoodieProducto[] = [
  {
    _id: "chocky-01",
    title: "CHOCKY BACKSTAGE HEAVY HOODIE",
    price: 85,
    tag: "NEW DROP",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    _id: "chocky-02",
    title: "STARLIGHT NEON WASHED HOODIE",
    price: 92,
    tag: "LIMITED",
    sizes: ["S", "M", "L", "XL"],
  },
  {
    _id: "chocky-03",
    title: "GOLD & MAGENTA TOUR PULLOVER",
    price: 98,
    tag: "STAGE EDITION",
    sizes: ["M", "L", "XL"],
  },
];

export default function HomePage() {
  const [hoodies, setHoodies] = useState<HoodieProducto[]>(HOODIES_RESPALDO);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    "chocky-01": "L",
    "chocky-02": "L",
    "chocky-03": "XL",
  });
  const [cartCount, setCartCount] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Carga productos desde Sanity si las variables están configuradas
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
      .catch(() => {
        // Mantiene los hoodies de respaldo si aún no hay datos publicados en Sanity
      });
  }, []);

  // Verifica conexión con Supabase en segundo plano si está disponible

  const handleSelectSize = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (item: HoodieProducto) => {
    const chosenSize = selectedSizes[item._id] || item.sizes?.[0] || "L";
    const itemName = item.title || item.name || "CHOCKY HOODIE";
    setCartCount((prev) => prev + 1);
    setToastMsg(`Añadido: ${itemName} (Talla ${chosenSize})`);
    setTimeout(() => setToastMsg(null), 2600);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-white selection:bg-[#ff2a85] selection:text-white overflow-x-hidden">
      {/* Notificación flotante al agregar al carrito */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 border border-[#ff2a85] bg-[#121016]/95 px-4 py-3 text-xs font-bold tracking-widest uppercase text-white shadow-[0_0_25px_rgba(255,42,133,0.45)]">
          ★ {toastMsg}
        </div>
      )}

      {/* Barra superior estilo backstage */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-3 group">
            <EstrellaNeon size={36} />
            <span className="text-xl font-black tracking-[0.22em] uppercase">
              CHOCKY
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-[0.18em] uppercase text-zinc-300">
            <a href="#drops" className="hover:text-[#ff2a85] transition-colors">
              Drops
            </a>
            <a href="#estetica" className="hover:text-[#ffd500] transition-colors">
              Estética
            </a>
            <a href="#catalogo" className="hover:text-white transition-colors">
              Hoodies
            </a>
          </nav>

          <Link
            href="/cart"
            className="flex items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase hover:border-[#ff2a85] hover:bg-[#ff2a85]/15 transition-all"
          >
            <span>Carrito</span>
            <span className="rounded-sm bg-[#ff2a85] px-1.5 py-0.5 text-[11px] font-black text-white">
              {cartCount}
            </span>
          </Link>
        </div>
      </header>

      {/* HERO PRINCIPAL — ESTILO ROCKSTAR NOCTURNO */}
      <section className="relative mx-auto max-w-6xl px-5 pt-14 pb-20 md:pt-20 md:pb-28">
        <div className="pointer-events-none absolute -top-10 left-1/2 -z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-[#ff2a85]/15 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 border border-[#ff2a85]/50 bg-[#ff2a85]/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[#ff7ab4]">
              <span className="h-2 w-2 rounded-full bg-[#ff2a85] animate-pulse" />
              Night Tour Streetwear • Heavyweight Hoodies
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black italic tracking-tight leading-[0.96] uppercase">
              NOCHE DE <span className="text-[#ff2a85]">ROCKSTAR</span>{" "}
              <span className="block text-[#ffd500]">EN CADA HOODIE</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-zinc-300 leading-relaxed">
              Cortes oversized pesados, gráficos de estrella con actitud de escenario
              y piezas diseñadas para destacar de noche sin perder el filo urbano de{" "}
              <strong className="text-white">CHOCKY</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#catalogo"
                className="bg-[#ff2a85] px-7 py-3.5 text-xs font-black tracking-[0.2em] uppercase text-white shadow-[0_0_25px_rgba(255,42,133,0.45)] hover:bg-[#ff4796] transition-all"
              >
                Ver Hoodies
              </a>
              <a
                href="#estetica"
                className="border border-white/20 px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase text-zinc-200 hover:border-[#ffd500] hover:text-[#ffd500] transition-all"
              >
                Explorar Símbolos
              </a>
            </div>
          </div>

          {/* Estrella neón principal */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center p-6">
              <EstrellaNeon size={230} />
            </div>
            <p className="mt-2 text-[11px] font-semibold tracking-[0.24em] uppercase text-zinc-400">
              Pasa el cursor sobre la estrella
            </p>
          </div>
        </div>
      </section>

      {/* SECCIÓN DE SÍMBOLOS DOBLES MAGENTA / DORADO */}
      <section
        id="estetica"
        className="border-y border-white/10 bg-[#0c0c10] py-16 px-5"
      >
        <div className="mx-auto max-w-5xl text-center space-y-6">
          <p className="text-xs font-bold tracking-[0.25em] uppercase text-[#ffd500]">
            Identidad Visual • Chocky Archive
          </p>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight uppercase">
            Contraste de escenario: Magenta &amp; Oro
          </h2>

          <div className="pt-2 flex justify-center">
            <EstrellasDobles size={420} className="max-w-full" />
          </div>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-zinc-400">
            Inspirado en la energía oscura, brillante y sin filtros de la cultura de
            escenario: bordes afilados, pulso central constante y reacción al pasar el
            ratón.
          </p>
        </div>
      </section>

      {/* CATÁLOGO DE HOODIES */}
      <section id="catalogo" className="mx-auto max-w-6xl py-20 px-5">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.22em] uppercase text-[#ff2a85]">
              Colección Actual
            </p>
            <h2 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight uppercase">
              Hoodies Destacados
            </h2>
          </div>
          <span className="text-xs tracking-[0.18em] uppercase text-zinc-400">
            {hoodies.length} piezas disponibles
          </span>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {hoodies.map((item) => {
            const title = item.title || item.name || "CHOCKY HOODIE";
            const sizes = item.sizes && item.sizes.length > 0 ? item.sizes : ["S", "M", "L", "XL"];
            const activeSize = selectedSizes[item._id] || sizes[0];

            return (
              <article
                key={item._id}
                className="group relative flex flex-col justify-between border border-white/10 bg-[#101015] p-5 transition-all duration-300 hover:border-[#ff2a85]/70 hover:-translate-y-1"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="border border-white/15 bg-black/50 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#ffd500]">
                      {item.tag || "CHOCKY DROP"}
                    </span>
                    <EstrellaNeon size={32} />
                  </div>

                  <div className="mb-5 flex h-56 items-center justify-center border border-white/5 bg-gradient-to-b from-[#171720] to-[#0b0b0e] p-4 overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-center">
                        <EstrellaNeon size={96} />
                        <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-zinc-400">
                          {title}
                        </span>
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

                  {/* Selector de talla */}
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

      {/* Pie de página */}
      <footer className="border-t border-white/10 bg-[#070709] py-8 px-5 text-center text-xs tracking-[0.18em] uppercase text-zinc-500">
        CHOCKY • Rockstar Streetwear &amp; Hoodies
      </footer>
    </div>
  );
}