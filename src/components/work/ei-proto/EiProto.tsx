"use client";
/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, react/no-unescaped-entities --
   This is the Embedded Insurance prototype exactly as built in Figma Make ("Embedded Insurance Proto"),
   ported with as few changes as possible so every interaction matches the original:
   - the root is a scoped .eip container (styles in ei-proto.css) instead of a full-viewport page,
   - .phone is .eip-phone so it can't clash with the portfolio's own .phone,
   - it opens on Option 1's offer list (the "Select a flow" picker is only a menu for reviewers),
   - confetti is drawn inside the prototype's screen instead of fixed on <body>.
   Everything else (screens, timings, easings, odometer, confetti, sheets) is unchanged. */
import { useState, useRef, useEffect, useCallback } from 'react'
import PacBanner from './imports/Frame2133937800'
import EmiTenureApr from './imports/Frame1171276405'
import InsuranceIcon from './imports/InsuranceIcon'
import './ei-proto.css'

/* ── Constants ── */
const EMI_BASE = 467
const EMI_INS = 500
const ODO_H = 24

/* ── Odometer helpers ── */
function odoInit(el: HTMLElement, value: number) {
  el.innerHTML = ''
  String(value).split('').forEach((ch) => {
    const n = parseInt(ch)
    const col = document.createElement('span')
    col.className = 'odo-col'
    const ribbon = document.createElement('span')
    ribbon.className = 'odo-ribbon'
    for (let k = 0; k < 20; k++) {
      const cell = document.createElement('span')
      cell.className = 'odo-cell'
      cell.textContent = String(k % 10)
      ribbon.appendChild(cell)
    }
    ribbon.style.transition = 'none'
    ribbon.style.transform = `translateY(${-n * ODO_H}px)`
    col.appendChild(ribbon)
    el.appendChild(col)
  })
}

function odoAnimate(el: HTMLElement, from: number, to: number) {
  const fromS = String(from).padStart(3, '0')
  const toS = String(to).padStart(3, '0')
  const goUp = to > from
  const cols = el.querySelectorAll('.odo-col')
  cols.forEach((col, i) => {
    const f = parseInt(fromS[i])
    const ribbon = col.querySelector('.odo-ribbon') as HTMLElement
    ribbon.style.transition = 'none'
    if (!goUp && f < parseInt(toS[i])) {
      ribbon.style.transform = `translateY(${-(10 + f) * ODO_H}px)`
    }
  })
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      cols.forEach((col, i) => {
        const f = parseInt(fromS[i])
        const t = parseInt(toS[i])
        const ribbon = col.querySelector('.odo-ribbon') as HTMLElement
        const endPos = goUp ? (t > f ? -(t * ODO_H) : -((10 + t) * ODO_H)) : -(t * ODO_H)
        ribbon.style.transition = `transform 1.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)`
        ribbon.style.transform = `translateY(${endPos}px)`
        const wraps = (goUp && t <= f) || (!goUp && f < t)
        if (wraps) {
          setTimeout((r: HTMLElement, tp: number) => {
            r.style.transition = 'none'
            r.style.transform = `translateY(${-(tp * ODO_H)}px)`
          }, 1700, ribbon, t)
        }
      })
      setTimeout(() => {
        const bar = document.getElementById('bsStickyBar')
        if (!bar) return
        bar.classList.remove('bounce')
        void bar.getBoundingClientRect()
        bar.classList.add('bounce')
        setTimeout(() => bar.classList.remove('bounce'), 500)
      }, 1650)
    })
  })
}

