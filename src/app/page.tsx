import { client } from '@/lib/sanity'
import StoreFront, { Product } from '@/components/StoreFront'

export const dynamic = 'force-dynamic'

async function getProducts(): Promise<Product[]> {
  const query = `*[_type == "product"] | order(_createdAt desc) {
    _id,
    title,
    slug,
    gender,
    category,
    price,
    badge,
    dropLabel,
    images,
    colorVariants[]{
      colorName,
      hex,
      image
    },
    sizes,
    description
  }`
  return client.fetch(query)
}

export default async function HomePage() {
  const products = await getProducts()
  return <StoreFront products={products} />
}