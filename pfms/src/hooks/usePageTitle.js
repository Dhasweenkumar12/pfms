// src/hooks/usePageTitle.js
import { useEffect } from 'react'

// Sets the browser tab title automatically for each page
// Usage inside any page: usePageTitle('Dashboard')
export function usePageTitle(title) {
  useEffect(() => {
    // Sets tab to "Dashboard | PFMS"
    document.title = title
      ? `${title} | PFMS`
      : 'PFMS — Personal Finance Manager'

    // When you leave the page, reset the title
    return () => {
      document.title = 'PFMS — Personal Finance Manager'
    }
  }, [title])
}