function playConfetti(targetEl: HTMLElement) {
  // Portfolio change: the pieces live inside the prototype's own screen (in its 360-wide pixels),
  // instead of position:fixed on <body>, so they stay on the phone wherever and however big it is.
  const host = (targetEl.closest('.eip-phone') as HTMLElement | null) ?? document.body
  const hr = host.getBoundingClientRect()
  const k = host === document.body ? 1 : hr.width / host.offsetWidth || 1
  const tr = targetEl.getBoundingClientRect()
  const r = { left: (tr.left - hr.left) / k, top: (tr.top - hr.top) / k, width: tr.width / k, height: tr.height / k }
  const cx = r.left + r.width / 2
  const cy = r.top + r.height / 2
  const palette = ['#FA823B', '#6F3FD1', '#26D07C', '#FFD700', '#1879FF', '#FF6B9D', '#00C9A7']
  for (let i = 0; i < 20; i++) {
    ;(() => {
      const el = document.createElement('div')
      const size = 3 + Math.random() * 4.5
      const angle = Math.random() * Math.PI * 2
      const dist = 22 + Math.random() * 54
      const dur = 500 + Math.random() * 380
      const delay = Math.random() * 90
      const color = palette[Math.floor(Math.random() * palette.length)]
      el.style.cssText = [
        'position:absolute', `width:${size}px`, `height:${size}px`,
        `border-radius:${Math.random() > 0.45 ? '50%' : '2px'}`,
        `background:${color}`,
        `left:${cx + (Math.random() - 0.5) * r.width * 0.85}px`,
        `top:${cy}px`, 'pointer-events:none', 'z-index:99999', 'opacity:1', 'will-change:transform,opacity',
      ].join(';')
      host.appendChild(el)
      el.getBoundingClientRect()
      el.style.transition = [
        `transform ${dur}ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        `opacity ${Math.round(dur * 0.62)}ms ease ${delay + dur * 0.38}ms`,
      ].join(',')
      el.style.transform = `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist - 10}px) rotate(${Math.random() * 360 - 180}deg)`
      el.style.opacity = '0'
      setTimeout(() => el.parentNode?.removeChild(el), dur + delay + 150)
    })()
  }
}

function smoothScrollTo(el: HTMLElement, target: number, duration: number, onDone?: () => void) {
  const start = el.scrollTop
  const dist = target - start
  let t0: number | null = null
  function step(ts: number) {
    if (!t0) t0 = ts
    const p = Math.min((ts - t0) / duration, 1)
    el.scrollTop = start + dist * p
    if (p < 1) requestAnimationFrame(step)
    else if (onDone) onDone()
  }
  requestAnimationFrame(step)
}

function swapConsentText(el: HTMLElement, newText: string) {
  el.style.transition = 'none'; el.style.opacity = ''; el.style.transform = ''
  if ((el as any)._swapTimer) clearTimeout((el as any)._swapTimer)
  if ((el as any)._swapCleanup) clearTimeout((el as any)._swapCleanup)
  void el.offsetHeight
  if (el.textContent === newText) return
  const T = 100
  el.style.transition = `opacity ${T}ms ease-out, transform ${T}ms ease-out`
  el.style.opacity = '0'; el.style.transform = 'translateY(-7px)'
  ;(el as any)._swapTimer = setTimeout(() => {
    el.textContent = newText; el.style.transition = 'none'; el.style.opacity = '0'; el.style.transform = 'translateY(7px)'
    void el.offsetHeight
    el.style.transition = `opacity ${T}ms ease-out, transform ${T}ms ease-out`
    el.style.opacity = '1'; el.style.transform = 'translateY(0)'
    ;(el as any)._swapCleanup = setTimeout(() => { el.style.transition = ''; el.style.transform = ''; el.style.opacity = '' }, T + 20)
  }, T)
}

/* ── Shared sub-components ── */
function Softkey() {
  return (
    <>
      <div className="sk-btn"><svg width="14" height="18" viewBox="0 0 14 18" fill="none"><path d="M13 17L1 9L13 1" stroke="#414A52" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
      <div className="sk-btn"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#414A52" strokeWidth="1.5"/></svg></div>
      <div className="sk-btn"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" rx="2" stroke="#414A52" strokeWidth="1.5"/></svg></div>
    </>
  )
}

function SignalBars({ white }: { white?: boolean }) {
  const fill = white ? 'white' : '#131E29'
  return (
    <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
      <rect x="0" y="3" width="3" height="7" rx="1" fill={fill}/>
      <rect x="4" y="2" width="3" height="8" rx="1" fill={fill}/>
      <rect x="8" y="1" width="3" height="9" rx="1" fill={fill}/>
      <rect x="12" y="0" width="3" height="10" rx="1" fill={fill}/>
    </svg>
  )
}

function Battery({ white }: { white?: boolean }) {
  const stroke = white ? 'white' : '#131E29'
  const fill = white ? 'white' : '#131E29'
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
      <rect x="0" y="1" width="15" height="8" rx="2" stroke={stroke} strokeWidth="1.2" fill="none"/>
      <rect x="16" y="3" width="2" height="4" rx="1" fill={fill}/>
      <rect x="1" y="2" width="11" height="6" rx="1" fill={fill}/>
    </svg>
  )
}

function StatusIcons({ white }: { white?: boolean }) {
  return (
    <div className="status-icons">
      <SignalBars white={white}/>
      <Battery white={white}/>
    </div>
  )
}

function ShieldIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <path d="M13 2L4 6v7c0 5.5 3.8 10.6 9 12 5.2-1.4 9-6.5 9-12V6L13 2z" fill="#6F3FD1" opacity=".15" stroke="#6F3FD1" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M9 13l2.5 2.5L17 10" stroke="#6F3FD1" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

function InsLogos() {
  return (
    <div className="ins-logos">
      <div className="ins-logo-box symbo">
        <svg height="13" viewBox="0 0 80 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="SYMBO">
          <path d="M9.5 1.5L2 5.5v6c0 4 2.8 7.2 7.5 8.8 4.7-1.6 7.5-4.8 7.5-8.8v-6L9.5 1.5z" fill="#1BAE8A"/>
          <path d="M7 8.5c0-1 .8-1.8 1.8-1.8h1.4c1 0 1.8.8 1.8 1.8s-.8 1.8-1.8 1.8H8.8C7.8 10.3 7 11.1 7 12.1s.8 1.8 1.8 1.8h1.4c1 0 1.8-.8 1.8-1.8" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
          <text x="22" y="15.5" fontFamily="-apple-system,BlinkMacSystemFont,Arial,sans-serif" fontSize="12" fontWeight="800" fill="#111">SYMBO</text>
        </svg>
      </div>
      <div className="ins-logo-sep"></div>
      <div className="ins-logo-box vivant">
        <svg height="13" viewBox="0 0 72 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="vivant">
          <path d="M9 5c-2-3.2-7-2-7 2.2 0 2.5 2 4.6 7 8 5-3.4 7-5.5 7-8 0-4.2-5-5.4-7-2.2z" fill="none" stroke="#1BAE8A" strokeWidth="1.5"/>
          <path d="M6 7.5C4.3 4.8 0 5.8 0 9.3c0 2.2 1.6 4.2 6 7.2 4.4-3 6-5 6-7.2 0-3.5-4.3-4.5-6-1.8z" fill="none" stroke="#1BAE8A" strokeWidth="1.3" transform="translate(1.5,-1) scale(0.72)"/>
          <text x="20" y="15" fontFamily="Georgia,'Times New Roman',serif" fontSize="13" fontStyle="italic" fill="#1BAE8A">vivant</text>
          <text x="62" y="9" fontFamily="-apple-system,Arial,sans-serif" fontSize="6.5" fill="#1BAE8A">SM</text>
        </svg>
      </div>
      <div className="ins-logo-sep"></div>
      <div className="ins-logo-box icici">
        <svg height="13" viewBox="0 0 114 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="ICICI Lombard">
          <circle cx="11" cy="12" r="11" fill="#003087"/>
          <path d="M2.8 19.5 Q11 23.5 19.2 19.5" stroke="#F7941D" strokeWidth="2.8" strokeLinecap="round"/>
          <circle cx="11" cy="6.5" r="2.3" fill="white"/>
          <rect x="8.8" y="10.2" width="4.4" height="6.2" rx="1.2" fill="white"/>
          <text x="27.5" y="10" fontFamily="-apple-system,Arial,sans-serif" fontSize="8.5" fontWeight="900" fill="#003087" letterSpacing="0.4">ICICI</text>
          <text x="27.5" y="19" fontFamily="-apple-system,Arial,sans-serif" fontSize="8.5" fontWeight="900" fill="#F4830A">Lombard</text>
          <line x1="27.5" y1="21" x2="112" y2="21" stroke="#003087" strokeWidth="0.7"/>
          <line x1="27.5" y1="22.5" x2="112" y2="22.5" stroke="#F4830A" strokeWidth="0.5"/>
        </svg>
      </div>
    </div>
  )
}

function BenefitCheck() {
  return (
    <div className="benefit-check">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 10l4.5 4.5L16 6" stroke="#26D07C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  )
}

interface InsuranceCardProps {
  id: string
  checkboxId: string
  checkSvgId: string
  consentId: string
  errorId: string
  addBtnId: string
  isV2: boolean
  added: boolean
  addBtnActive: boolean
  consentErrorShown: boolean
  onToggle: () => void
  onAddBtn: () => void
  onSeeMore: () => void
}

function InsuranceCard({ id, checkboxId, checkSvgId, consentId, errorId, addBtnId, isV2, added, addBtnActive, consentErrorShown, onToggle, onAddBtn, onSeeMore }: InsuranceCardProps) {
  // Apply the pulse one frame after mount so the animation is added to an
  // already-painted element — a CSS animation present at first paint (while the
  // sheet is off-screen) does not reliably start on its own.
  const [pulseReady, setPulseReady] = useState(false)
  useEffect(() => {
    const r = requestAnimationFrame(() => setPulseReady(true))
    return () => cancelAnimationFrame(r)
  }, [])
  return (
    <div className={`ins-card-wrapper${isV2 ? ' v2' : ''}${added ? ' added' : ''}`} id={id}>
      <div className={`ins-card${added ? ' added' : ''}`} id={`${id}-card`}>
        <div className="ins-card-inner">
          <div className="ins-title-block">
            <div className="ins-title-left">
              <div className="ins-name" id={id === 'insCardWrapper' ? 'insNameMain' : undefined}>True Care Max @₹399</div>
              <InsLogos />
            </div>
            <button
              className={`ins-add-btn${addBtnActive ? ' remove-state' : ''}`}
              id={addBtnId}
              onClick={onAddBtn}
            >
              {addBtnActive ? 'Remove' : 'Add'}
            </button>
          </div>
          <div style={{ borderRadius: 12, overflow: 'hidden' }}>
            <PacBanner />
          </div>
          <div className="benefits-section">
            <div className="benefits-header">
              <svg className="sparkle-ai" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#6F3FD1"/></svg>
              <span className="benefits-label">Benefits you will get</span>
              <svg className="sparkle-ai" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#6F3FD1"/></svg>
            </div>
            <div className="benefits-list">
              <div className="benefit-row"><BenefitCheck /><span className="benefit-txt">Doctor on Call / Chat: Twice per month</span></div>
              <div className="benefit-row"><BenefitCheck /><span className="benefit-txt">Medicine Discount</span></div>
              <div className="benefit-row">
                <BenefitCheck />
                <span className="benefit-txt">Blood Test at Home</span>
                <span className="see-more" onClick={onSeeMore}>See 3 more benefits</span>
              </div>
            </div>
          </div>
        </div>
        <div className={`ins-consent${added ? ' added' : ''}`} id={consentId}>
          <div className="consent-row">
            <div className={`ins-checkbox${added ? ' checked' : (pulseReady ? ' orange-pulse' : '')}`} id={checkboxId} onClick={onToggle}>
              <svg id={checkSvgId} width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ display: added ? 'block' : 'none' }}>
                <path d="M2 7l4 4L12 3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="consent-label" id={`${consentId}-label`}>
              {added ? 'Added. Tap to remove True Care Max' : 'Add True Care Max and agree to T&C'}
            </span>
          </div>
          <div className={`ins-consent-error${consentErrorShown ? ' show' : ''}`} id={errorId} onClick={(e) => e.stopPropagation()}>
            Please click on the checkbox to continue
          </div>
          <div className="consent-divider"></div>
          <div className="tc-text">
            I agree to the <span className="tc-link">Terms &amp; Conditions</span> and consent to sharing my data with our partners to issue this cover. Review the <span className="tc-link">Personal Accident Cover Policy</span> and <span className="tc-link">Value Added Services Policy</span>
          </div>
        </div>
      </div>
      <div className="ins-purple-tail" id={`${id}-tail`}></div>
    </div>
  )
}

/* ── Approval steps (reused in both approval screens) ── */
function ApprovalSteps({ emiValue }: { emiValue: string }) {
  return (
    <div className="apl2-steps-list">
      <div className="apl2-row" style={{ height: 162 }}>
        <div className="apl2-prog">
          <div className="apl2-track" style={{ height: 14 }}></div>
          <div className="apl-ind-active"><div className="apl-ind-active-dot"></div></div>
          <div className="apl2-track" style={{ flex: 1 }}></div>
        </div>
        <div className="apl2-content apl2-content-active">
          <div className="apl2-step-title">Verify your identity</div>
          <div className="apl2-step-body">via Video call with your original PAN card</div>
          <button className="apl2-proceed-btn">Proceed</button>
        </div>
      </div>
      {['Request the loan agreement', 'Confirm the agreement', 'Confirm the bank account'].map((label, i) => (
        <div className="apl2-row" style={{ height: 72 }} key={i}>
          <div className="apl2-prog">
            <div className="apl2-track" style={{ height: 22 }}></div>
            <div className="apl2-dot-wrap"></div>
            <div className="apl2-track" style={{ height: 14 }}></div>
          </div>
          <div className="apl2-content apl2-content-upcoming">
            <div className="apl2-divider-wrap"><div className="apl2-divider-line"></div></div>
            <div className={`apl2-step-label${i === 2 ? ' last' : ''}`}>{label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════ */
export default function EiProto() {
  /* ── Screen / overlay states ── */
  const [flowDismissed, setFlowDismissed] = useState(true)
  const [currentVariant, setCurrentVariant] = useState<1 | 2>(1)
  const [bsOpen, setBsOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [approvalOpen, setApprovalOpen] = useState(false)
  const [approvalNoInsOpen, setApprovalNoInsOpen] = useState(false)
  const [loanDetailsOpen, setLoanDetailsOpen] = useState(false)
  const [loanDetailsHasTrueCare, setLoanDetailsHasTrueCare] = useState(true)
  const [benefitsOpen, setBenefitsOpen] = useState(false)
  const [benefitsFromLoan, setBenefitsFromLoan] = useState(false)
  const [emiPopupOpen, setEmiPopupOpen] = useState(false)

  /* ── Insurance states ── */
  const [insAdded, setInsAdded] = useState(false)
  const [insAddBtnActive, setInsAddBtnActive] = useState(false)
  const [insConsentError, setInsConsentError] = useState(false)
  const [cInsAdded, setCInsAdded] = useState(false)
  const [cInsAddBtnActive, setCInsAddBtnActive] = useState(false)
  const [cInsConsentError, setCInsConsentError] = useState(false)

  /* ── Sticky / tooltip states ── */
  const [emiCollapsed, setEmiCollapsed] = useState(false)
  // EMI breakdown drawer — only offered while the card is in its sticky/collapsed form
  const [emiExpanded, setEmiExpanded] = useState(false)
  const [emiStickyTop, setEmiStickyTop] = useState(0)
  // Stickiness is off during the launch animation — the card scrolls as normal content
  const [emiStickyEnabled, setEmiStickyEnabled] = useState(false)

  // The drawer belongs to the sticky form only — scrolling back up puts it away
  useEffect(() => {
    if (!emiCollapsed) setEmiExpanded(false)
  }, [emiCollapsed])

  const emiExpandedRef = useRef(false)
  useEffect(() => { emiExpandedRef.current = emiExpanded }, [emiExpanded])

  // Scrolling the sheet behind the open drawer folds it back up, on the same easing.
  // Opening the drawer changes the sheet's scrollHeight, and the browser reports that
  // reflow as a `scroll` event — so listen for the input gestures themselves instead,
  // which only ever come from the user.
  useEffect(() => {
    if (!emiExpanded) return
    const body = bsBodyRef.current
    if (!body) return
    const close = () => setEmiExpanded(false)
    body.addEventListener('wheel', close, { passive: true })
    body.addEventListener('touchmove', close, { passive: true })
    return () => {
      body.removeEventListener('wheel', close)
      body.removeEventListener('touchmove', close)
    }
  }, [emiExpanded])
  const [tcShellShown, setTcShellShown] = useState(false)

  /* ── Refs ── */
  const bsBodyRef = useRef<HTMLDivElement>(null)
  const emiOdometerRef = useRef<HTMLSpanElement>(null)
  const isAutoScrollingRef = useRef(false)
  const trueCareRevealedRef = useRef(false)
  const insAddedRef = useRef(false)
  const emiPopupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const obsRef = useRef<IntersectionObserver[]>([])

  /* ── Derived state ── */
  const bsFooterActive = bsOpen && !approvalOpen && !approvalNoInsOpen

  /* Keep ref in sync so IntersectionObserver callbacks always read live value */
  insAddedRef.current = insAdded

  /* ── Odometer init ── */
  useEffect(() => {
    if (emiOdometerRef.current) odoInit(emiOdometerRef.current, EMI_BASE)
  }, [])

  /* ── Intersection observers: setup when BS opens ── */
  useEffect(() => {
    if (!bsOpen) {
      obsRef.current.forEach(o => o.disconnect())
      obsRef.current = []
      return
    }
    const bsBody = bsBodyRef.current
    const emiEl = document.getElementById('emiTable')
    const insEl = document.getElementById('insuranceSection')
    if (!bsBody || !emiEl || !insEl) return

    // The EMI card pins at the very top of the sheet body (just below the close button)
    const measureStickyTop = () => setEmiStickyTop(0)
    measureStickyTop()


    // Start expanded: the collapse only kicks in once the user actually scrolls
    setEmiCollapsed(false)

    // Watch a zero-height sentinel sitting just above the card. Measuring the card
    // itself would feed its own size change back into the trigger and cause jitter;
    // the sentinel's position is unaffected by the collapse, so the state is stable.
    // The trigger sits a little above the pin line so the collapse is already under way
    // as the card arrives, rather than snapping at the moment of contact.
    // Hysteresis: two separate trigger points mean a slow scroll can never chatter
    // between the states at a single shared boundary.
    const sentinel = document.getElementById('emiStickySentinel')
    const collapseObsList: IntersectionObserver[] = []
    if (sentinel) {
      const collapseObs = new IntersectionObserver((entries) => {
        if (isAutoScrollingRef.current) { setEmiCollapsed(false); return }
        if (!entries[0].isIntersecting) setEmiCollapsed(true)
      }, { root: bsBody, threshold: 0, rootMargin: '-40px 0px 0px 0px' })
      collapseObs.observe(sentinel)

      const expandObs = new IntersectionObserver((entries) => {
        if (isAutoScrollingRef.current) { setEmiCollapsed(false); return }
        // The open drawer resizes the card, which can nudge the sentinel back into view —
        // never let that reflow un-stick the card underneath the user.
        if (emiExpandedRef.current) return
        if (entries[0].isIntersecting) setEmiCollapsed(false)
      }, { root: bsBody, threshold: 0, rootMargin: '-64px 0px 0px 0px' })
      expandObs.observe(sentinel)

      collapseObsList.push(collapseObs, expandObs)
    }

    const ctaH = document.getElementById('bsFooter')?.offsetHeight ?? 100
    const insObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        hideTrueCareTooltip()
      } else if (!isAutoScrollingRef.current && !insAddedRef.current) {
        revealTrueCareTooltip()
      }
    }, { root: bsBody, threshold: 0.1, rootMargin: `0px 0px -${ctaH}px 0px` })
    insObs.observe(insEl)

    window.addEventListener('resize', measureStickyTop)
    obsRef.current = [insObs, ...collapseObsList]
    return () => {
      window.removeEventListener('resize', measureStickyTop)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bsOpen])

  /* ── TrueCare tooltip reveal/hide ── */
  function revealTrueCareTooltip() {
    if (trueCareRevealedRef.current) return
    trueCareRevealedRef.current = true
    setTcShellShown(true)
    const t = document.getElementById('bsTooltip')
    if (!t) return
    t.style.transition = 'none'
    t.style.clipPath = 'inset(0 calc(100% - 40px) 0 0 round 20px)'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        t.style.transition = 'clip-path 1400ms cubic-bezier(0.16, 1, 0.3, 1)'
        t.style.clipPath = 'inset(0 0% 0 0 round 20px)'
        setTimeout(() => {
          t.style.transition = ''; t.style.clipPath = ''
          t.classList.add('shimmer')
          setTimeout(() => t.classList.remove('shimmer'), 1600)
        }, 1410)
      })
    })
  }

  function hideTrueCareTooltip() {
    const s = document.getElementById('tcBorderShell')
    const t = document.getElementById('bsTooltip')
    if (!s) return
    if (trueCareRevealedRef.current && t) {
      // Slide the pill back left (reverse of arrival)
      t.style.transition = 'clip-path 420ms cubic-bezier(0.55, 0, 1, 0.45)'
      t.style.clipPath = 'inset(0 calc(100% - 40px) 0 0 round 20px)'
      setTimeout(() => {
        setTcShellShown(false)
        t.style.transition = ''
        t.style.clipPath = ''
      }, 420)
    } else {
      setTcShellShown(false)
    }
    trueCareRevealedRef.current = false
  }

  /* ── BS open / close ── */
  function openBS() {
    resetJourneyState()
    isAutoScrollingRef.current = true
    setEmiCollapsed(false)
    setEmiStickyEnabled(false)
    setBsOpen(true)
    // Purple wave on ins name
    const insName = document.getElementById('insNameMain')
    if (insName) {
      insName.classList.add('shimmer')
      insName.addEventListener('animationend', function onWave() {
        insName.classList.remove('shimmer'); insName.removeEventListener('animationend', onWave)
      })
    }
    // Pre-scroll to insurance
    const body = bsBodyRef.current
    const section = document.getElementById('insuranceSection')
    const amtH = document.getElementById('bsAmountHeader')?.offsetHeight ?? 0
    if (body && section) body.scrollTop = section.offsetTop - amtH

    setTimeout(() => {
      const b = bsBodyRef.current
      if (!b) { isAutoScrollingRef.current = false; return }
      smoothScrollTo(b, 0, 1600, () => {
        isAutoScrollingRef.current = false
        setEmiStickyEnabled(true)
        const amtHeader = document.getElementById('bsAmountHeader')
        if (amtHeader) amtHeader.style.position = 'relative'
        if (!insAdded) revealTrueCareTooltip()
      })
    }, 1000)
  }

  function closeBS() {
    setBsOpen(false)
    setEmiStickyEnabled(false); setEmiCollapsed(false)
    const body = bsBodyRef.current
    const section = document.getElementById('insuranceSection')
    const amtH = document.getElementById('bsAmountHeader')?.offsetHeight ?? 0
    if (body && section) body.scrollTop = section.offsetTop - amtH
    const amtHeader = document.getElementById('bsAmountHeader')
    if (amtHeader) amtHeader.style.position = ''
    hideTrueCareTooltip()
    const insName = document.getElementById('insNameMain')
    if (insName) insName.classList.remove('shimmer')
  }

  /* ── Insurance toggle (main BS) ── */
  function toggleInsurance() {
    const newAdded = !insAdded
    setInsAdded(newAdded)

    const checkbox = document.getElementById('insCheckbox')
    const checkSvg = document.getElementById('checkSvg')
    const consent = document.getElementById('insConsent')
    const label = document.getElementById('insConsent-label')
    const section = document.getElementById('insuranceSection')
    const odo = emiOdometerRef.current

    if (newAdded) {
      checkbox?.classList.add('checked')
      checkbox?.classList.remove('pop'); void checkbox?.getBoundingClientRect(); checkbox?.classList.add('pop')
      setTimeout(() => checkbox?.classList.remove('pop'), 460)
      if (checkSvg) { checkSvg.style.display = 'block'; checkSvg.classList.remove('draw'); void checkSvg.getBoundingClientRect(); checkSvg.classList.add('draw') }
      consent?.classList.add('added')
      consent?.classList.remove('flash'); void consent?.getBoundingClientRect(); consent?.classList.add('flash')
      setTimeout(() => consent?.classList.remove('flash'), 580)
      if (consent) playConfetti(consent)
      if (label) swapConsentText(label, 'Added. Tap to remove True Care Max')
      section?.classList.add('added')
      if (odo) odoAnimate(odo, EMI_BASE, EMI_INS)
      hideTrueCareTooltip()
      label?.classList.remove('shimmer')
      setInsConsentError(false)
      if (currentVariant === 2) {
        setInsAddBtnActive(true)
      }
    } else {
      checkbox?.classList.remove('checked')
      if (checkSvg) { checkSvg.classList.remove('draw'); checkSvg.style.display = 'none' }
      consent?.classList.remove('added')
      if (label) swapConsentText(label, 'Add True Care Max and agree to T&C')
      section?.classList.remove('added')
      if (odo) odoAnimate(odo, EMI_INS, EMI_BASE)
      label?.classList.add('shimmer')
      if (currentVariant === 2) { setInsAddBtnActive(false) }
    }
  }

  /* ── Insurance toggle (confirm BS) ── */
  function toggleConfirmInsurance() {
    const newAdded = !cInsAdded
    setCInsAdded(newAdded)

    const cb = document.getElementById('cInsCheckbox')
    const cbSvg = document.getElementById('cCheckSvg')
    const consent = document.getElementById('cInsConsent')
    const label = document.getElementById('cInsConsent-label')
    const panel = document.getElementById('confirmPanel')

    if (newAdded) {
      cb?.classList.add('checked')
      cb?.classList.remove('pop'); void cb?.getBoundingClientRect(); cb?.classList.add('pop')
      setTimeout(() => cb?.classList.remove('pop'), 460)
      if (cbSvg) { cbSvg.style.display = 'block'; cbSvg.classList.remove('draw'); void cbSvg.getBoundingClientRect(); cbSvg.classList.add('draw') }
      consent?.classList.add('added')
      consent?.classList.remove('flash'); void consent?.getBoundingClientRect(); consent?.classList.add('flash')
      setTimeout(() => consent?.classList.remove('flash'), 580)
      if (consent) playConfetti(consent)
      if (label) swapConsentText(label, 'Added. Tap to remove True Care Max')
      panel?.classList.add('added')
      label?.classList.remove('shimmer')
      setCInsConsentError(false)
      if (currentVariant === 2) setCInsAddBtnActive(true)
      if (emiPopupTimerRef.current) clearTimeout(emiPopupTimerRef.current)
      emiPopupTimerRef.current = setTimeout(() => setEmiPopupOpen(true), 1000)
    } else {
      if (emiPopupTimerRef.current) { clearTimeout(emiPopupTimerRef.current); emiPopupTimerRef.current = null }
      setEmiPopupOpen(false)
      cb?.classList.remove('checked')
      if (cbSvg) { cbSvg.classList.remove('draw'); cbSvg.style.display = 'none' }
      consent?.classList.remove('added')
      if (label) swapConsentText(label, 'Add True Care Max and agree to T&C')
      panel?.classList.remove('added')
      label?.classList.add('shimmer')
      if (currentVariant === 2) setCInsAddBtnActive(false)
    }
  }

  /* ── Add button handlers (v2) ── */
  function handleInsAddBtn() {
    if (insAdded) { toggleInsurance(); return }
    const newActive = !insAddBtnActive
    setInsAddBtnActive(newActive)
    if (!newActive) setInsConsentError(false)
  }

  function handleCInsAddBtn() {
    if (cInsAdded) { toggleConfirmInsurance(); return }
    const newActive = !cInsAddBtnActive
    setCInsAddBtnActive(newActive)
    if (!newActive) setCInsConsentError(false)
  }

  /* ── Reset journey ── */
  const resetJourneyState = useCallback(() => {
    setInsAdded(false); setCInsAdded(false)
    setInsAddBtnActive(false); setCInsAddBtnActive(false)
    setInsConsentError(false); setCInsConsentError(false)
    if (emiPopupTimerRef.current) { clearTimeout(emiPopupTimerRef.current); emiPopupTimerRef.current = null }

    // DOM resets
    const els = ['insCheckbox', 'cInsCheckbox']
    els.forEach(id => {
      const el = document.getElementById(id)
      el?.classList.remove('checked', 'pop')
    })
    const svgs = ['checkSvg', 'cCheckSvg']
    svgs.forEach(id => {
      const el = document.getElementById(id) as HTMLElement | null
      if (el) { el.classList.remove('draw'); el.style.display = 'none' }
    })
    const consents = ['insConsent', 'cInsConsent']
    consents.forEach(id => { document.getElementById(id)?.classList.remove('added') })
    document.getElementById('confirmPanel')?.classList.remove('added')
    document.getElementById('insuranceSection')?.classList.remove('added')
    const odo = emiOdometerRef.current
    if (odo) odoAnimate(odo, EMI_INS, EMI_BASE)
    const labels = ['insConsent-label', 'cInsConsent-label']
    labels.forEach(id => {
      const el = document.getElementById(id)
      if (el) { el.textContent = 'Add True Care Max and agree to T&C'; el.classList.remove('shimmer') }
    })
  }, [])

  /* ── Start flow ── */
  function startFlow(variant: 1 | 2) {
    setCurrentVariant(variant)
    setFlowDismissed(true)
    // Start animations
    document.getElementById('insConsent-label')?.classList.add('shimmer')
    document.getElementById('cInsConsent-label')?.classList.add('shimmer')
  }

  function showFlowSelector() {
    setFlowDismissed(false); setCurrentVariant(1)
    setInsAdded(false); setCInsAdded(false)
    setInsAddBtnActive(false); setCInsAddBtnActive(false)
    setInsConsentError(false); setCInsConsentError(false)
    document.getElementById('insConsent-label')?.classList.remove('shimmer')
    document.getElementById('cInsConsent-label')?.classList.remove('shimmer')
  }

  /* ── Open confirm BS ── */
  function openConfirmBS() {
    if (insAdded) { openApprovalScreen(); return }
    if (currentVariant === 2 && insAddBtnActive && !insAdded) {
      setInsConsentError(true)
      const err = document.getElementById('insConsentError')
      if (err) { err.classList.remove('bounce'); void err.offsetWidth; err.classList.add('bounce') }
      // Scroll consent into view above footer
      const bsBody = bsBodyRef.current
      const consent = document.getElementById('insConsent')
      const footer = document.getElementById('bsFooter')
      if (bsBody && consent && footer) {
        const cr = consent.getBoundingClientRect(); const fr = footer.getBoundingClientRect()
        const delta = cr.bottom - (fr.top - 16)
        if (delta > 0) bsBody.scrollBy({ top: delta, behavior: 'smooth' })
      }
      return
    }
    // Sync confirm card to main state
    setCInsAdded(insAdded)
    syncConfirmCardDOM(insAdded)
    setConfirmOpen(true)
  }

  function syncConfirmCardDOM(added: boolean) {
    const card = document.getElementById('cInsCardWrapper-card')
    const consent = document.getElementById('cInsConsent')
    const cb = document.getElementById('cInsCheckbox')
    const cbSvg = document.getElementById('cCheckSvg') as HTMLElement | null
    const label = document.getElementById('cInsConsent-label')
    const panel = document.getElementById('confirmPanel')

    ;[card, consent, cb, panel].forEach(el => {
      if (added) el?.classList.add('added'); else el?.classList.remove('added')
    })
    if (cbSvg) cbSvg.style.display = added ? 'block' : 'none'
    if (label) label.textContent = added ? 'Added. Tap to remove True Care Max' : 'Add True Care Max and agree to T&C'
  }

  function closeConfirmBS() {
    setConfirmOpen(false)
    // Reset the confirmation sheet state once it has slid away
    setCInsAdded(false); setCInsAddBtnActive(false); setCInsConsentError(false)
    if (emiPopupTimerRef.current) { clearTimeout(emiPopupTimerRef.current); emiPopupTimerRef.current = null }
    setEmiPopupOpen(false)
    setTimeout(() => {
      document.getElementById('confirmPanel')?.classList.remove('added')
      const cb = document.getElementById('cInsCheckbox')
      cb?.classList.remove('checked', 'pop')
      const svg = document.getElementById('cCheckSvg') as HTMLElement | null
      if (svg) { svg.classList.remove('draw'); svg.style.display = 'none' }
      document.getElementById('cInsConsent')?.classList.remove('added')
      const label = document.getElementById('cInsConsent-label')
      if (label) { label.textContent = 'Add True Care Max and agree to T&C'; label.classList.remove('shimmer') }
    }, 340)
  }

  /* ── Handle confirm CTA ── */
  function handleConfirmCTA() {
    if (cInsAdded) { openApprovalScreen(); return }
    if (currentVariant === 2 && cInsAddBtnActive && !cInsAdded) {
      setCInsConsentError(true)
      const err = document.getElementById('cInsConsentError')
      if (err) { err.classList.remove('bounce'); void err.offsetWidth; err.classList.add('bounce') }
      return
    }
    skipAndClose()
  }

  function handleAddTrueCareMax() {
    if (!cInsAdded) {
      setCInsConsentError(true)
      const err = document.getElementById('cInsConsentError')
      if (err) { err.classList.remove('bounce'); void err.offsetWidth; err.classList.add('bounce') }
      return
    }
    openApprovalScreen()
  }

  function skipAndClose() {
    setConfirmOpen(false); setBsOpen(false); setEmiPopupOpen(false)
    if (emiPopupTimerRef.current) { clearTimeout(emiPopupTimerRef.current); emiPopupTimerRef.current = null }
    setApprovalNoInsOpen(true)
  }

  function openApprovalScreen() {
    setBsOpen(false); setConfirmOpen(false); setEmiPopupOpen(false)
    if (emiPopupTimerRef.current) { clearTimeout(emiPopupTimerRef.current); emiPopupTimerRef.current = null }
    setApprovalOpen(true)
  }

  function backToFlowSelector() {
    setApprovalOpen(false); setApprovalNoInsOpen(false)
    setBsOpen(false)
    resetJourneyState()
    showFlowSelector()
  }

  /* ── Scroll to insurance ── */
  function scrollToInsurance() {
    const body = bsBodyRef.current
    const section = document.getElementById('insuranceSection')
    if (!body || !section) return
    body.scrollTo({ top: section.offsetTop - 20, behavior: 'smooth' })
  }

  /* ── Benefits BS ── */
  function openBenefitsBS() { setBenefitsFromLoan(false); setBenefitsOpen(true) }
  function openBenefitsBSFromLoan() { setBenefitsFromLoan(true); setBenefitsOpen(true) }
  function closeBenefitsBS() { setBenefitsOpen(false) }

  /* ── Loan details ── */
  function openLoanDetailsBS() { setLoanDetailsHasTrueCare(true); setLoanDetailsOpen(true) }
  function openLoanDetailsNoInsBS() { setLoanDetailsHasTrueCare(false); setLoanDetailsOpen(true) }
  function closeLoanDetailsBS() { setLoanDetailsOpen(false) }

  /* Opening straight on Option 1 skips startFlow(1); keep the part of it that starts the
     consent-label shimmer */
  useEffect(() => {
    document.getElementById('insConsent-label')?.classList.add('shimmer')
    document.getElementById('cInsConsent-label')?.classList.add('shimmer')
  }, [])

  const ctaBtnText = (insAdded || (currentVariant === 2 && insAddBtnActive)) ? 'Take this loan with True Care Max' : 'Take this loan'
  const skipBtnPrimary = cInsAdded
  const skipBtnText = cInsAdded ? 'Continue with True Care Max' : 'Continue without True Care Max'

  return (
    <div className="eip">
      <div className="eip-phone">

        {/* ======= OFFER SCREEN ======= */}
        <div className="offer-screen">
          <div className="status-bar">
            <span className="status-time">14:35</span>
            <StatusIcons />
          </div>
          <div className="app-bar">
            <div className="back-btn" onClick={showFlowSelector}>
              <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
                <path d="M8.5 1.5L1.5 8L8.5 14.5" stroke="#131E29" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          <div className="offer-title">
            <h1>Congratulations!<br/>Your loans are approved</h1>
            <p>Choose the best loan offer for you.</p>
          </div>
          <div className="offer-scroll">
            <div className="cards-wrap">
              {/* Card 1 */}
              <div className="offer-card" onClick={openBS}>
                <div className="card-head">
                  <div className="logo-vivriti"><span>V</span></div>
                  <div className="card-info">
                    <div className="card-loan-name">Cash Loan 6 EMIs</div>
                    <div className="card-lender">Vivriti Capital Ltd.</div>
                  </div>
                </div>
                <div className="card-amount-row">
                  <div className="card-amount">
                    <div className="amt-part"><span className="amt-rupee">₹</span><span className="amt-num">5,000</span></div>
                    <span className="amt-to">to</span>
                    <div className="amt-part"><span className="amt-rupee">₹</span><span className="amt-num">1,00,000</span></div>
                  </div>
                  <button className="get-now-btn" onClick={(e) => { e.stopPropagation(); openBS() }}>Get now</button>
                </div>
                <div className="card-rates">
                  <div className="rate-item"><span className="rate-lbl">Monthly Interest&nbsp;</span><span className="rate-val">3.5%</span></div>
                  <div className="rate-item"><span className="rate-lbl">&nbsp; Processing Fee&nbsp;</span><span className="rate-val">3.5%</span></div>
                </div>
                <div className="card-tags">
                  <span className="tag tag-rec">⭐ Recommended</span>
                  <span className="tag tag-disp">⚡ Disbursal in 5 mins</span>
                </div>
              </div>
              {/* Card 2 */}
              <div className="offer-card">
                <div className="card-head">
                  <div className="logo-true"><div className="logo-true-inner"><span>true</span></div></div>
                  <div className="card-info">
                    <div className="card-loan-name">Level up Loan 6 EMIs</div>
                    <div className="card-lender">True Credits Private Ltd.</div>
                  </div>
                </div>
                <div className="card-amount-row">
                  <div className="card-amount">
                    <div className="amt-part"><span className="amt-rupee">₹</span><span className="amt-num">1,000</span></div>
                    <span className="amt-to">to</span>
                    <div className="amt-part"><span className="amt-rupee">₹</span><span className="amt-num">17,000</span></div>
                  </div>
                  <button className="get-now-btn">Get now</button>
                </div>
                <div className="card-rates">
                  <div className="rate-item"><span className="rate-lbl">Monthly Interest&nbsp;</span><span className="rate-val">3.5%</span></div>
                  <div className="rate-item"><span className="rate-lbl">&nbsp; Processing Fee&nbsp;</span><span className="rate-val">3.5%</span></div>
                </div>
                <div className="card-tags">
                  <span className="tag tag-rec">⭐ Recommended</span>
                  <span className="tag tag-disp">⚡ Disbursal in 5 mins</span>
                </div>
              </div>
            </div>
          </div>
          <div className="softkey"><Softkey /></div>
        </div>

        {/* ======= BOTTOM SHEET OVERLAY ======= */}
        <div className={`bs-overlay${bsOpen ? ' open' : ''}`} id="bsOverlay">
          <div className="bs-dim" onClick={closeBS}></div>
          <div className="bs-status">
            <span className="bs-status-time">14:35</span>
            <StatusIcons white />
          </div>
          <div className="bs-close" onClick={closeBS}>✕</div>
          <div className="bs-panel">
            <div className="bs-handle"><div className="bs-handle-pill"></div></div>

            {/* Scrollable body */}
            <div className="bs-body" id="bsBody" ref={bsBodyRef}>
              {/* Amount selector */}
              <div className="bs-amount-header" id="bsAmountHeader">
                <div className="bs-select-label">Select final approved amount</div>
                <div className="bs-amount-val">₹5,000</div>
                <div className="slider-wrap">
                  <div className="slider-track">
                    <div className="slider-fill"></div>
                    <div className="slider-thumb"></div>
                  </div>
                  <div className="slider-nav">
                    <div className="slider-nav-btn">‹</div>
                    <div className="slider-nav-btn">›</div>
                  </div>
                </div>
                <div className="slider-minmax"><span>₹1,000</span><span>₹5,000</span></div>
              </div>

              <div id="bsRevealBody">
                {/* Loan detail */}
                <div className="loan-block">
                  <div className="loan-name">Level up Loan</div>
                  <div className="loan-lender-info">True Balance Private Ltd. &nbsp;|&nbsp; RBI Licensed</div>
                </div>
                <div id="emiStickySentinel" aria-hidden style={{ height: 1 }}></div>
                <div
                  id="emiTable"
                  className={`emi-card-sticky${emiStickyEnabled ? ' stick' : ''}${emiCollapsed ? ' collapsed' : ''}${emiCollapsed && emiExpanded ? ' expanded' : ''}`}
                  style={{ top: emiStickyTop }}
                >
                  <EmiTenureApr
                    collapsed={emiCollapsed}
                    expanded={emiExpanded}
                    showTrueCare={insAdded}
                    emi={insAdded ? 500 : 467}
                    onToggleExpand={() => setEmiExpanded(v => !v)}
                  />
                </div>

                {/* Steps */}
                <div className="steps-block">
                  <div className="block-title">Required next steps</div>
                  <div className="step-row">
                    <div className="step-icon blue"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="7" r="4" stroke="#1879FF" strokeWidth="1.4"/><path d="M2 17c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="#1879FF" strokeWidth="1.4" strokeLinecap="round"/></svg></div>
                    <div className="step-txt"><div className="step-name">Selfie verification</div></div>
                  </div>
                  <div className="step-row">
                    <div className="step-icon blue"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="3" width="16" height="12" rx="2" stroke="#1879FF" strokeWidth="1.4"/><path d="M1 7h16" stroke="#1879FF" strokeWidth="1.4"/><rect x="4" y="10" width="5" height="1.5" rx=".75" fill="#1879FF"/></svg></div>
                    <div className="step-txt"><div className="step-name">Video KYC</div></div>
                  </div>
                  <div className="step-row">
                    <div className="step-icon purple"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="#6F3FD1" strokeWidth="1.4"/><path d="M6 9h6M9 6v6" stroke="#6F3FD1" strokeWidth="1.4" strokeLinecap="round"/></svg></div>
                    <div className="step-txt">
                      <div className="step-name">Autopay Setup for stress-free EMIs</div>
                      <div className="step-sub">Required for the principal amount higher than ₹20,000</div>
                    </div>
                    <div className="step-chev">∨</div>
                  </div>
                  <div className="autopay-items">
                    <div className="autopay-card"><div className="autopay-card-icon">🔔</div><div className="autopay-card-txt">We'll remind you 3 days before every payment</div></div>
                    <div className="autopay-card"><div className="autopay-card-icon">💙</div><div className="autopay-card-txt">Repay anytime, your way with full control</div></div>
                  </div>
                </div>

              {/* Insurance section */}
              <div className="insurance-section" id="insuranceSection">
                <div className="ins-section-header">
                  <div className="ins-section-title">Your loan, now with added care</div>
                  <ShieldIcon />
                </div>
                <InsuranceCard
                  id="insCardWrapper"
                  checkboxId="insCheckbox"
                  checkSvgId="checkSvg"
                  consentId="insConsent"
                  errorId="insConsentError"
                  addBtnId="insAddBtn"
                  isV2={currentVariant === 2}
                  added={insAdded}
                  addBtnActive={insAddBtnActive}
                  consentErrorShown={insConsentError}
                  onToggle={toggleInsurance}
                  onAddBtn={handleInsAddBtn}
                  onSeeMore={openBenefitsBS}
                />
                <div className="ins-footer-note">
                  True Credits is acting only as master policy holder and distributer of product. True Credits is not involved in fulfillment of services. This package, once bought, is not cancellable.
                </div>
                <div className="bs-body-spacer"></div>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======= BS FOOTER (tooltip + CTA) ======= */}
        <div className={`bs-footer${bsFooterActive ? ' active' : ''}`} id="bsFooter">
          <div className="tc-slide-wrap">
            <div id="tcBorderShell" className={tcShellShown ? 'show' : ''}>
              <div className="bs-tooltip" id="bsTooltip" onClick={scrollToInsurance}>
                <div className="tooltip-icon" id="tooltipIcon">
                  <InsuranceIcon className="overflow-clip relative shrink-0 size-[24px]" />
                </div>
                <div className="tooltip-txt">
                  <div className="tooltip-roll-track" id="tooltipRollTrack">
                    <span className="tooltip-roll-item" id="tooltipTxt">True Care Max @₹399</span>
                    <span className="tooltip-roll-item">₹1,00,000 personal accident cover</span>
                    <span className="tooltip-roll-item" id="tooltipTxtClone">True Care Max @₹399</span>
                  </div>
                </div>
                <svg id="tooltipChev" className="tooltip-chev" width="26" height="26" viewBox="0 0 20 20" fill="none">
                  <path d="M12.4836 8.24638C12.7322 8.03337 13.0927 8.0355 13.3381 8.23467L13.3469 8.24248L13.3547 8.25029L13.4084 8.30205L13.4162 8.30986L13.424 8.31865C13.637 8.5673 13.6341 8.92781 13.4348 9.17314L13.4279 9.18193L13.4201 9.18974L13.3674 9.24346L13.3518 9.25908L10.4348 11.7591C10.2436 11.9229 9.98271 11.9613 9.759 11.8743L9.66525 11.8284L9.65548 11.8235L9.64669 11.8167L9.58517 11.7728L9.5754 11.7659L9.56661 11.7591L6.6506 9.25908C6.3714 9.01941 6.33883 8.59807 6.57833 8.31865C6.79142 8.07034 7.14729 8.01778 7.42013 8.17705L7.43966 8.18877L7.50021 8.23271L7.50997 8.23955L7.51779 8.24638L10.0012 10.3753L12.4836 8.24638Z" fill="#131E29"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bs-cta-wrap">
            <button className="bs-cta" id="bsCta" onClick={openConfirmBS}>{ctaBtnText}</button>
            <div className="bs-softkey-footer"><Softkey /></div>
          </div>
        </div>

        {/* ======= CONFIRM OVERLAY ======= */}
        <div id="confirmOverlay" className={confirmOpen ? 'open' : ''}>
          <div id="confirmDim"></div>
          <div id="confirmPanel">
            <div className="conf-topbar">
              <div className="conf-handle"></div>
              <button className="conf-close" onClick={closeConfirmBS}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 1.5L12.5 12.5M12.5 1.5L1.5 12.5" stroke="#414A52" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div id="confirmBody">
              <div className="conf-header">
                <span className="conf-header-title">Don't miss added care with your loan</span>
                <ShieldIcon />
              </div>
              <InsuranceCard
                id="cInsCardWrapper"
                checkboxId="cInsCheckbox"
                checkSvgId="cCheckSvg"
                consentId="cInsConsent"
                errorId="cInsConsentError"
                addBtnId="cInsAddBtn"
                isV2={false}
                added={cInsAdded}
                addBtnActive={cInsAddBtnActive}
                consentErrorShown={cInsConsentError}
                onToggle={toggleConfirmInsurance}
                onAddBtn={handleCInsAddBtn}
                onSeeMore={openBenefitsBS}
              />
              <p className="conf-disclaimer">True Credits is acting only as master policy holder and distributer of product. True Credits is not involved in fulfillment of services. This package, once bought, is not cancellable.</p>
            </div>
            <div className="conf-footer">
              <button className={`conf-skip-btn${skipBtnPrimary ? ' primary' : ''}`} onClick={handleConfirmCTA}>{skipBtnText}</button>
            </div>
            <div className="conf-softkey"><Softkey /></div>
          </div>
        </div>

        {/* ======= EMI POPUP ======= */}
        <div id="emiPopupOverlay" className={emiPopupOpen ? 'open' : ''}>
          <div className="emi-popup-card">
            <button className="emi-popup-close" onClick={() => setEmiPopupOpen(false)} aria-label="Close">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#EDEEF0"/>
                <path d="M8 8L16 16M16 8L8 16" stroke="#7E868D" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
            </button>
            <div className="emi-popup-body">
              <p className="emi-popup-title">Monthly EMI updated</p>
              <div className="emi-popup-divider"></div>
              <div className="emi-popup-rows">
                <div className="emi-popup-row main"><span className="emi-popup-lbl">Monthly EMI</span><span className="emi-popup-val">₹500</span></div>
                <div className="emi-popup-row"><span className="emi-popup-lbl">Amount you receive</span><span className="emi-popup-val">₹5,000</span></div>
                <div className="emi-popup-row"><span className="emi-popup-lbl">Processing fee</span><span className="emi-popup-val">+₹457</span></div>
                <div className="emi-popup-row" id="emiTrueCareRow"><span className="emi-popup-lbl purple">True care max</span><span className="emi-popup-val">+₹399</span></div>
                <div className="emi-popup-row"><span className="emi-popup-lbl">Principal amount</span><span className="emi-popup-val">₹5,856</span></div>
                <div className="emi-popup-row"><span className="emi-popup-lbl">Estimated APR</span><span className="emi-popup-val">48%</span></div>
              </div>
            </div>
            <div className="emi-popup-footer">
              <button className="emi-popup-cta" onClick={() => setEmiPopupOpen(false)}>Ok got it</button>
            </div>
          </div>
        </div>

        {/* ======= APPROVAL SCREEN (with insurance) ======= */}
        <div id="approvalScreen" className={approvalOpen ? 'open' : ''}>
          <div className="apl-header">
            <div className="apl-statusbar"><span className="status-time">14:35</span><StatusIcons /></div>
            <div className="apl-appbar">
              <button className="apl-back-btn" onClick={backToFlowSelector}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="var(--n900)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <span className="apl-appbar-title">Review loan transfer details</span>
            </div>
          </div>
          <div className="apl-loan-card">
            <div className="apl-card-top">
              <div><div className="apl-receive-label">You will receive</div><div className="apl-receive-amount">₹5000</div></div>
              <span className="apl-loan-link" onClick={openLoanDetailsBS}>Loan details</span>
            </div>
            <div className="apl-emi-row"><span className="apl-emi-label">Monthly EMI</span><span className="apl-emi-value">₹500 x 12</span></div>
            <div className="apl-emi-sep"></div>
            <div className="apl-emi-row"><span className="apl-emi-label">First EMI</span><span className="apl-emi-value">10 Mar 2025</span></div>
            <button className="apl-see-emi">See EMI details</button>
          </div>
          <div className="apl-sheet">
            <div className="apl-sheet-handle-wrap"><div className="apl-sheet-handle"></div></div>
            <div className="apl-sheet-title-wrap">
              <div className="apl-sheet-heading"><span className="hl-orange">5 Steps</span> to receive the money</div>
              <div className="apl-sheet-sub">from InCred Financial Services Ltd.</div>
            </div>
            <ApprovalSteps emiValue="₹500" />
          </div>
          <div className="apl-nav"><div className="apl-nav-handle"></div></div>
        </div>

        {/* ======= APPROVAL SCREEN (no insurance) ======= */}
        <div id="approvalScreenNoIns" className={approvalNoInsOpen ? 'open' : ''}>
          <div className="apl-header">
            <div className="apl-statusbar"><span className="status-time">14:35</span><StatusIcons /></div>
            <div className="apl-appbar">
              <button className="apl-back-btn" onClick={backToFlowSelector}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="var(--n900)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <span className="apl-appbar-title">Review loan transfer details</span>
            </div>
          </div>
          <div className="apl-loan-card">
            <div className="apl-card-top">
              <div><div className="apl-receive-label">You will receive</div><div className="apl-receive-amount">₹5000</div></div>
              <span className="apl-loan-link" onClick={openLoanDetailsNoInsBS}>Loan details</span>
            </div>
            <div className="apl-emi-row"><span className="apl-emi-label">Monthly EMI</span><span className="apl-emi-value">₹467 x 12</span></div>
            <div className="apl-emi-sep"></div>
            <div className="apl-emi-row"><span className="apl-emi-label">First EMI</span><span className="apl-emi-value">10 Mar 2025</span></div>
            <button className="apl-see-emi">See EMI details</button>
          </div>
          <div className="apl-sheet">
            <div className="apl-sheet-handle-wrap"><div className="apl-sheet-handle"></div></div>
            <div className="apl-sheet-title-wrap">
              <div className="apl-sheet-heading"><span className="hl-orange">5 Steps</span> to receive the money</div>
              <div className="apl-sheet-sub">from InCred Financial Services Ltd.</div>
            </div>
            <ApprovalSteps emiValue="₹467" />
          </div>
          <div className="apl-nav"><div className="apl-nav-handle"></div></div>
        </div>

        {/* ======= LOAN DETAILS OVERLAY ======= */}
        <div id="loanDetailsOverlay" className={loanDetailsOpen ? 'open' : ''}>
          <div className="ld-backdrop" onClick={closeLoanDetailsBS}></div>
          <div className="ld-sheet">
            <div className="ld-close-row">
              <button className="ld-close-btn" onClick={closeLoanDetailsBS} aria-label="Close">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="var(--n500)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
            <div className="ld-body">
              <div className="ld-heading">Your loan details</div>
              <div className="ld-cards">
                <div className="ld-card">
                  <div className="ld-row"><span className="ld-lbl strong">Amount you receive</span><span className="ld-val strong">₹5,000</span></div>
                  <div className="ld-divider"></div>
                  {loanDetailsHasTrueCare && (
                    <div className="ld-row" id="ldTrueCareRow">
                      <span className="ld-lbl purple" onClick={openBenefitsBSFromLoan} style={{ cursor: 'pointer' }}>True care max</span>
                      <span className="ld-val">+₹399</span>
                    </div>
                  )}
                  <div className="ld-row"><span className="ld-lbl">Processing Fee</span><span className="ld-val">+₹457</span></div>
                  <div className="ld-row"><span className="ld-lbl">Principal Amount</span><span className="ld-val">₹5,856</span></div>
                </div>
                <div className="ld-card">
                  <div className="ld-row"><span className="ld-lbl strong">Total repayment</span><span className="ld-val strong">₹9,018</span></div>
                  <div className="ld-divider"></div>
                  <div className="ld-row"><span className="ld-lbl">Monthly EMI</span><span className="ld-val">{loanDetailsHasTrueCare ? '₹500' : '₹467'}</span></div>
                  <div className="ld-row"><span className="ld-lbl">Monthly interest</span><span className="ld-val">3%</span></div>
                  <div className="ld-row"><span className="ld-lbl">Duration</span><span className="ld-val">12 months</span></div>
                </div>
              </div>
            </div>
            <div className="ld-cta">
              <button className="ld-proceed-btn" onClick={closeLoanDetailsBS}>Ok got it</button>
            </div>
            <div className="ld-nav"><div className="ld-nav-handle"></div></div>
          </div>
        </div>

        {/* ======= BENEFITS OVERLAY ======= */}
        <div id="benefitsOverlay" className={`${benefitsOpen ? 'open' : ''}${benefitsFromLoan ? ' from-loan' : ''}`}>
          <div id="benefitsBg"></div>
          <div id="benefitsPanel">
            <div className="bnf-topbar">
              <div className="bnf-pill-handle"></div>
              <button className="bnf-close" onClick={closeBenefitsBS}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 1.5L12.5 12.5M12.5 1.5L1.5 12.5" stroke="#414A52" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="bnf-body">
              <h2 className="bnf-title bnf-title-default">All benefits of True Care Max</h2>
              <div className="bnf-title-loan">
                <span className="bnf-loan-heading">True Care Max @₹399</span>
                <div className="bnf-added-badge">
                  <span>Added</span>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              </div>
              <InsLogos />
              <div style={{ marginBottom: 14 }}></div>
              <div style={{ marginBottom: 14, borderRadius: 12, overflow: 'hidden' }}>
                <PacBanner />
              </div>
              <div className="benefits-header" style={{ marginBottom: 12 }}>
                <svg className="sparkle-ai" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#6F3FD1"/></svg>
                <span className="benefits-label">Benefits you will get @₹399</span>
                <svg className="sparkle-ai" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#6F3FD1"/></svg>
              </div>
              <div className="bnf-list">
                {[
                  { color: 'blue', title: 'Doctor on Call / Chat', desc: 'Twice per month — dedicated doctor consultation via chat', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3.2" stroke="#4B8EF7" strokeWidth="1.4"/><path d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#4B8EF7" strokeWidth="1.4" strokeLinecap="round"/></svg> },
                  { color: 'red', title: 'Blood Test at Home', desc: 'Get lab tests done from the comfort of your home', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="8" y="2" width="4" height="9" rx="2" stroke="#E53E3E" strokeWidth="1.4"/><ellipse cx="10" cy="14.5" rx="3.5" ry="3.5" fill="#E53E3E" opacity=".25" stroke="#E53E3E" strokeWidth="1.3"/></svg> },
                  { color: 'green', title: 'Medicine Discount', desc: 'Save on prescribed medicines with exclusive discounts', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="3" y="8" width="7" height="10" rx="3.5" stroke="#26D07C" strokeWidth="1.4" transform="rotate(-45 3 8)"/><circle cx="13" cy="13" r="2.5" fill="#26D07C" opacity=".3" stroke="#26D07C" strokeWidth="1"/><path d="M12 13.5l.8.8 1.7-1.7" stroke="#26D07C" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/></svg> },
                  { color: 'purple', title: 'Financial Education', desc: 'Curated guides to improve your financial literacy', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 3L2 7.5l8 4.5 8-4.5L10 3z" fill="#6F3FD1" opacity=".25" stroke="#6F3FD1" strokeWidth="1.3" strokeLinejoin="round"/><path d="M5 10.5V15c1.5 1.5 8.5 1.5 10 0v-4.5" stroke="#6F3FD1" strokeWidth="1.3" strokeLinecap="round"/></svg> },
                  { color: 'orange', title: 'Lost KYC Doc Assistance', desc: 'Help recovering lost KYC documents quickly and hassle-free', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="4" y="2" width="12" height="16" rx="2" stroke="#FA823B" strokeWidth="1.4"/><path d="M7 7h6M7 10h4M7 13h3" stroke="#FA823B" strokeWidth="1.2" strokeLinecap="round"/></svg> },
                  { color: 'teal', title: 'One Call Card Block', desc: 'Instantly block your card with a single call, available 24/7', icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="5" width="16" height="11" rx="2" stroke="#0BC5EA" strokeWidth="1.4"/><path d="M2 8.5h16" stroke="#0BC5EA" strokeWidth="1.4"/><path d="M5 12h4M5 14h2" stroke="#0BC5EA" strokeWidth="1.2" strokeLinecap="round"/></svg> },
                ].map((b, i) => (
                  <div key={i}>
                    <div className="bnf-row">
                      <div className={`bnf-icon-wrap bnf-icon-${b.color}`}>{b.icon}</div>
                      <div className="bnf-row-content">
                        <div className="bnf-row-title">{b.title}</div>
                        <div className="bnf-row-desc">{b.desc}</div>
                      </div>
                    </div>
                    {i < 5 && <div className="bnf-divider"></div>}
                  </div>
                ))}
              </div>
            </div>
            <div className="bnf-footer">
              <button className="bnf-cta" onClick={closeBenefitsBS}>Ok, got it</button>
              <div className="bnf-softkey"><Softkey /></div>
            </div>
          </div>
        </div>

        {/* ======= FLOW SELECTOR ======= */}
        <div id="flowSelectorScreen" className={flowDismissed ? 'dismissed' : ''}>
          <div className="fss-statusbar">
            <span className="status-time">14:35</span>
            <StatusIcons />
          </div>
          <div className="fss-body">
            <div className="fss-top-label">Select a flow</div>
            <div className="fss-card">
              <div className="fss-card-heading">Select consent is the Primary action</div>
              <button className="fss-card-btn" onClick={() => startFlow(1)}>Option 1</button>
            </div>
            <div className="fss-card">
              <div className="fss-card-heading">CTA + Select consent is the Primary action</div>
              <button className="fss-card-btn" onClick={() => startFlow(2)}>Option 2</button>
            </div>
          </div>
          <div className="fss-nav"><div className="fss-nav-handle"></div></div>
        </div>

      </div>
    </div>
  )
}

