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
      return <a key={index} href={markdownLink[2]} target={isEmail ? undefined : '_blank'} rel={isEmail ? undefined : 'noreferrer'} className="mx-0.5 inline rounded-md bg-app-primary/[0.05] px-1.5 py-0.5 font-medium text-app-primary underline decoration-app-primary/25 underline-offset-4 transition-colors hover:bg-app-primary/[0.08] hover:decoration-app-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/20 focus-visible:ring-offset-0">{markdownLink[1]}</a>
    }
    if (/^https?:\/\//.test(part)) {
      return <a key={index} href={part} target="_blank" rel="noreferrer" className="mx-0.5 inline break-all rounded-md bg-app-primary/[0.05] px-1.5 py-0.5 font-medium text-app-primary underline decoration-app-primary/25 underline-offset-4 transition-colors hover:bg-app-primary/[0.08] hover:decoration-app-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/20 focus-visible:ring-offset-0">{part}</a>
    }
    return part
  })
}

function DocumentText({ source }: { source: string }) {
  const lines = useMemo(() => source.split(/\r?\n/), [source])

  return <div className="legal-document min-w-0 break-words text-slate-700 [overflow-wrap:anywhere]">
    {lines.map((line, index) => {
      const value = line.trim()
      if (!value || value === '---') return null
      if (value.startsWith('# ')) return null
      if (value.startsWith('### ')) return <h3 key={index} className="mb-2 mt-5 text-base font-semibold leading-snug tracking-tight text-foreground sm:mb-3 sm:mt-7 sm:text-lg">{inlineText(value.slice(4))}</h3>
      if (value.startsWith('## ')) {
        return <h2 key={index} className="mb-3 mt-8 flex items-start gap-3 border-b border-border/60 pb-3 text-lg font-semibold leading-snug tracking-tight text-primary sm:mb-4 sm:mt-11 sm:gap-3 sm:text-xl md:text-[1.375rem]">
          <span className="mt-1 h-5 w-1 shrink-0 rounded-full bg-app-primary sm:mt-1.5" aria-hidden="true" />
          <span>{inlineText(value.slice(3))}</span>
        </h2>
      }
      if (/^[-*] /.test(value)) {
        const previous = lines[index - 1]?.trim()
        if (previous && /^[-*] /.test(previous)) return null
        let end = index
        while (end < lines.length && /^[-*] /.test(lines[end].trim())) end += 1
        const items = lines.slice(index, end).map((item) => item.trim().slice(2))
        return <ul key={index} className="my-3 list-disc space-y-2 pl-5 text-[0.9375rem] leading-6 text-muted-foreground marker:text-primary sm:my-4 sm:space-y-2 sm:pl-6 sm:text-base sm:leading-7">{items.map((item, itemIndex) => <li key={itemIndex} className="pl-1 sm:pl-1.5">{inlineText(item)}</li>)}</ul>
      }
      if (value.startsWith('**') && value.endsWith('**')) return <p key={index} className="my-4 w-fit max-w-full rounded-xl bg-app-primary/[0.04] px-4 py-2.5 text-sm font-medium leading-5 text-foreground sm:my-5 sm:px-5 sm:py-3 sm:text-base sm:leading-6">{inlineText(value)}</p>
      if (/^\*\*.*\*\*:/.test(value)) return <p key={index} className="my-2.5 text-base leading-7 text-muted-foreground sm:text-[17px]">{inlineText(value)}</p>
      return <p key={index} className="my-3 text-base leading-7 text-muted-foreground sm:my-4 sm:text-[17px]">{inlineText(value)}</p>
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
      className="!py-8 sm:!py-10 md:!py-12"
      titleClassName="!mb-2 text-xl leading-tight tracking-tight sm:text-2xl md:text-3xl lg:text-4xl"
      subtitleClassName="text-sm leading-6 md:text-base md:leading-7"
      subtitleMark={<Check className="h-4 w-4" strokeWidth={2.5} />}
    />
    <main className="mx-auto w-full max-w-7xl bg-white px-3 py-5 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-5xl px-1 py-2 sm:px-4 sm:py-4 lg:px-8">
        <DocumentText source={source} />
      </div>
    </main>
  </>
}
