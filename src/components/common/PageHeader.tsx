import { useGsapReveal } from '@/hooks/useGsapReveal'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  subtitle?: string
  children?: React.ReactNode
  titleClassName?: string
  subtitleClassName?: string
  subtitleMark?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  subtitle,
  children,
  titleClassName,
  subtitleClassName,
  subtitleMark,
  className,
}: PageHeaderProps) {
  const contentRef = useGsapReveal<HTMLDivElement>({ mode: 'fade' })

  return (
    <div className={cn('bg-app-primary text-white py-10 sm:py-12 md:py-16', className)}>
      <div ref={contentRef} className="container">
        <h1
          className={cn(
            'mb-2 font-bold md:mb-3',
            titleClassName ?? 'text-[20px] md:text-[35px] lg:text-h1'
          )}
        >
          {title}
        </h1>
        {subtitle && (
          <div className="flex max-w-5xl items-start gap-2.5">
            {subtitleMark && <span className="mt-1 shrink-0 text-blue-100" aria-hidden="true">{subtitleMark}</span>}
            <p
              className={cn(
                'text-[15px] leading-[1.8] text-blue-100 md:text-[16px] lg:text-body-lg',
                subtitleClassName
              )}
            >
              {subtitle}
            </p>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
