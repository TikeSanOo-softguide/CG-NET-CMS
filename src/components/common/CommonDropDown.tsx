import { t } from 'i18next'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

type DropdownOption = {
  label: string
  value: string
}

type CommonDropdownProps = {
  id?: string
  value: string
  options: DropdownOption[]
  placeholder?: string
  onChange: (value: string) => void
  onBlur?: () => void
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  className?: string
}

export default function CommonDropdown({
  id,
  value,
  options,
  placeholder = '',
  onChange,
  onBlur,
  disabled = false,
  invalid = false,
  describedBy,
  className = '',
}: CommonDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  const focusAfterOpenRef = useRef<number | null>(null)
  const listboxId = useId()

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  useEffect(() => {
    if (disabled) setIsOpen(false)
  }, [disabled])

  useEffect(() => {
    if (!isOpen || focusAfterOpenRef.current === null) return
    const index = focusAfterOpenRef.current
    focusAfterOpenRef.current = null
    const frame = window.requestAnimationFrame(() => {
      optionRefs.current[index]?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  function handleSelect(optionValue: string) {
    onChange(optionValue)
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  function focusOption(index: number) {
    const count = options.length
    if (!count) return
    const nextIndex = Math.max(0, Math.min(index, count - 1))
    optionRefs.current[nextIndex]?.focus()
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) {
        focusAfterOpenRef.current =
          selectedIndex >= 0 ? selectedIndex : event.key === 'ArrowUp' ? options.length - 1 : 0
        setIsOpen(true)
      } else {
        focusOption(selectedIndex >= 0 ? selectedIndex : event.key === 'ArrowUp' ? options.length - 1 : 0)
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      setIsOpen(false)
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!isOpen) return

    if (event.key === 'Escape') {
      event.preventDefault()
      setIsOpen(false)
      triggerRef.current?.focus()
      return
    }

    if (event.key === 'Tab') {
      setIsOpen(false)
      return
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return

    event.preventDefault()
    const count = options.length
    if (!count) return

    const activeIndex = optionRefs.current.findIndex(
      (option) => option !== null && option === document.activeElement
    )

    if (event.key === 'Home') {
      focusOption(0)
    } else if (event.key === 'End') {
      focusOption(count - 1)
    } else if (activeIndex === -1) {
      focusOption(selectedIndex >= 0 ? selectedIndex : event.key === 'ArrowUp' ? count - 1 : 0)
    } else if (event.key === 'ArrowDown') {
      focusOption((activeIndex + 1) % count)
    } else {
      focusOption((activeIndex - 1 + count) % count)
    }
  }

  function handleBlur(event: FocusEvent<HTMLButtonElement>) {
    if (event.relatedTarget && rootRef.current?.contains(event.relatedTarget as Node)) return
    onBlur?.()
  }

  return (
    <div
      ref={rootRef}
      className={cn('relative w-full', className)}
      onKeyDown={handleMenuKeyDown}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => setIsOpen((previous) => !previous)}
        onKeyDown={handleTriggerKeyDown}
        onBlur={handleBlur}
        className={cn(
          'group flex h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 text-left shadow-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:opacity-60',
          invalid
            ? 'border-red-400 hover:border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/15'
            : 'border-input hover:border-slate-300 focus-visible:border-app-primary focus-visible:ring-app-primary/15',
          !invalid && isOpen && 'border-app-primary'
        )}
      >
        <span
          className={cn(
            'min-w-0 truncate',
            selectedOption ? 'text-[15px] text-slate-900' : 'text-sm text-slate-500'
          )}
        >
          {selectedOption?.label ?? placeholder}
        </span>

        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && !disabled && (
        <>
          <button
            type="button"
            aria-label="Close dropdown"
            aria-hidden="true"
            tabIndex={-1}
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-950/[0.06] animate-in fade-in-0 zoom-in-95 duration-100">
            <div
              id={listboxId}
              role="listbox"
              aria-labelledby={id}
              className="max-h-60 overflow-y-auto p-1"
            >
              {options.length > 0 ? (
                options.map((option, index) => {
                  const isSelected = option.value === value

                  return (
                    <button
                      key={option.value}
                      ref={(node) => {
                        optionRefs.current[index] = node
                      }}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      tabIndex={-1}
                      onClick={() => handleSelect(option.value)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm outline-none transition-colors duration-100 focus-visible:ring-0 focus-visible:ring-offset-0',
                        isSelected
                          ? 'bg-app-primary/[0.06] font-medium text-app-primary'
                          : 'text-slate-700 hover:bg-slate-50 focus:bg-slate-50 active:bg-slate-100'
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{option.label}</span>
                      {isSelected && (
                        <Check aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-app-primary" />
                      )}
                    </button>
                  )
                })
              ) : (
                <div className="px-2.5 py-3 text-center text-sm text-slate-400">
                  {t('location.noOption')}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
