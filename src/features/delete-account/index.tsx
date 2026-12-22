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
import { AlertTriangle, CheckCircle2, ShieldCheck, UserX } from 'lucide-react'

const fieldClassName =
  'w-full rounded-lg border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-primary'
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
        <PageHeader title={successTitle} />
        <section className="container py-8 md:py-12">
          <Card className="mx-auto max-w-xl border-border bg-card text-card-foreground shadow-soft">
            <CardContent className="flex flex-col items-center gap-5 p-8 text-center">
              <CheckCircle2 aria-hidden="true" className="h-14 w-14 text-icon-shield" />
              <p className="max-w-md leading-relaxed text-muted-foreground">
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
                className="inline-flex h-10 items-center justify-center rounded-lg bg-app-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-app-primary/90"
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
      <PageHeader title={title} />
      <section className="container py-8 md:py-12">
        <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-4">
          <Card className="overflow-hidden border-border bg-card text-card-foreground shadow-soft">
            <CardContent className="space-y-5 p-4 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <header className="space-y-2 text-center">
                  <UserX aria-hidden="true" className="mx-auto h-6 w-6 text-destructive" />
                  <h2 className="text-lg font-semibold md:text-xl">{t('deleteAccount.requestTitle')}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                    {t('deleteAccount.requestDescription')}
                  </p>
                </header>

                <section className="space-y-1">
                  <h3 className="flex items-center gap-2 text-base font-semibold md:text-lg">
                    <ShieldCheck aria-hidden="true" className="h-4 w-4 text-icon-shield" />
                    {t('deleteAccount.identityVerification')}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                    {t('deleteAccount.identityDescription')}
                  </p>
                </section>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="account-username" className="text-sm font-semibold md:text-base">
                      {t('deleteAccount.username')}
                    </label>
                    <input
                      id="account-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      aria-invalid={validationErrors.username}
                      aria-describedby={
                        validationErrors.username ? 'account-username-error' : undefined
                      }
                      onChange={(event) => {
                        setUsername(event.target.value)
                        if (event.target.value.trim()) {
                          setValidationErrors((previous) => ({ ...previous, username: false }))
                        }
                      }}
                      className={`${fieldClassName} h-10`}
                      placeholder={t('deleteAccount.usernamePlaceholder')}
                    />
                    {validationErrors.username && (
                      <p
                        id="account-username-error"
                        role="alert"
                        className="text-sm text-destructive"
                      >
                        {t('deleteAccount.usernameRequired')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="registered-phone" className="text-sm font-semibold md:text-base">
                      {t('deleteAccount.registeredPhone')}
                    </label>
                    <div className="flex gap-2">
                      <div className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-input bg-background px-2 focus:border-0 focus:shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0">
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
                          className="h-full border-0 bg-transparent text-base text-foreground outline-none focus:border-0 focus:shadow-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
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
                        className={`${fieldClassName} h-10 min-w-0 flex-1`}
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

                  <div className="space-y-2">
                    <label htmlFor="deletion-reason" className="text-sm font-semibold md:text-base">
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

                  <div className="space-y-2">
                    <label htmlFor="additional-information" className="text-sm font-semibold md:text-base">
                      {t('deleteAccount.additionalInformation')}
                    </label>
                    <textarea
                      id="additional-information"
                      name="additional_information"
                      rows={3}
                      value={additionalInformation}
                      onChange={(event) => setAdditionalInformation(event.target.value)}
                      className={`${fieldClassName} min-h-20 resize-y py-2`}
                      placeholder={t('deleteAccount.additionalPlaceholder')}
                    />
                  </div>
                </div>

                <section className="space-y-2">
                  <h3 className="flex items-center gap-2 text-base font-semibold md:text-lg">
                    <AlertTriangle aria-hidden="true" className="h-4 w-4 text-destructive" />
                    {t('deleteAccount.importantNotice')}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                    {t('deleteAccount.noticeDescription')}
                  </p>
                  <label className="flex items-start gap-2 text-sm md:text-base">
                    <input
                      type="checkbox"
                      className="mt-1 accent-app-primary"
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
                  className="h-10 w-full rounded-lg bg-app-primary px-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-app-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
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
