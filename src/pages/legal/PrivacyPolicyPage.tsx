import { Link } from 'react-router'
import { Confirm, LegalLayout, type LegalSection } from '@/components/legal/LegalLayout'
import { routes } from '@/config/routes'
import { site } from '@/config/site'
import { emailLink } from '@/lib/contact'

/*
 * Reflects how the website ACTUALLY works today (audited during Step 2):
 * - no cookies, analytics or tracking; the only browser storage is React
 *   Router's scroll position per page in sessionStorage (no personal data,
 *   cleared when the tab closes);
 * - no forms that send data to the website's servers;
 * - enquiries happen on WhatsApp, by phone or by email, started by the visitor;
 * - Sell Your Car details are prepared in the browser and only sent when the
 *   visitor sends the WhatsApp message; photos are not uploaded by the site.
 * Update this page BEFORE enabling online submissions (Supabase) or analytics.
 */

const sections: LegalSection[] = [
  {
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <>
        <p>
          This policy explains how {site.name} (“we”, “us”) handles personal data when you use this
          website and contact us about vehicles. We are the data controller for the personal data
          described here, as defined in Kenya’s Data Protection Act, 2019.
        </p>
        <ul>
          <li>
            Business: {site.name}, {site.location.city}, {site.location.country}.{' '}
            <Confirm>registered business name and physical address</Confirm>
          </li>
          <li>Phone and WhatsApp: {site.contact.phoneDisplay}</li>
          <li>
            Email (including privacy requests): <a href={emailLink()}>{site.contact.email}</a>
          </li>
          <li>
            Registration with the Office of the Data Protection Commissioner (ODPC):{' '}
            <Confirm>
              whether the business is registered as a data controller, and its number
            </Confirm>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'browsing',
    title: 'Browsing this website',
    body: (
      <>
        <p>
          You can browse the website without giving us any personal data. The website{' '}
          <strong>does not set cookies or use analytics or advertising trackers</strong>. It only
          keeps your scroll position for each page in temporary browser storage, which contains no
          personal information and is deleted when you close the tab.
        </p>
        <p>
          Like any website, it is delivered by a hosting provider whose servers automatically record
          technical information for security and reliability, such as your IP address, browser type,
          the pages requested and the time of the request.{' '}
          <Confirm>
            hosting provider name, where its servers are located, and how long it keeps these logs
          </Confirm>
        </p>
      </>
    ),
  },
  {
    id: 'enquiries',
    title: 'Vehicle enquiries by WhatsApp, phone or email',
    body: (
      <>
        <p>
          When you tap a <strong>WhatsApp</strong> button, the website opens WhatsApp with a
          suggested message, for example naming the vehicle you are viewing and including a link to
          its page. Nothing is sent until you choose to send the message from your own WhatsApp
          account. When you tap <strong>Call</strong>, your phone dials our number. When you tap our
          email address, your own email app opens a new message to us.
        </p>
        <p>If you contact us, we receive:</p>
        <ul>
          <li>your phone number, WhatsApp name and profile details visible to us;</li>
          <li>if you email us, your email address and name as shown by your email provider;</li>
          <li>the content of your messages or call, including any photos or documents you send.</li>
        </ul>
        <p>
          WhatsApp is operated by WhatsApp LLC (part of Meta) under its own privacy policy, and
          messages may be processed on servers outside Kenya.{' '}
          <Confirm>
            whether the business uses WhatsApp Business, and on which devices messages are kept
          </Confirm>
        </p>
      </>
    ),
  },
  {
    id: 'sell-your-car',
    title: 'Sell Your Car',
    body: (
      <>
        <p>
          The <Link to={routes.sellYourCar}>Sell Your Car</Link> form asks for your name, phone
          number, optional email address and details of your vehicle (make, model, year, mileage,
          transmission, fuel type, asking price and description). You can also choose photos.
        </p>
        <ul>
          <li>
            The form is checked and prepared <strong>in your browser only</strong>. The website does
            not send these details or your photos to our servers or store them.
          </li>
          <li>
            When you continue, the details are written into a WhatsApp message.{' '}
            <strong>We only receive them if you send that message</strong>, and we only receive
            photos that you attach in WhatsApp yourself.
          </li>
          <li>
            Photo previews shown on the page are discarded when you leave or refresh the page.
          </li>
        </ul>
        <p>
          We use these details to assess your vehicle, contact you about selling it to us or on
          consignment, arrange an inspection and, if we agree terms, prepare the related documents.
          Submitting details does not create any obligation on either side.
        </p>
      </>
    ),
  },
  {
    id: 'purposes',
    title: 'Why we use personal data and our lawful basis',
    body: (
      <ul>
        <li>
          <strong>To answer enquiries and arrange viewings</strong>, as steps you ask us to take
          before a possible sale (performance of a contract).
        </li>
        <li>
          <strong>To assess vehicles offered to us and agree a purchase or consignment</strong>, for
          the same reason.
        </li>
        <li>
          <strong>To keep records of sales and meet legal duties</strong>, for example tax and
          vehicle transfer requirements (legal obligation).
        </li>
        <li>
          <strong>To protect our business and prevent fraud</strong>, such as checking vehicle
          ownership (legitimate interests).
        </li>
      </ul>
    ),
  },
  {
    id: 'sharing',
    title: 'Who we share it with',
    body: (
      <>
        <p>We do not sell your personal data. We may share it only where necessary with:</p>
        <ul>
          <li>our staff who handle your enquiry or vehicle;</li>
          <li>
            service providers that carry our communications or host the website (such as WhatsApp
            and our hosting provider);
          </li>
          <li>professional advisers, such as lawyers and accountants;</li>
          <li>
            government bodies where the law requires it, for example in connection with vehicle
            registration and transfer or tax. <Confirm>which authorities apply in practice</Confirm>
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: (
      <p>
        We keep enquiry and Sell Your Car messages only as long as needed for the purposes above,
        and sales records for as long as the law requires.{' '}
        <Confirm>
          retention periods, e.g. how long unsuccessful enquiries are kept and how long sales
          records are kept
        </Confirm>
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>Under the Data Protection Act, 2019 you have the right to:</p>
        <ul>
          <li>be informed of how your personal data is used;</li>
          <li>access the personal data we hold about you;</li>
          <li>ask us to correct inaccurate data, or delete data that is no longer needed;</li>
          <li>object to processing, and withdraw consent where we rely on it;</li>
          <li>ask for a copy of your data in a portable format, where this applies.</li>
        </ul>
        <p>
          To make a request, contact us on {site.contact.phoneDisplay} or by email at{' '}
          <a href={emailLink('Privacy request')}>{site.contact.email}</a>. If you are not satisfied
          with our response, you may complain to the Office of the Data Protection Commissioner
          (ODPC).
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        The website is served over an encrypted connection (HTTPS) and does not collect personal
        data itself. We take reasonable steps to protect the messages and documents you send us,
        such as limiting access to staff who need them.{' '}
        <Confirm>how devices and records holding customer data are protected</Confirm>
      </p>
    ),
  },
  {
    id: 'other-sites',
    title: 'Links to other services',
    body: (
      <p>
        The website links to WhatsApp and to our Facebook and Instagram pages. Those services are
        run by other companies under their own privacy policies, which apply once you use them.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        This website is intended for adults. We do not knowingly collect personal data from anyone
        under 18.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We will update this policy before introducing any new way of collecting data, such as online
        form submissions or analytics, and show the date of the latest version on this page.{' '}
        <Confirm>effective date of the first published version</Confirm>
      </p>
    ),
  },
]

export function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      intro={`How ${site.name} handles personal data on this website and when you contact us.`}
      updated="not yet in force"
      sections={sections}
    />
  )
}
