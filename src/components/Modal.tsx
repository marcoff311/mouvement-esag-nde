import { useEffect, useRef, type ReactNode } from 'react'
import { lockScroll } from '../lib/smooth'

/** Fenêtre modale native : focus piégé et touche Échap gérés par le navigateur. */
export function Modal({ label, onClose, children, className = '' }: { label: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    const previous = document.activeElement as HTMLElement | null
    if (!d.open) d.showModal()
    lockScroll(true)
    return () => { lockScroll(false); d.close(); previous?.focus({ preventScroll: true }) }
  }, [])
  return (
    <dialog ref={ref} aria-label={label} className={className} data-lenis-prevent
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {children}
    </dialog>
  )
}
