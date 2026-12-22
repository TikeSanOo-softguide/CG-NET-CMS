import { Link } from 'react-router-dom'
import { NavBar } from './NavBar'
import { LanguageSwitcher } from './LanguageSwitcher'

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background pt-[env(safe-area-inset-top)]">
      <div className="container flex h-14 items-center justify-between gap-2 overflow-visible sm:gap-4 md:h-16">
        <Link to="/" className="flex h-full shrink-0 items-center" aria-label="Chen Guang Home">
          <img
            src="/assets/logo/cg-net-logo.png"
            alt="Chen Guang logo"
            className="block h-[38px] w-auto rounded-[12px]"
            loading="lazy"
          />
        </Link>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <NavBar />
          <div className="hidden lg:flex">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  )
}
