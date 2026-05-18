// src/components/layout/Sidebar.jsx
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, PieChart,
  Target, FileText, LogOut, TrendingUp,
  Wallet, Menu, X
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

// All navigation links in one array — easy to add more later
const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/transactions', icon: ArrowLeftRight,  label: 'Transactions' },
  { to: '/analytics',    icon: PieChart,        label: 'Analytics'    },
  { to: '/budget',       icon: Target,          label: 'Budget'       },
  { to: '/accounts',     icon: Wallet,          label: 'Accounts'     },
  { to: '/reports',      icon: FileText,        label: 'Reports'      }
]

function Sidebar() {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()

  // Controls whether mobile drawer is open or closed
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    navigate('/login')
  }

  // The actual nav links — shared between desktop and mobile drawer
  // Extracted so we don't repeat the JSX twice
  function NavLinks() {
    return (
      <>
        {/* Brand logo + user name */}
        <div style={styles.brand}>
          <div style={styles.logoCircle}>
            <TrendingUp size={22} color="#FFFFFF" />
          </div>
          <div>
            <div style={styles.brandName}>PFMS</div>
            <div style={styles.userName}>
              {user?.user_metadata?.full_name || user?.email?.split('@')[0]}
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={styles.nav}>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}  // close drawer on mobile tap
              style={({ isActive }) => ({
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {})
              })}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Sign out button at the bottom */}
        <button style={styles.signOut} onClick={handleSignOut}>
          <LogOut size={18} />
          <span>Sign out</span>
        </button>
      </>
    )
  }

  return (
    <>
      {/* ── DESKTOP sidebar ─────────────────────────────────────────────────
          Always visible on screens wider than 768px.
          AppLayout's CSS hides this on mobile via className.           ── */}
      <aside
        className="pfms-desktop-sidebar"
        style={styles.desktopSidebar}
      >
        <NavLinks />
      </aside>

      {/* ── MOBILE top bar ──────────────────────────────────────────────────
          Hidden by default. AppLayout's CSS shows this on mobile only.
          Shows brand name on the left, hamburger button on the right.  ── */}
      <div
        className="pfms-mobile-bar"
        style={styles.mobileBar}
      >
        {/* Brand on the left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={styles.logoCircle}>
            <TrendingUp size={18} color="#FFFFFF" />
          </div>
          <span style={styles.brandName}>PFMS</span>
        </div>

        {/* Hamburger / Close button */}
        <button
          style={styles.menuBtn}
          onClick={() => setMobileOpen(prev => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ── MOBILE drawer ───────────────────────────────────────────────────
          Slides in from the left when hamburger is clicked.
          The dark backdrop closes the drawer when tapped.              ── */}
      {mobileOpen && (
        <>
          {/* Dark backdrop */}
          <div
            style={styles.mobileBackdrop}
            onClick={() => setMobileOpen(false)}
          />

          {/* The drawer panel itself */}
          <aside style={styles.mobileDrawer}>
            <NavLinks />
          </aside>
        </>
      )}
    </>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const SIDEBAR_BG = '#1E1B4B'   // dark indigo — matches the design

const styles = {
  // Desktop sidebar — fixed to left edge, full height
  desktopSidebar: {
    width: '240px',
    minHeight: '100vh',
    background: SIDEBAR_BG,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 100
  },

  // Mobile top bar — fixed at top, hidden by default (AppLayout CSS shows it)
  mobileBar: {
    display: 'none',           // AppLayout overrides this to 'flex' on mobile
    position: 'fixed',
    top: 0, left: 0, right: 0,
    zIndex: 200,
    background: SIDEBAR_BG,
    padding: '12px 20px',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  // Hamburger button in mobile bar
  menuBtn: {
    background: 'rgba(255,255,255,0.15)',
    border: 'none',
    borderRadius: '8px',
    padding: '8px',
    cursor: 'pointer',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center'
  },

  // Dark overlay behind mobile drawer
  mobileBackdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    zIndex: 300
  },

  // The mobile drawer panel
  mobileDrawer: {
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    width: '260px',
    background: SIDEBAR_BG,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    zIndex: 400,
    overflowY: 'auto'
  },

  // Brand section (logo + name + username)
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 12px',
    marginBottom: '32px'
  },
  logoCircle: {
    width: '44px', height: '44px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0
  },
  brandName: {
    fontSize: '18px', fontWeight: '700',
    color: '#FFFFFF', letterSpacing: '1px'
  },
  userName: {
    fontSize: '12px', color: '#818CF8', marginTop: '2px'
  },

  // Nav container
  nav: {
    display: 'flex', flexDirection: 'column',
    gap: '4px', flex: 1
  },

  // Individual nav link
  navItem: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 16px', borderRadius: '12px',
    color: '#A5B4FC', fontSize: '14px', fontWeight: '500',
    textDecoration: 'none', transition: 'all 0.2s'
  },

  // Active nav link (current page)
  navItemActive: {
    background: 'rgba(99, 102, 241, 0.25)',
    color: '#FFFFFF'
  },

  // Sign out button
  signOut: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 16px', borderRadius: '12px',
    color: '#F87171', background: 'transparent',
    border: 'none', cursor: 'pointer',
    fontSize: '14px', fontWeight: '500',
    width: '100%', marginTop: '16px'
  }
}

export default Sidebar