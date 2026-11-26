import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// The mock services add ~100-150 ms of latency per call; leave headroom for slow CI machines.
configure({ asyncUtilTimeout: 4000 })

afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

// jsdom does not implement <dialog> modal methods or IntersectionObserver.
// Minimal stand-ins keep components that use them renderable; behaviour that depends on
// real layout (sticky bar, scroll snapping) is covered by the manual/browser checklist instead.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
    root = null
    rootMargin = ''
    thresholds = []
  } as unknown as typeof IntersectionObserver
}

// Components scroll to top on route change.
window.scrollTo = () => {}
