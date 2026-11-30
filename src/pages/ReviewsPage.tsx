import { PageHeader } from '@/components/layout/PageHeader'
import { ReviewList } from '@/components/reviews/ReviewList'
import { Seo } from '@/components/seo/Seo'
import { Container } from '@/components/ui/Container'
import { site } from '@/config/site'

export function ReviewsPage() {
  return (
    <>
      <Seo title="Reviews" description={`What customers say about buying from ${site.name}.`} />
      <PageHeader
        eyebrow="Reviews"
        title="In our customers’ words."
        intro="Genuine feedback from people who have bought or sold a vehicle with us."
      />
      <Container className="py-12 sm:py-16">
        <ReviewList />
      </Container>
    </>
  )
}
