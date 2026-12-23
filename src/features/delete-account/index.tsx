import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import CommonDropdown from '@/components/common/CommonDropDown'
import { usePageTitle } from '@/hooks/usePageTitle'
import { toast } from '@/hooks/useToast'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api/errors'
import { submitDeleteAccountRequest } from '@/lib/api/delete-account.api'
import { AlertCircle, AlertTriangle, Check, CheckCircle2, ChevronDown, LoaderCircle, ShieldCheck, Trash2, UserRoundX, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const compactFieldClassName =
  'h-11 rounded-lg border-input bg-white px-3.5 text-[15px] font-normal leading-6 text-slate-900 placeholder:text-sm placeholder:text-slate-500'
const errorMessageClassName = 'flex items-start gap-1.5 text-xs font-medium leading-5 text-red-600'
const myanmarPhoneRegex = /^\+959\d{7,9}$/
const chinaPhoneRegex = /^\+861[3-9]\d{9}$/

type PhoneCountry = 'mm' | 'cn'
type ValidationField = 'username' | 'phoneNumber' | 'reason' | 'consent'

const initialTouched: Record<ValidationField, boolean> = {
  username: false,
  phoneNumber: false,
  reason: false,
  consent: false,
}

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
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [touched, setTouched] = useState<Record<ValidationField, boolean>>(initialTouched)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const reasonOptions = [
    { value: 'no-longer-needed', label: t('deleteAccount.reasonNoLongerNeeded') },
    { value: 'privacy', label: t('deleteAccount.reasonPrivacy') },
    { value: 'switching', label: t('deleteAccount.reasonSwitching') },
    { value: 'other', label: t('deleteAccount.reasonOther') },
  ]

  const phoneDigits = phoneNumber.replace(/\D/g, '')
  const nationalPhoneNumber = phoneCountry === 'mm' ? phoneDigits.replace(/^0/, '') : phoneDigits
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
  const isValid = !errors.username && !errors.phoneNumber && !errors.phoneNumberInvalid && !errors.reason && !errors.consent
  const showUsernameError = touched.username && errors.username
  const showPhoneError = touched.phoneNumber && (errors.phoneNumber || errors.phoneNumberInvalid)
  const showReasonError = touched.reason && errors.reason
  const showConsentError = touched.consent && errors.consent

  usePageTitle(requestSubmitted ? successTitle : title)

  useEffect(() => {
    if (requestSubmitted) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [requestSubmitted])

  useEffect(() => {
    function resizeTextarea() {
      const element = textareaRef.current
      if (!element) return
      element.style.height = 'auto'
      element.style.height = `${Math.min(Math.max(element.scrollHeight, 104), 240)}px`
    }

    resizeTextarea()
    window.addEventListener('resize', resizeTextarea)
    return () => window.removeEventListener('resize', resizeTextarea)
  }, [additionalInformation, requestSubmitted])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ username: true, phoneNumber: true, reason: true, consent: true })
    if (!isValid) return

    setShowConfirmation(true)
  }

  function resetForm() {
    setRequestSubmitted(false)
    setShowConfirmation(false)
    setUsername('')
    setPhoneCountry('mm')
    setPhoneNumber('')
    setReason('')
    setAdditionalInformation('')
    setConsent(false)
    setTouched(initialTouched)
  }

  async function confirmDelete() {
    const digits = phoneNumber.replace(/\D/g, '')
    const nationalNumber = phoneCountry === 'mm' ? digits.replace(/^0/, '') : digits
    const internationalNumber = `${phoneCountry === 'mm' ? '+95' : '+86'}${nationalNumber}`

    setIsSubmitting(true)

    try {
      const additionalInfo = additionalInformation.trim()
      await submitDeleteAccountRequest({
        username: username.trim(),
        phone_number: internationalNumber,
        reason,
        ...(additionalInfo ? { additional_information: additionalInfo } : {}),
      })

      setShowConfirmation(false)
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
      <main className="bg-white">
        <PageHeader
          title={successTitle}
          className="!py-7 sm:!py-9 md:!py-11"
          titleClassName="!mb-0 text-xl font-semibold tracking-tight sm:text-2xl md:text-3xl"
        />
        <section className="bg-white py-7 sm:py-9 md:py-11">
          <div className="container">
            <Card className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-card-foreground shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_54px_-36px_rgba(15,23,42,0.28)]">
              <div
                className="h-1 w-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500"
                aria-hidden="true"
              />
              <CardContent className="relative flex flex-col items-center gap-4 px-5 py-8 text-center sm:px-9 sm:py-10">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.10),transparent_65%)]"
                  aria-hidden="true"
                />
                <div className="relative">
                  <span
                    className="absolute inset-0 -m-2 rounded-[20px] bg-emerald-100/60 blur-md"
                    aria-hidden="true"
                  />
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50 to-white text-emerald-600 shadow-[0_10px_24px_-14px_rgba(5,150,105,0.45)]">
                    <CheckCircle2 aria-hidden="true" className="h-8 w-8" strokeWidth={1.9} />
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="relative gap-1.5 border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                >
                  <Check aria-hidden="true" className="h-3 w-3" />
                  {successTitle}
                </Badge>
                <p className="relative max-w-md text-[15px] leading-7 text-slate-600 sm:text-base">
                  {t('deleteAccount.successDescription')}
                </p>
                <div className="relative mt-1 flex w-full max-w-md items-start gap-2.5 rounded-xl border border-slate-200/75 bg-slate-50/80 p-3.5 text-left">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-app-primary/10 bg-app-primary/[0.06] text-app-primary">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800">
                      {t('deleteAccount.identityVerification')}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">
                      {t('deleteAccount.identityDescription')}
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  className="relative mt-2 h-11 w-full rounded-lg bg-app-primary px-6 text-sm font-medium text-white shadow-none transition-colors hover:bg-app-primary/90 sm:w-auto"
                >
                  <Link to="/delete-account" onClick={resetForm}>
                    {t('nav.home')}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="bg-white">
      <PageHeader
        title={title}
        subtitle={t('deleteAccount.requestDescription')}
        className="!py-7 sm:!py-9 md:!py-11"
        titleClassName="!mb-1.5 text-xl font-semibold tracking-tight sm:text-2xl md:text-3xl"
        subtitleClassName="text-sm font-normal leading-6 tracking-normal !text-blue-100 sm:text-[15px] sm:leading-7"
        subtitleMark={<Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
      />
      <section className="bg-white py-7 sm:py-9 md:py-11">
        <div className="container">
          <Card className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-slate-200/80 bg-white text-card-foreground shadow-none">
            <CardContent className="p-4 sm:p-6 md:p-7">
              <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6" noValidate>
                <header className="flex items-start gap-3.5 border-b border-slate-100 pb-4 sm:pb-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-app-primary/15 bg-gradient-to-br from-app-primary/[0.12] to-app-primary/[0.03] text-app-primary">
                    <UserRoundX aria-hidden="true" className="h-5 w-5" strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                      <h2 className="text-base font-semibold leading-snug tracking-tight text-slate-950 sm:text-lg">
                        {t('deleteAccount.requestTitle')}
                      </h2>
                      <Badge
                        variant="outline"
                        className="gap-1 rounded-full border-app-primary/15 bg-app-primary/[0.06] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-app-primary"
                      >
                        <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                        {t('deleteAccount.identityVerification')}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-5 text-slate-500 sm:text-sm">
                      {t('deleteAccount.identityDescription')}
                    </p>
                  </div>
                </header>

                <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 md:gap-x-4 md:gap-y-5">
                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="account-username" className="block text-[13px] font-medium text-slate-700">
                      {t('deleteAccount.username')}
                    </Label>
                    <Input
                      id="account-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      disabled={isSubmitting}
                      aria-invalid={showUsernameError}
                      aria-describedby={showUsernameError ? 'account-username-error' : undefined}
                      onChange={(event) => setUsername(event.target.value)}
                      onBlur={() => setTouched((previous) => ({ ...previous, username: true }))}
                      className={compactFieldClassName}
                      placeholder={t('deleteAccount.usernamePlaceholder')}
                    />
                    {showUsernameError && (
                      <p id="account-username-error" role="alert" className={errorMessageClassName}>
                        <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{t('deleteAccount.usernameRequired')}</span>
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5">
                    <Label htmlFor="registered-phone" className="block text-[13px] font-medium text-slate-700">
                      {t('deleteAccount.registeredPhone')}
                    </Label>
                    <div
                      className={cn(
                        'flex h-11 w-full items-stretch overflow-hidden rounded-lg border bg-white transition-colors duration-150 focus-within:ring-2 focus-within:ring-offset-0',
                        showPhoneError
                          ? 'border-red-400 focus-within:border-red-500 focus-within:ring-red-500/15'
                          : 'border-input hover:border-slate-300 focus-within:border-app-primary focus-within:ring-app-primary/15'
                      )}
                    >
                      <div className="relative flex shrink-0 items-center gap-1.5 border-r border-slate-200 pl-3 pr-1.5">
                        <img
                          src={`/assets/flags/${phoneCountry}.svg`}
                          alt=""
                          className="h-3.5 w-5 shrink-0 rounded-[2px] object-cover"
                        />
                        <select
                          aria-label={t('deleteAccount.phoneCountry')}
                          value={phoneCountry}
                          disabled={isSubmitting}
                          onChange={(event) => {
                            const value = event.currentTarget.value
                            if (value === 'mm' || value === 'cn') {
                              setPhoneCountry(value)
                            }
                          }}
                          className="h-full cursor-pointer appearance-none bg-transparent pl-0.5 pr-5 text-[13px] font-medium text-slate-700 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:text-slate-400"
                        >
                          <option value="mm">+95</option>
                          <option value="cn">+86</option>
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-slate-400"
                        />
                      </div>
                      <input
                        id="registered-phone"
                        name="phone_number"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        value={phoneNumber}
                        disabled={isSubmitting}
                        aria-invalid={showPhoneError}
                        aria-describedby={showPhoneError ? 'registered-phone-error' : undefined}
                        onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
                        onBlur={() => setTouched((previous) => ({ ...previous, phoneNumber: true }))}
                        className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-[15px] leading-6 text-slate-900 outline-none placeholder:text-sm placeholder:text-slate-500 focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 disabled:placeholder:text-slate-400"
                        placeholder={t('deleteAccount.phonePlaceholder')}
                      />
                    </div>
                    {showPhoneError && (
                      <p id="registered-phone-error" role="alert" className={errorMessageClassName}>
                        <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          {t(errors.phoneNumber ? 'deleteAccount.phoneRequired' : 'deleteAccount.phoneInvalid')}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5 md:col-span-2">
                    <Label htmlFor="deletion-reason" className="block text-[13px] font-medium text-slate-700">
                      {t('deleteAccount.reasonLabel')}
                    </Label>
                    <CommonDropdown
                      id="deletion-reason"
                      value={reason}
                      options={reasonOptions}
                      placeholder={t('deleteAccount.reasonPlaceholder')}
                      invalid={showReasonError}
                      describedBy={showReasonError ? 'deletion-reason-error' : undefined}
                      disabled={isSubmitting}
                      onBlur={() => setTouched((previous) => ({ ...previous, reason: true }))}
                      onChange={(value) => {
                        setReason(value)
                        setTouched((previous) => ({ ...previous, reason: true }))
                      }}
                    />
                    {showReasonError && (
                      <p id="deletion-reason-error" role="alert" className={errorMessageClassName}>
                        <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{t('deleteAccount.reasonRequired')}</span>
                      </p>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1.5 md:col-span-2">
                    <Label htmlFor="additional-information" className="block text-[13px] font-medium text-slate-700">
                      {t('deleteAccount.additionalInformation')}
                    </Label>
                    <Textarea
                      ref={textareaRef}
                      id="additional-information"
                      name="additional_information"
                      rows={4}
                      value={additionalInformation}
                      disabled={isSubmitting}
                      onChange={(event) => setAdditionalInformation(event.target.value)}
                      className="min-h-[104px] max-h-[240px] resize-none overflow-y-auto rounded-lg border-input bg-white px-3.5 py-2.5 text-[15px] font-normal leading-6 text-slate-900 placeholder:text-sm placeholder:text-slate-500"
                      placeholder={t('deleteAccount.additionalPlaceholder')}
                    />
                  </div>
                </div>

                <section className="rounded-lg border border-amber-200/70 bg-amber-50/50 p-3.5 sm:p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-700">
                      <AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />
                    </span>
                    {t('deleteAccount.importantNotice')}
                  </h3>
                  <p className="mt-2 text-[13px] leading-6 text-amber-900/80 sm:pl-8">
                    {t('deleteAccount.noticeDescription')}
                  </p>
                  <div className="mt-3 sm:pl-8">
                    <label
                      className={cn(
                        'flex items-start gap-2.5 rounded-lg border bg-white p-2.5 text-[13px] leading-5 text-slate-700 transition-colors duration-150',
                        isSubmitting ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                        showConsentError
                          ? 'border-red-300'
                          : 'border-amber-200/60 hover:border-amber-300/70'
                      )}
                    >
                      <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        <input
                          type="checkbox"
                          className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-slate-300 bg-white transition-colors duration-150 checked:border-red-600 checked:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/25 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 aria-[invalid=true]:border-red-400"
                          checked={consent}
                          disabled={isSubmitting}
                          aria-invalid={showConsentError}
                          aria-describedby={showConsentError ? 'consent-error' : undefined}
                          onChange={(event) => {
                            setConsent(event.target.checked)
                            setTouched((previous) => ({ ...previous, consent: true }))
                          }}
                        />
                        <Check
                          aria-hidden="true"
                          strokeWidth={3}
                          className="pointer-events-none absolute h-2.5 w-2.5 text-white opacity-0 transition-opacity peer-checked:opacity-100 peer-disabled:opacity-40"
                        />
                      </span>
                      <span className="min-w-0">{t('deleteAccount.consent')}</span>
                    </label>
                    {showConsentError && (
                      <p id="consent-error" role="alert" className={cn(errorMessageClassName, 'mt-1.5')}>
                        <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{t('deleteAccount.consentRequired')}</span>
                      </p>
                    )}
                  </div>
                </section>

                <div className="space-y-2">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !isValid}
                    aria-busy={isSubmitting}
                    aria-describedby={!isValid ? 'delete-account-form-hint' : undefined}
                    className="h-11 w-full rounded-lg bg-red-600 px-4 text-sm font-medium text-white shadow-none transition-colors hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500/25 disabled:pointer-events-none disabled:border disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-100"
                  >
                    {isSubmitting ? (
                      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 aria-hidden="true" className="h-4 w-4" />
                    )}
                    {t(isSubmitting ? 'deleteAccount.submittingRequest' : 'deleteAccount.submitRequest')}
                  </Button>
                  {!isValid && !isSubmitting && (
                    <p id="delete-account-form-hint" role="status" className="text-center text-xs leading-5 text-slate-500">
                      {t('deleteAccount.formIncomplete')}
                    </p>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      {showConfirmation && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirmation-title"
          aria-describedby="delete-confirmation-description"
        >
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 cursor-default"
            onClick={() => !isSubmitting && setShowConfirmation(false)}
          />
          <div className="relative w-full rounded-t-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-950/10 sm:max-w-sm sm:rounded-xl sm:p-6">
            <button
              type="button"
              aria-label={t('deleteAccount.cancelDelete')}
              disabled={isSubmitting}
              onClick={() => setShowConfirmation(false)}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary/20 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
              <Trash2 aria-hidden="true" className="h-5 w-5" />
            </div>
            <h2
              id="delete-confirmation-title"
              className="mt-4 pr-8 text-base font-semibold tracking-tight text-slate-950 sm:text-lg"
            >
              {t('deleteAccount.confirmationTitle')}
            </h2>
            <p
              id="delete-confirmation-description"
              className="mt-2 text-[13px] leading-5 text-slate-600 sm:text-sm sm:leading-6"
            >
              {t('deleteAccount.confirmationDescription')}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setShowConfirmation(false)}
                className="h-11 rounded-lg border-input bg-white px-4 text-sm font-medium text-slate-700 shadow-none hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-100 sm:h-10"
              >
                {t('deleteAccount.cancelDelete')}
              </Button>
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={confirmDelete}
                className="h-11 rounded-lg bg-red-600 px-4 text-sm font-medium text-white shadow-none transition-colors hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500/25 disabled:pointer-events-none disabled:border disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:opacity-100 sm:h-10"
              >
                {isSubmitting && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
                {t(isSubmitting ? 'deleteAccount.submittingRequest' : 'deleteAccount.confirmDelete')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
