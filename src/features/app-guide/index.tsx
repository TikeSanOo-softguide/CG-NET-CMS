import { useTranslation } from 'react-i18next'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { PageHeader } from '@/components/common/PageHeader'
import { SectionHeading, SectionWrapper } from '@/components/common/SectionWrapper'
import { AnimatedCard } from '@/components/common/AnimatedCard'
import { usePageTitle } from '@/hooks/usePageTitle'
import { appGuideContent } from '../../lib/content/guide'
import { useHashScroll } from '@/hooks/useHashScroll'
import CommonTab from '@/components/common/CommonTab'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Wifi } from 'lucide-react'
import { motion } from "motion/react";

// Temporarily hide the complete interactive app guide section.
const SHOW_USER_GUIDE_SECTION = false

export default function AppGuidePage() {
  const { t } = useTranslation()
  usePageTitle(t('appGuide.pageTitle'))
  useHashScroll()
  type GuideCategory = 'register' | 'broadband' | 'bill' | 'topup' | 'transfer'
  const FILTERS: { value: GuideCategory; labelKey: string }[] = [
    { value: 'register', labelKey: 'register' },
    { value: 'broadband', labelKey: 'broadband' },
    { value: 'bill', labelKey: 'bill' },
    { value: 'topup', labelKey: 'topup' },
    { value: 'transfer', labelKey: 'transfer' },
  ]

  const [searchParams, setSearchParams] = useSearchParams()
  const [activeFilter, setActiveFilter] = useState<GuideCategory>(() => {
    const category = searchParams.get('category')
    return FILTERS.find((filter) => filter.value === category)?.value ?? 'register'
  })
  const [activeStep, setActiveStep] = useState(0)
  const [direction, setDirection] = useState(1);
  const [userInteracted, setUserInteracted] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const activeGuide = appGuideContent[activeFilter]
  const totalSteps = activeGuide.steps.length;

  function handleFilterChange(value: string) {
    const category = FILTERS.find((filter) => filter.value === value)?.value
    if (!category) return

    setActiveFilter(category)
    setActiveStep(0)
    setUserInteracted(false)
    setSearchParams({ category })
  }

  useEffect(() => {
    if (!SHOW_USER_GUIDE_SECTION || userInteracted || reduceMotion) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveStep((current) => (current + 1) % totalSteps);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [userInteracted, reduceMotion, totalSteps]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const elements = section.querySelectorAll("[data-pay-reveal]");
    let animation: { kill: () => void } | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      void import("gsap").then(({ gsap }) => {
        animation = gsap.fromTo(elements, { y: reduceMotion ? 0 : 28, opacity: 0 }, { y: 0, opacity: 1, duration: reduceMotion ? 0.01 : 0.75, stagger: reduceMotion ? 0 : 0.12, ease: "power3.out" });
      });
    }, { threshold: 0.15 });
    observer.observe(section);
    return () => { observer.disconnect(); animation?.kill(); };
  }, [reduceMotion]);

  const selectStep = (next: number) => {
    setDirection(next >= activeStep ? 1 : -1);
    setActiveStep((next + totalSteps) % totalSteps);
    setUserInteracted(true);
  };

  return (
    <main>
      <PageHeader title={t('appGuide.title')} subtitle={t('appGuide.subtitle')} />

      <SectionWrapper spacing="compact" className="bg-muted/40">
      {/* App download links */}
      <div
        className="
          pb-10
          grid grid-cols-2
          gap-3
          px-4
          pt-5
          justify-items-center
          min-[660px]:flex
          min-[660px]:justify-center
          min-[660px]:gap-2
        "
      >
        {/* App Store */}
        <a
          href="#"
          aria-label="App Store"
          className="flex w-full items-center justify-center min-[660px]:w-auto"
        >
          <img
            src="/assets/download/AppStore.svg"
            alt="App Store"
            className="h-12 w-auto"
          />
        </a>

        {/* Google Play */}
        <a
          href="#"
          aria-label="Google Play"
          className="flex w-full items-center justify-center min-[660px]:w-auto"
        >
          <img
            src="/assets/download/PlayStore.svg"
            alt="Google Play"
            className="h-12 w-auto"
          />
        </a>

        {/* AppGallery */}
        <a
          href="#"
          aria-label="AppGallery"
          className="col-span-2 flex w-full items-center justify-center min-[660px]:col-span-1 min-[660px]:w-auto"
        >
          <img
            src="/assets/download/AppGallery.svg"
            alt="AppGallery"
            className="h-12 w-auto"
          />
        </a>
      </div>

        <>
          <SectionHeading
            eyebrow={t('appGuide.appGuideEyebrow')}
            title={t('appGuide.appGuideTitle')}
          />
          {/* Overview cards */}
          <div className="grid auto-rows-fr grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 pb-12">
            {appGuideContent.guides.map((guide, index) => {
              const IconComp = guide.icon
              return (
                <AnimatedCard
                  key={guide.id}
                  delay={index * 80}
                  variant="zoom-in"
                  className="h-full rounded-2xl"
                >
                  <div className="h-full group relative overflow-hidden bg-app-surface backdrop-blur-sm border border-border/40 rounded-2xl transition-all duration-700 hover:shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] cursor-pointer">
                    <div className="p-6 sm:p-8 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-8">
                        <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center transition-all duration-500 group-hover:bg-font-blue group-hover:shadow-lg group-hover:shadow-app-blue/20 group-hover:scale-105">
                          <IconComp
                            className="h-6 w-6 text-primary group-hover:text-font-white transition-colors duration-500"
                            aria-hidden="true"
                          />
                        </div>

                        <span className="text-xs font-bold tracking-widest uppercase text-font-muted group-hover:text-font-blue  transition-colors duration-500 mt-1 leading-[1.7]">
                          {t('appGuide.stepBy')} 0{index + 1}
                        </span>
                      </div>

                      <div className="mt-auto">
                        <h3 className="text-[1.15rem] font-semibold tracking-tight  mb-3 group-hover:text-font-blue  transition-colors duration-500">
                          {t(guide.titleKey)}
                        </h3>

                        <p className="text-sm text-font-muted  leading-[1.8]">
                          {t(guide.descriptionKey)}
                        </p>
                      </div>
                    </div>
                  </div>
                </AnimatedCard>
              )
            })}
          </div>

          {SHOW_USER_GUIDE_SECTION && (
            <>
          <SectionHeading
            eyebrow="User Guide"
            title="How to Use the Chen Guang App"
          />

          <CommonTab
            filters={FILTERS}
            activeValue={activeFilter}
            onValueChange={handleFilterChange}
          />

          <section className="overflow-hidden">
            <div className="grid items-center gap-8 lg:grid-cols-[0.8fr_1.1fr] lg:gap-5">
              <div data-pay-reveal className="relative py-0 sm:py-1">
              <div
                className="absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-soft sm:h-64 sm:w-64"
                aria-hidden
              />
              <div className="flex items-center justify-center lg:hidden">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="z-10 h-9 w-9 shrink-0 rounded-full p-0 sm:h-10 sm:w-10"
                  onClick={() => selectStep(activeStep - 1)}
                  aria-label="Previous step"
                >
                  <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>

                <PhonePreview
                  activeStep={activeStep}
                  direction={direction}
                  steps={activeGuide.steps}
                />

                <Button
                  type="button"
                  size="icon"
                  className="z-10 h-9 w-9 shrink-0 rounded-full bg-app-primary p-0 hover:bg-app-primary sm:h-10 sm:w-10"
                  onClick={() => selectStep(activeStep + 1)}
                  aria-label="Next step"
                >
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </div>

              {/* Desktop phone */}
              <div className="hidden lg:block">
                <PhonePreview
                  activeStep={activeStep}
                  direction={direction}
                  steps={activeGuide.steps}
                />
              </div>
            </div>
              <div data-pay-reveal className="mt-4 flex min-w-0 flex-col sm:mt-5 lg:mt-0 lg:self-start">
                <div className="order-2 flex gap-3 overflow-x-auto pb-4 lg:order-1 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0" role="tablist" aria-label="Payment steps">
                  {activeGuide.steps.map((step, index) => {
                    const Icon = step.icon;
                    const active = index === activeStep;
                    return (
                      <button
                        key={step.title}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls="payment-phone-preview"
                        onClick={() => selectStep(index)}
                        className={cn(
                          "hidden w-full rounded-xl border p-4 text-left transition-all duration-300 lg:min-w-0 lg:items-center lg:gap-4",
                          active && "flex items-center gap-4",
                          "lg:flex",
                          active
                            ? "scale-[1] bg-app-primary text-primary-foreground shadow-lift lg:scale-[1]"
                            : "bg-white text-foreground hover:border-app-primary hover:bg-surface",
                        )}
                      >
                        <span className={cn(
                          "grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-sm font-extrabold",
                          active
                            ? "border-primary-foreground/25 bg-primary-foreground/15"
                            : "border-border bg-surface text-muted-foreground"
                        )}>
                          {index + 1}
                        </span>
                        <span className="block min-w-0">
                          <span className="flex items-center gap-2 text-sm font-bold">
                            <Icon className="h-4 w-4" />{step.title}
                          </span>
                          <span className={cn(
                            "mt-1 block text-xs leading-relaxed",
                            active ? "text-primary-foreground/75" : "text-muted-foreground"
                          )}>
                            {step.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="order-1 -mt-10 mb-2 flex items-center justify-center pt-0 sm:pt-1 lg:order-2 lg:mt-0 lg:mb-0 lg:justify-between">
                  <div
                    className="flex gap-1.5"
                    aria-label={`Step ${activeStep + 1} of ${totalSteps}`}
                  >
                    {activeGuide.steps.map((step, index) => (
                      <button
                        key={step.title}
                        type="button"
                        onClick={() => selectStep(index)}
                        aria-label={`Go to step ${index + 1}`}
                        aria-current={index === activeStep ? "step" : undefined}
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-300",
                          index === activeStep
                            ? "w-6 bg-app-primary"
                            : "w-1.5 bg-border hover:bg-muted-foreground"
                        )}
                      />
                    ))}
                  </div>

                  <div className="hidden gap-1 lg:flex">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 p-0"
                      onClick={() => selectStep(activeStep - 1)}
                      aria-label="Previous step"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      type="button"
                      size="icon"
                      className="h-8 w-8 bg-app-primary p-0 hover:bg-app-primary"
                      onClick={() => selectStep(activeStep + 1)}
                      aria-label="Next step"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>
            </>
          )}

          {/* Detailed steps accordion */}
          <h2
            className="text-xl sm:text-2xl font-bold tracking-tight my-6 scroll-mt-24 leading-[1.7]"
            id="detail-step"
          >
            {t('appGuide.overview')}
          </h2>

          <Accordion type="single" collapsible className="space-y-4">
            {appGuideContent.guides.map((guide, index) => {
              const stepsList = t(guide.stepsKey, { returnObjects: true }) as string[]
              return (
                <AccordionItem
                  key={guide.id}
                  value={guide.id}
                  className="bg-app-surface border border-border/60 rounded-xl px-5 shadow-sm transition-all duration-300 data-[state=open]:border-font-blue data-[state=open]:shadow-md overflow-hidden relative"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-font-blue data-[state=open]:bg-border-font-blue transition-colors duration-300" />

                  <AccordionTrigger className="text-left hover:no-underline py-4 pl-2">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-8 h-8 bg-font-blue text-font-white  rounded-lg flex items-center justify-center text-sm font-bold shrink-0"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <span className="font-semibold text-sm sm:text-base min-w-0 text-font-black">
                        {t(guide.titleKey)}
                      </span>
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="pb-5 pt-1 pl-2">
                    <p className="text-sm text-font-muted mb-4 pl-0 sm:pl-11 leading-[2.0]">
                      {t(guide.descriptionKey)}
                    </p>

                    <ol
                      className="pl-0 sm:pl-11 space-y-2.5 leading-[1.7]"
                      aria-label={`Steps for ${t(guide.titleKey)}`}
                    >
                      {stepsList.map((s, i) => (
                        <li
                          key={i}
                          className="text-sm flex items-start gap-2.5 text-font-black leading-[1.7]"
                        >
                          <span
                            className="text-app-black font-semibold shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            {i + 1}.
                          </span>
                          <span className="leading-relaxed">{s}</span>
                        </li>
                      ))}
                    </ol>
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>

          {/* Frequently Asked Questions (FAQ Section) */}
          <div className="mt-16 pb-12" id="faq">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-6 ">
              {t('appGuide.faqTitle')}
            </h2>

            <Accordion type="single" collapsible className="space-y-4">
              {appGuideContent.faqs.map((faq, index) => (
                <AccordionItem
                  key={faq.id}
                  value={`faq-${faq.id}`}
                  className="bg-app-surface border border-border/60 rounded-xl px-5 shadow-sm transition-all duration-300 data-[state=open]:border-font-blue data-[state=open]:shadow-md overflow-hidden relative"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-font-blue transition-colors duration-300" />

                  <AccordionTrigger className="text-left hover:no-underline py-4 pl-2">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-8 h-8 bg-font-blue text-font-white rounded-lg flex items-center justify-center text-sm font-bold shrink-0 shadow-sm"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <span className="font-semibold text-sm sm:text-base min-w-0 leading-[1.8]">
                        {t(faq.questionKey)}
                      </span>
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="pb-5 pt-1 pl-2">
                    <p className="text-sm text-font-muted  pl-0 sm:pl-11 leading-[1.8]">
                      {t(faq.answerKey)}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </>
      </SectionWrapper>
    </main>
  )
}

function PhonePreview({
  activeStep,
  direction,
  steps,
}: {
  activeStep: number;
  direction: number;
  steps: readonly { title: string; image: string }[];
}) {
  const step = steps[activeStep];

  if (!step) return null;

  return (
    <div className="relative mx-auto w-[200px] sm:w-[220px] md:w-[306px]">
      {/* Phone frame */}
      <div
        id="payment-phone-preview"
        className="relative rounded-[2.25rem] border-[6px] border-orange-600 bg-font-black p-1.5 shadow-lift"
      >
        <div className="relative h-[400px] overflow-hidden rounded-[1.8rem] bg-background sm:h-[440px] md:h-[560px]">
          {/* Dynamic Island */}
          <div
            className="absolute left-1/2 top-2 z-20 h-5 w-20 -translate-x-1/2 rounded-full bg-font-black"
            aria-hidden
          />

          {/* Status bar */}
          <div className="flex h-10 items-center justify-between px-5 pt-2 text-[8px] font-bold text-foreground">
            <span>9:41</span>

            <div className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-sm border border-foreground" />
              <Wifi className="h-3 w-3" />
            </div>
          </div>

          {/* Screenshot */}
          <AnimatePresence
            mode="wait"
            initial={false}
            custom={direction}
          >
            <motion.div
              key={activeStep}
              initial={{
                opacity: 0,
                x: direction > 0 ? 40 : -40,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: direction > 0 ? -40 : 40,
              }}
              transition={{
                duration: 0.3,
                ease: "easeOut",
              }}
              className="h-[calc(100%-40px)] overflow-hidden"
            >
              <img
                src={step.image}
                alt={step.title}
                className="h-full w-full object-cover object-top"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
