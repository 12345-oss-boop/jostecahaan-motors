import { ButtonAnchor } from '@/components/ui/ButtonLink'
import { PhoneIcon, WhatsAppIcon } from '@/components/ui/Icons'
import { phoneLink, whatsappLink } from '@/lib/contact'

type EnquiryButtonsProps = {
  /**
   * Pre-filled WhatsApp message, e.g. mentioning a specific vehicle (see
   * src/config/whatsappMessages.ts). Defaults to the general greeting.
   */
  message?: string
  /** Text on the WhatsApp button, when it should say more than "Enquire on WhatsApp". */
  whatsappLabel?: string
  className?: string
}

/** WhatsApp + Call buttons — the site's primary enquiry channel. */
export function EnquiryButtons({
  message,
  whatsappLabel = 'Enquire on WhatsApp',
  className = '',
}: EnquiryButtonsProps) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <ButtonAnchor href={whatsappLink(message)} external>
        <WhatsAppIcon />
        {whatsappLabel}
      </ButtonAnchor>
      <ButtonAnchor href={phoneLink()} variant="outline">
        <PhoneIcon />
        Call us
      </ButtonAnchor>
    </div>
  )
}
