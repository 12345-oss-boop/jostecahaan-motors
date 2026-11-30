import { FacebookIcon, InstagramIcon } from '@/components/ui/Icons'
import { site } from '@/config/site'

const platforms = [
  { key: 'facebook', name: 'Facebook', Icon: FacebookIcon },
  { key: 'instagram', name: 'Instagram', Icon: InstagramIcon },
] as const

/**
 * Official social accounts from src/config/site.ts. An account becomes a
 * link once its verified profile URL is added there; until then the account
 * name is shown without a link (no guessed URLs).
 */
export function SocialLinks({ className = '' }: { className?: string }) {
  return (
    <ul className={`space-y-3 text-sm ${className}`}>
      {platforms.map(({ key, name, Icon }) => {
        const account = site.social[key]
        const content = (
          <>
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/40 text-gold transition-colors group-hover:bg-gold group-hover:text-ink">
              <Icon className="size-4" />
            </span>
            <span>
              <span className="block text-[0.65rem] font-semibold tracking-label text-ivory-faint uppercase">
                {name}
              </span>
              <span className="text-ivory-muted group-hover:text-ivory">{account.accountName}</span>
            </span>
          </>
        )
        return (
          <li key={key}>
            {account.url ? (
              <a
                href={account.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${account.accountName} on ${name}`}
                className="group inline-flex items-center gap-3"
              >
                {content}
              </a>
            ) : (
              <span className="inline-flex items-center gap-3">{content}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
