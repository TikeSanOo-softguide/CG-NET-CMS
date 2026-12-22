import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Check } from 'lucide-react'
import { normalizeLanguage } from '@/lib/i18n'
import { usePageTitle } from '@/hooks/usePageTitle'
import { PageHeader } from '@/components/common/PageHeader'

type LegalKind = 'terms' | 'privacy'

function inlineText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>
    }
    const markdownLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (markdownLink) {
      const isEmail = markdownLink[2].startsWith('mailto:')
      return <a key={index} href={markdownLink[2]} target={isEmail ? undefined : '_blank'} rel={isEmail ? undefined : 'noreferrer'} className="mx-0.5 inline rounded-md bg-primary/[0.06] px-1.5 py-0.5 font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:bg-primary/10 hover:decoration-primary">{markdownLink[1]}</a>
    }
    if (/^https?:\/\//.test(part)) {
      return <a key={index} href={part} target="_blank" rel="noreferrer" className="mx-0.5 inline break-all rounded-md bg-primary/[0.06] px-1.5 py-0.5 font-medium text-primary underline decoration-primary/30 underline-offset-4 transition-colors hover:bg-primary/10 hover:decoration-primary">{part}</a>
    }
    return part
  })
}

function DocumentText({ source }: { source: string }) {
  const lines = useMemo(() => source.split(/\r?\n/), [source])

  let section = -1
  return <div className="legal-document text-slate-700">
    {lines.map((line, index) => {
      const value = line.trim()
      if (!value || value === '---') return null
      if (value.startsWith('# ')) return null
      if (value.startsWith('### ')) return <h3 key={index} className="mb-2 mt-5 text-base font-semibold leading-snug tracking-normal text-foreground sm:mb-2 sm:mt-6 sm:text-lg">{inlineText(value.slice(4))}</h3>
      if (value.startsWith('## ')) {
        section += 1
        return <h2 key={index} className="mb-2 mt-6 flex items-start gap-2.5 text-lg font-semibold leading-snug tracking-normal text-primary sm:mb-3 sm:mt-8 sm:gap-3 sm:text-xl">
          <span className="mt-1 h-5 w-1 shrink-0 rounded-full bg-primary sm:mt-1.5" aria-hidden="true" />
          <span>{inlineText(value.slice(3))}</span>
        </h2>
      }
      if (/^[-*] /.test(value)) {
        const previous = lines[index - 1]?.trim()
        if (previous && /^[-*] /.test(previous)) return null
        let end = index
        while (end < lines.length && /^[-*] /.test(lines[end].trim())) end += 1
        const items = lines.slice(index, end).map((item) => item.trim().slice(2))
        return <ul key={index} className="my-3 list-disc space-y-1 pl-5 text-[0.9375rem] leading-[1.4] text-muted-foreground marker:text-primary sm:my-4 sm:space-y-1 sm:pl-6 sm:text-base sm:leading-6">{items.map((item, itemIndex) => <li key={itemIndex} className="pl-1 sm:pl-1.5">{inlineText(item)}</li>)}</ul>
      }
      if (value.startsWith('**') && value.endsWith('**')) return <p key={index} className="my-4 rounded-xl bg-primary/[0.04] px-4 py-2.5 text-sm font-medium leading-5 text-foreground sm:my-4 sm:px-5 sm:py-3 sm:text-base sm:leading-6">{inlineText(value)}</p>
      if (/^\*\*.*\*\*:/.test(value)) return <p key={index} className="my-2 text-[0.9375rem] leading-[1.4] text-muted-foreground sm:text-base sm:leading-6">{inlineText(value)}</p>
      return <p key={index} className="my-2.5 text-[0.9375rem] leading-[1.4] text-muted-foreground sm:my-3 sm:text-base sm:leading-6">{inlineText(value)}</p>
    })}
    {!source && <p className="text-slate-500">Document unavailable.</p>}
  </div>
}

export default function LegalPage({ kind }: { kind: LegalKind }) {
  const { t, i18n } = useTranslation()
  const language = normalizeLanguage(i18n.resolvedLanguage || i18n.language)
  const title = t(`legal.${kind}Title`)
  const localizedSource = t(`legal.documents.${kind}`, { lng: language, defaultValue: '' })
  const source = localizedSource || t(`legal.documents.${kind}`, { lng: 'en', defaultValue: '' })
  usePageTitle(`${title} - Chen Guang`)

  return <>
    <PageHeader
      title={title}
      subtitle={t(`legal.${kind}Subtitle`)}
      className="!py-7 sm:!py-8 md:!py-9"
      titleClassName="!mb-1 text-[18px] sm:text-[21px] md:text-[25px] lg:text-[30px]"
      subtitleClassName="text-[13px] leading-5 md:text-sm md:leading-5 lg:text-[15px] lg:leading-6"
      subtitleMark={<Check className="h-4 w-4" strokeWidth={2.5} />}
    />
    <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
    <article className="overflow-hidden rounded-2xl border border-primary/15 bg-white sm:rounded-3xl">
      <div className="mx-auto max-w-6xl px-2 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-8">
        <DocumentText source={source} />
      </div>
    </article>
    </main>
  </>
}
