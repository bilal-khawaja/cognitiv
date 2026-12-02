import { FaGithub, FaInstagram, FaLinkedinIn } from 'react-icons/fa6'
import { Badge } from '@/components/ui/badge'
import { socials } from '@/data/social'

const icons = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
}

// Bare icon: no padding or background. "!" overrides the badge's small icon size.
const chip = 'relative rounded-sm border-0 p-0 [&>svg]:size-5! after:absolute after:-inset-3 after:content-[""]'
const linkHover = 'hover:opacity-70'

function SocialBadges() {
  return (
    <ul className="flex justify-center gap-5">
      {socials.map(({ id, label, href }) => {
        const Icon = icons[id]
        return (
          <li key={id}>
            {href ? (
              // A new tab keeps this page open.
              <Badge asChild className={`${chip} ${linkHover}`}>
                <a href={href} target="_blank" rel="noreferrer" aria-label={label}>
                  <Icon aria-hidden="true" />
                </a>
              </Badge>
            ) : (
              <Badge role="img" aria-label={label} className={chip}>
                <Icon aria-hidden="true" />
              </Badge>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default SocialBadges
