import { useEffect, useRef } from 'react'
import { Icon, LatLng, Map as LeafletMap, Marker, TileLayer } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionWrapper } from '@/components/common/SectionWrapper'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorMessage } from '@/components/common/ErrorMessage'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTranslation } from 'react-i18next'
import { Headphones, MapPin, Phone, Navigation, Building2 } from 'lucide-react'
import { useOffices } from '@/hooks/useContact'
import DirectionAwareButton from '@/components/common/DirectionAwareButton'
import { SiFacebook, SiTelegram, SiViber, SiWechat } from 'react-icons/si'
import type { Office } from '@/types'
import { getLocalized } from '@/lib/utils'
import { normalizeLanguage } from '@/lib/i18n/languages'

const SOCIAL_LINKS = [
  { icon: SiFacebook, label: 'Facebook', href: 'https://www.facebook.com/Chenguangnet/', color: '#1877F2' },
  { icon: SiTelegram, label: 'Telegram', href: 'https://t.me/mlchenguang', color: '#229ED9' },
  {
    icon: SiViber,
    label: 'Viber',
    href: 'https://invite.viber.com/?g2=AQBGl7W57yWMA1OpCYCHfNKUzmB%2FaVyeSWFlu8QAaPZRNt%2F8Ow%2FGrdAG7jfDY2D%2F&lang=en',
    color: '#7360F2',
  },
]

const OFFICE_SOCIAL_LINKS: Record<
  string,
  { label: string; icon: typeof SiTelegram; color: string }
> = {
  telegram: { label: 'Telegram', icon: SiTelegram, color: '#229ED9' },
  wechat: { label: 'WeChat', icon: SiWechat, color: '#07C160' },
  viber: { label: 'Viber', icon: SiViber, color: '#7360F2' },
}

const CARD = 'h-full rounded-2xl border border-border bg-card shadow-soft'

function CardEmptyState({ title, description }: { title: string; description: string }) {
  return (
    <EmptyState
      title={title}
      description={description}
      className="!mb-0 !mt-0 py-4 [&_h3]:!mt-0 [&_img]:h-24 [&_img]:w-24"
    />
  )
}

function getCoords(office: Office) {
  const lat = Number(office.latitude ?? office.lattitude)
  const lng = Number(office.longitude ?? office.longtitude)
  return Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)
    ? { lat, lng }
    : null
}

const googleMapsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`

/* ---------- Leaflet map for one office ---------- */
function OfficeMap({ lat, lng, name, address }: { lat: number; lng: number; name: string; address?: string }) {
  const mapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!mapRef.current) return
    const position = new LatLng(lat, lng)

    const map = new LeafletMap(mapRef.current, {
      center: position,
      zoom: 15,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
    })

    new TileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map)

    // Build the popup with DOM nodes so API text can't inject HTML
    const popup = document.createElement('div')
    const title = document.createElement('strong')
    title.textContent = name
    popup.appendChild(title)
    if (address) {
      const addr = document.createElement('div')
      addr.textContent = address
      addr.style.marginTop = '2px'
      popup.appendChild(addr)
    }
    const link = document.createElement('a')
    link.href = googleMapsUrl(lat, lng)
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = '📍 View on Google Maps'
    link.style.cssText = 'display:inline-block;margin-top:6px;color:#2563eb;font-weight:600;text-decoration:none;'
    popup.appendChild(link)

    new Marker(position, {
      icon: new Icon({
        iconUrl: '/assets/logo/map-pin.svg',
        iconSize: [35, 35],
        iconAnchor: [17, 35],
        popupAnchor: [0, -35],
      }),
    })
      .bindPopup(popup)
      .addTo(map)

    return () => {
      map.remove()
    }
  }, [lat, lng, name, address])

  return <div ref={mapRef} className="relative z-10 h-full min-h-[320px] w-full" />
}

/* ---------- Address card ---------- */
function AddressCard({ office }: { office: Office }) {
  const { t, i18n } = useTranslation()
  const language = normalizeLanguage(i18n.language)
  const name = getLocalized(office.name, language)
  const address = getLocalized(office.address, language)

  return (
    <div className={`${CARD} p-6 sm:p-8`}>
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-font-blue transition-colors duration-500 group-hover:bg-app-primary group-hover:text-white">
          <Building2 className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="mt-2 text-lg font-bold text-foreground">{name}</h3>
        </div>
      </div>

      <ul className="mt-6 space-y-4">
        {address && (
          <li className="flex gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-font-blue transition-colors duration-500 group-hover:bg-app-primary group-hover:text-white">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t('contact.address', 'Address')}
              </p>
              <p className="mt-0.5 text-[15px] font-medium leading-relaxed text-foreground">{address}</p>
            </div>
          </li>
        )}

        {office.phone_numbers.map((phone) => (
          <li key={phone}>
            <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="group flex gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-font-blue transition-colors duration-500 group-hover:bg-app-primary group-hover:text-white">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t('contact.phone', 'Phone')}
                </p>
                <p className="mt-0.5 text-[15px] font-medium text-foreground transition-colors group-hover:text-primary">
                  {phone}
                </p>
              </div>
            </a>
          </li>
        ))}
        <li className="mt-6">
          <div className="flex flex-wrap gap-3">
            {Object.entries(office.social_links).map(([key, url]) => {
              const social = OFFICE_SOCIAL_LINKS[key.toLowerCase().replace(/[^a-z]/g, '')]
              return (
                <DirectionAwareButton
                  key={key}
                  icon={social?.icon}
                  label={social?.label ?? key}
                  href={url}
                  color={social?.color}
                />
              )
            })}
          </div>
        </li>
      </ul>
    </div>
  )
}

/* ---------- Location card ---------- */
function LocationCard({ office }: { office?: Office }) {
  const { t, i18n } = useTranslation()
  const language = normalizeLanguage(i18n.language)
  const coords = office ? getCoords(office) : null
  const name = office ? getLocalized(office.name, language) : ''
  const address = office ? getLocalized(office.address, language) : ''

  return (
    <div className="h-full overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-violet/10 to-primary/5 p-1.5 shadow-soft">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <h2
            className={`truncate text-lg font-bold text-foreground ${
              language === 'my' ? 'font-myanmar leading-[1.6]' : ''
            }`}
          >
            {t('contact.companyLocationTitle')}
          </h2>
          {coords && (
            <a
              href={googleMapsUrl(coords.lat, coords.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-app-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Navigation className="h-3.5 w-3.5" />
              {t('contact.getDirections', 'Directions')}
            </a>
          )}
        </div>

        <div className="relative min-h-[320px] flex-1">
          {coords ? (
            <OfficeMap lat={coords.lat} lng={coords.lng} name={name} address={address} />
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-2 bg-muted/50 text-muted-foreground">
              <MapPin className="h-8 w-8 opacity-50" />
              <p className="text-sm">{t('contact.noLocation', 'Location not available')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- Page ---------- */
export default function ContactUsPage() {
  const { t } = useTranslation()
  const { data: offices, isLoading, isError, refetch } = useOffices()

  usePageTitle(t('contact.pageTitle'))

  return (
    <>
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} />

      <SectionWrapper spacing="compact" className="bg-muted/40 py-10" motion="fade">
        <div className="flex flex-col gap-8">
          {/* Address + Location rows (one per office) */}
          {isLoading ? (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="h-72 animate-pulse rounded-2xl bg-card" />
              <div className="h-72 animate-pulse rounded-3xl bg-card" />
            </div>
          ) : isError ? (
            <ErrorMessage onRetry={() => void refetch()} />
          ) : offices && offices.length > 0 ? (
            offices.map((office) => (
              <div key={office.id} className="grid items-stretch gap-6 lg:grid-cols-2">
                <AddressCard office={office} />
                <LocationCard office={office} />
              </div>
            ))
          ) : (
            <div className="grid items-stretch gap-6 lg:grid-cols-2">
              <div className={`${CARD} flex items-center justify-center p-6 sm:p-8`}>
                <CardEmptyState
                  title={t('common.noData')}
                  description={t('common.emptyStateDesc')}
                />
              </div>
              <LocationCard />
            </div>
          )}

          {/* Social + QR row */}
          <div className="grid items-stretch gap-6 lg:grid-cols-2">
            <div className={`${CARD} p-6 sm:p-8`}>
              <h3 className="text-lg font-bold text-foreground">{t('contact.socialMediaTitle')}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t('contact.socialMediaSubtitle')}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {SOCIAL_LINKS.map(({ icon, label, href, color }) => (
                  <DirectionAwareButton key={label} icon={icon} label={label} href={href} color={color} />
                ))}
              </div>
            </div>

            <div className={`${CARD} p-6 sm:p-8`}>
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="shrink-0 self-center rounded-xl border border-border bg-white p-2">
                  <img
                    src="/assets/QR/wechat-QR.png"
                    alt="Complaint QR code"
                    width={160}
                    height={160}
                    className="h-36 w-36 object-contain"
                  />
                </div>
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
                    <Headphones className="h-5 w-5 text-font-blue" />
                    {t('contact.complaintQrTitle')}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                    {t('contact.complaintQrDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SectionWrapper>
    </>
  )
}