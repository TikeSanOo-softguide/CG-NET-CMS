import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import CommonDropdown from '@/components/common/CommonDropDown'
import { usePageTitle } from '@/hooks/usePageTitle'
import { toast } from '@/hooks/useToast'
import { Card, CardContent } from '@/components/ui/card'
import { ApiError } from '@/lib/api/errors'
import { submitDeleteAccountRequest } from '@/lib/api/delete-account.api'
import { AlertTriangle, Check, CheckCircle2, ShieldCheck, UserRoundX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const fieldClassName =
  'w-full rounded-xl border border-input bg-background px-3.5 text-[15px] text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/30 focus-visible:border-app-primary/50'
const myanmarPhoneRegex = /^\+959\d{7,9}$/
const chinaPhoneRegex = /^\+861[3-9]\d{9}$/

type PhoneCountry = 'mm' | 'cn'

export default function DeleteAccountPage() {
  const { t } = useTranslation()
  const title = t('deleteAccount.title')
  const successTitle = t('deleteAccount.successTitle')
  const [reason, setReason] = useState('')
  const [username, setUsername] = useState('')
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountry>('mm')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [additionalInformation, setAdditionalInformation] = useState('')
  const [consent, setConsent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [validationErrors, setValidationErrors] = useState({
    username: false,
    phoneNumber: false,
    phoneNumberInvalid: false,
    reason: false,
    consent: false,
  })
  const reasonOptions = [
    { value: 'no-longer-needed', label: t('deleteAccount.reasonNoLongerNeeded') },
    { value: 'privacy', label: t('deleteAccount.reasonPrivacy') },
    { value: 'switching', label: t('deleteAccount.reasonSwitching') },
    { value: 'other', label: t('deleteAccount.reasonOther') },
  ]

  usePageTitle(requestSubmitted ? successTitle : title)

  useEffect(() => {
    if (requestSubmitted) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [requestSubmitted])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const digits = phoneNumber.replace(/\D/g, '')
    const nationalPhoneNumber = phoneCountry === 'mm' ? digits.replace(/^0/, '') : digits
    const internationalPhoneNumber = `${phoneCountry === 'mm' ? '+95' : '+86'}${nationalPhoneNumber}`
    const isPhoneNumberValid =
      phoneCountry === 'mm'
        ? myanmarPhoneRegex.test(internationalPhoneNumber)
        : chinaPhoneRegex.test(internationalPhoneNumber)
    const errors = {
      username: !username.trim(),
      phoneNumber: !phoneNumber.trim(),
      phoneNumberInvalid: Boolean(phoneNumber.trim()) && !isPhoneNumberValid,
      reason: !reason,
      consent: !consent,
    }

    setValidationErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setIsSubmitting(true)

    try {
      const additionalInfo = additionalInformation.trim()
      await submitDeleteAccountRequest({
        username: username.trim(),
        phone_number: internationalPhoneNumber,
        reason,
        ...(additionalInfo ? { additional_information: additionalInfo } : {}),
      })

      setRequestSubmitted(true)
    } catch (error) {
      toast({
        title: t('deleteAccount.errorTitle'),
        description: error instanceof ApiError ? error.message : t('deleteAccount.submitError'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (requestSubmitted) {
    return (
      <main>
        <PageHeader
          title={successTitle}
          titleClassName="!mb-1 text-lg tracking-tight sm:text-[21px] md:text-[25px] lg:text-[30px]"
        />
        <section className="container py-8 sm:py-10 md:py-12">
          <Card className="mx-auto max-w-xl rounded-xl border border-white bg-app-surface text-card-foreground shadow-soft">
            <CardContent className="flex flex-col items-center gap-5 p-7 text-center sm:p-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 aria-hidden="true" className="h-8 w-8" />
              </div>
              <Badge variant="outline" className="gap-1.5 border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {successTitle}
              </Badge>
              <p className="max-w-md text-[15px] leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {t('deleteAccount.successDescription')}
              </p>
              <Link
                to="/delete-account"
                onClick={() => {
                  setRequestSubmitted(false)
                  setUsername('')
                  setPhoneCountry('mm')
                  setPhoneNumber('')
                  setReason('')
                  setAdditionalInformation('')
                  setConsent(false)
                  setValidationErrors({
                    username: false,
                    phoneNumber: false,
                    phoneNumberInvalid: false,
                    reason: false,
                    consent: false,
                  })
                }}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-app-primary px-6 text-sm font-semibold tracking-wide text-primary-foreground transition-colors hover:bg-app-primary/90"
              >
                {t('nav.home')}
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    )
  }

  return (
    <main>
      <PageHeader
        title={title}
        subtitle={t('deleteAccount.requestDescription')}
        titleClassName="!mb-1 text-lg tracking-tight sm:text-[21px] md:text-[25px] lg:text-[30px]"
        subtitleClassName="text-[13px] leading-5 tracking-normal md:text-sm md:leading-5 lg:text-[15px] lg:leading-6"
        subtitleMark={<Check className="h-4 w-4" strokeWidth={2.5} />}
      />
      <section className="container py-7 sm:py-9 md:py-12">
        <div className="mx-auto grid max-w-3xl grid-cols-1 items-center gap-4">
          <Card className="overflow-hidden rounded-xl border border-app-primary/15 bg-app-surface text-card-foreground shadow-soft">
            <CardContent className="space-y-5 p-4 pt-3 sm:space-y-6 sm:p-6 sm:pt-5 md:p-8 md:pt-6">
              <form onSubmit={handleSubmit} className="space-y-5 tracking-normal sm:space-y-6" noValidate>
                <header className="flex flex-col items-start gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-app-primary/15 to-app-primary/[0.04] text-app-primary ring-1 ring-inset ring-app-primary/10 sm:h-12 sm:w-12">
                    <UserRoundX aria-hidden="true" className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                      <h2 className="min-w-0 text-base font-bold leading-tight tracking-tight text-app-primary sm:text-lg md:text-xl">{t('deleteAccount.requestTitle')}</h2>
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-muted-foreground sm:mt-1.5 sm:text-sm sm:leading-6 md:text-[15px]">
                      {t('deleteAccount.requestDescription')}
                    </p>
                  </div>
                </header>

                <section className="rounded-2xl bg-app-primary/[0.045] p-3.5 sm:p-4">
                  <div className="mb-2">
                    <Badge variant="outline" className="gap-1.5 rounded-full border-app-primary/15 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-app-primary sm:text-xs">
                      <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                      {t('deleteAccount.identityVerification')}
                    </Badge>
                  </div>
                  <p className="text-[13px] leading-5 text-muted-foreground sm:text-sm sm:leading-6 md:text-[15px]">
                    {t('deleteAccount.identityDescription')}
                  </p>
                </section>

                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <label htmlFor="account-username" className="text-sm font-semibold tracking-normal text-foreground sm:text-[15px]">
                      {t('deleteAccount.username')}
                    </label>
                    <input
                      id="account-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      aria-invalid={validationErrors.username}
                      aria-describedby={validationErrors.username ? 'account-username-error' : undefined}
                      onChange={(event) => {
                        setUsername(event.target.value)
                        if (event.target.value.trim()) {
                          setValidationErrors((previous) => ({ ...previous, username: false }))
                        }
                      }}
                      className={`${fieldClassName} h-11`}
                      placeholder={t('deleteAccount.usernamePlaceholder')}
                    />
                    {validationErrors.username && (
                      <p id="account-username-error" role="alert" className="text-sm text-destructive">
                        {t('deleteAccount.usernameRequired')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="registered-phone" className="text-sm font-semibold tracking-normal text-foreground sm:text-[15px]">
                      {t('deleteAccount.registeredPhone')}
                    </label>
                    <div className="flex gap-2">
                      <div className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-input bg-background px-3 focus:border-0 focus:shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0">
                        <img
                          src={`/assets/flags/${phoneCountry}.svg`}
                          alt=""
                          className="h-4 w-6 rounded-sm object-cover"
                        />
                        <select
                          aria-label={t('deleteAccount.phoneCountry')}
                          value={phoneCountry}
                          onChange={(event) => {
                            const value = event.currentTarget.value
                            if (value === 'mm' || value === 'cn') {
                              setPhoneCountry(value)
                              setValidationErrors((previous) => ({
                                ...previous,
                                phoneNumber: false,
                                phoneNumberInvalid: false,
                              }))
                            }
                          }}
                          className="h-full border-0 bg-transparent text-sm font-medium text-foreground outline-none focus:border-0 focus:shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
                        >
                          <option value="mm">+95</option>
                          <option value="cn">+86</option>
                        </select>
                      </div>
                      <input
                        id="registered-phone"
                        name="phone_number"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={phoneNumber}
                        aria-invalid={
                          validationErrors.phoneNumber || validationErrors.phoneNumberInvalid
                        }
                        aria-describedby={
                          validationErrors.phoneNumber || validationErrors.phoneNumberInvalid
                            ? 'registered-phone-error'
                            : undefined
                        }
                        onChange={(event) => {
                          setPhoneNumber(event.target.value.replace(/\D/g, ''))
                          setValidationErrors((previous) => ({
                            ...previous,
                            phoneNumber: false,
                            phoneNumberInvalid: false,
                          }))
                        }}
                        className={`${fieldClassName} h-11 min-w-0 flex-1`}
                        placeholder={t('deleteAccount.phonePlaceholder')}
                      />
                    </div>
                    {(validationErrors.phoneNumber || validationErrors.phoneNumberInvalid) && (
                      <p
                        id="registered-phone-error"
                        role="alert"
                        className="text-sm text-destructive"
                      >
                        {t(
                          validationErrors.phoneNumber
                            ? 'deleteAccount.phoneRequired'
                            : 'deleteAccount.phoneInvalid'
                        )}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="deletion-reason" className="text-sm font-semibold tracking-normal text-foreground sm:text-[15px]">
                      {t('deleteAccount.reasonLabel')}
                    </label>
                    <CommonDropdown
                      value={reason}
                      options={reasonOptions}
                      placeholder={t('deleteAccount.reasonPlaceholder')}
                      className="[&_button]:text-base"
                      onChange={(value) => {
                        setReason(value)
                        if (value) {
                          setValidationErrors((previous) => ({ ...previous, reason: false }))
                        }
                      }}
                    />
                    {validationErrors.reason && (
                      <p role="alert" className="text-sm text-destructive">
                        {t('deleteAccount.reasonRequired')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="additional-information" className="text-sm font-semibold tracking-normal text-foreground sm:text-[15px]">
                      {t('deleteAccount.additionalInformation')}
                    </label>
                    <textarea
                      id="additional-information"
                      name="additional_information"
                      rows={3}
                      value={additionalInformation}
                      onChange={(event) => setAdditionalInformation(event.target.value)}
                      className={`${fieldClassName} min-h-24 resize-y py-3`}
                      placeholder={t('deleteAccount.additionalPlaceholder')}
                    />
                  </div>
                </div>

                <section className="space-y-3 rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 sm:p-5">
                  <h3 className="flex items-center gap-2.5 text-sm font-semibold text-amber-950 sm:text-[15px]">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                      <AlertTriangle aria-hidden="true" className="h-4 w-4" />
                    </span>
                    {t('deleteAccount.importantNotice')}
                  </h3>
                  <p className="text-sm leading-6 text-amber-950/75 sm:text-[15px] sm:leading-7">
                    {t('deleteAccount.noticeDescription')}
                  </p>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-white/70 p-3 text-sm leading-6 text-foreground sm:text-[15px] sm:leading-7">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 shrink-0 accent-app-primary"
                      checked={consent}
                      aria-invalid={validationErrors.consent}
                      aria-describedby={validationErrors.consent ? 'consent-error' : undefined}
                      onChange={(event) => {
                        const checked = event.target.checked
                        setConsent(checked)
                        if (checked) {
                          setValidationErrors((previous) => ({ ...previous, consent: false }))
                        }
                      }}
                    />
                    <span>{t('deleteAccount.consent')}</span>
                  </label>
                  {validationErrors.consent && (
                    <p id="consent-error" role="alert" className="text-sm text-destructive">
                      {t('deleteAccount.consentRequired')}
                    </p>
                  )}
                </section>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="h-10 w-full rounded-xl bg-app-primary px-4 text-sm font-semibold tracking-normal text-primary-foreground transition-all hover:bg-app-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:px-4 sm:text-[15px] md:text-base"
                >
                  {t(
                    isSubmitting ? 'deleteAccount.submittingRequest' : 'deleteAccount.submitRequest'
                  )}
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  )
}
