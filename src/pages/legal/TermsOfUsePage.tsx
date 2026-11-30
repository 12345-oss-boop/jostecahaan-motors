import { Link } from 'react-router'
import { Confirm, LegalLayout, type LegalSection } from '@/components/legal/LegalLayout'
import { routes } from '@/config/routes'
import { site } from '@/config/site'
import { emailLink } from '@/lib/contact'

const sections: LegalSection[] = [
  {
    id: 'about',
    title: 'About these terms',
    body: (
      <>
        <p>
          These terms apply to your use of the {site.name} website. By using the website you agree
          to them. If you do not agree, please do not use the website.
        </p>
        <p>
          The website is operated by {site.name}, {site.location.city}, {site.location.country}.{' '}
          <Confirm>registered business name, registration number and physical address</Confirm>
        </p>
      </>
    ),
  },
  {
    id: 'listings',
    title: 'Vehicle listings and prices',
    body: (
      <ul>
        <li>
          Listings are provided for information. We work to keep them accurate, but specifications,
          mileage, condition, photographs and availability may change or contain errors. Please
          confirm every detail with us before deciding to buy.
        </li>
        <li>
          Prices are shown in Kenyan Shillings and are subject to confirmation.{' '}
          <Confirm>whether prices include registration, transfer and other fees</Confirm>
        </li>
        <li>
          A listing is an invitation to enquire, not an offer. No sale is agreed through the
          website; any sale is made under a separate written agreement after viewing.
        </li>
        <li>
          Listings marked <strong>“Demo listing”</strong> are demonstration content used to preview
          the website and are not vehicles for sale.
        </li>
        <li>
          Stock photographs may be used for demonstration listings and show the model, not the
          specific vehicle.
        </li>
      </ul>
    ),
  },
  {
    id: 'sell-your-car',
    title: 'Sell Your Car',
    body: (
      <ul>
        <li>
          Sending your vehicle details through <Link to={routes.sellYourCar}>Sell Your Car</Link> is
          an enquiry only. It does <strong>not</strong> guarantee that we will accept, buy or agree
          to sell your vehicle on consignment, and it does not create a contract.
        </li>
        <li>
          Any purchase or consignment is subject to inspection, verification of ownership and
          documents, and a separate written agreement.{' '}
          <Confirm>
            key consignment terms, such as commission and duration, belong in that agreement
          </Confirm>
        </li>
        <li>
          You confirm that the information and photographs you send are accurate, that you are the
          owner or are authorised to sell the vehicle, and that you have the right to share the
          photographs.
        </li>
      </ul>
    ),
  },
  {
    id: 'use',
    title: 'Using the website',
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>use the website for any unlawful or fraudulent purpose;</li>
          <li>
            send false information, or information about a vehicle you are not entitled to sell;
          </li>
          <li>try to disrupt, gain unauthorised access to, or copy the website in bulk.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Our content and brand',
    body: (
      <p>
        The {site.name} name, logo and slogan, and the website’s design and text, belong to{' '}
        {site.name} or are used with permission. You may view and share pages for personal use, but
        not reuse our branding or content commercially without written permission. Vehicle
        manufacturer names belong to their respective owners and are used only to describe vehicles.
      </p>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party services',
    body: (
      <p>
        Enquiries take place on WhatsApp or by phone, and the website links to our Facebook and
        Instagram pages. Those services are provided by other companies under their own terms. We
        are not responsible for their availability or content.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Our responsibility to you',
    body: (
      <>
        <p>
          We provide the website with reasonable care, but we cannot guarantee that it will always
          be available or free of errors. To the extent permitted by law, we are not liable for loss
          arising from reliance on website information that you have not confirmed with us.
        </p>
        <p>
          Nothing in these terms limits any rights you have under Kenyan law, including the Consumer
          Protection Act, 2012.
        </p>
      </>
    ),
  },
  {
    id: 'privacy',
    title: 'Privacy',
    body: (
      <p>
        Our <Link to={routes.privacy}>Privacy Policy</Link> explains how we handle personal data.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law',
    body: (
      <p>
        These terms are governed by the laws of the Republic of Kenya, and the courts of Kenya have
        jurisdiction over any dispute.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes and contact',
    body: (
      <p>
        We may update these terms from time to time; the version on this page applies. Questions
        about these terms can be sent to us on {site.contact.phoneDisplay} or by email at{' '}
        <a href={emailLink()}>{site.contact.email}</a>. <Confirm>effective date</Confirm>
      </p>
    ),
  },
]

export function TermsOfUsePage() {
  return (
    <LegalLayout
      title="Terms of Use"
      intro={`The terms that apply when you use the ${site.name} website.`}
      updated="not yet in force"
      sections={sections}
    />
  )
}
