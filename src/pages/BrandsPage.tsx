import { BrandGrid } from '@/components/brands/BrandGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { Seo } from '@/components/seo/Seo'
import { Container } from '@/components/ui/Container'
import { site } from '@/config/site'

export function BrandsPage() {
  return (
    <>
      <Seo
        title="Brands"
        description={`Vehicle brands available at ${site.name}, ${site.location.city}.`}
      />
      <PageHeader
        eyebrow="Brands"
        title="Browse by manufacturer."
        intro="Choose a brand to see the vehicles we currently have listed from that manufacturer."
      />
      <Container className="py-12 sm:py-16">
        <BrandGrid />
      </Container>
    </>
  )
}
