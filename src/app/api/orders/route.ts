import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { paymentMethod, totalUsd, items } = body

    if (!paymentMethod || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Datos de pedido incompletos' },
        { status: 400 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: 'Faltan variables de entorno de Supabase' },
        { status: 500 }
      )
    }

    const res = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        payment_method: paymentMethod,
        total_usd: Number(totalUsd || 0),
        items,
      }),
    })

    if (!res.ok) {
      const errText = await res.text()
      return NextResponse.json(
        { error: 'Error guardando en Supabase', details: errText },
        { status: 500 }
      )
    }

    const saved = await res.json()
    return NextResponse.json({ ok: true, order: saved?.[0] || null }, { status: 201 })
  } catch (error) {
    console.error('Error en /api/orders:', error)
    return NextResponse.json(
      { error: 'Error interno al procesar el pedido' },
      { status: 500 }
    )
  }
}