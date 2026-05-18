// src/components/layout/AppLayout.jsx
import Sidebar from './Sidebar'

function AppLayout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC' }}>

      {/* Sidebar handles showing itself correctly on desktop vs mobile */}
      <Sidebar />

      {/*
        This <style> block handles responsive layout.
        On desktop (> 768px): main content sits to the RIGHT of the 240px sidebar.
        On mobile  (≤ 768px): main content takes full width + has top padding
                               because the sidebar becomes a top bar instead.
      */}
      <style>{`
        .pfms-main {
          margin-left: 240px;
          flex: 1;
          min-height: 100vh;
          overflow: auto;
          background: #F8FAFC;
        }
        @media (max-width: 768px) {
          .pfms-main {
            margin-left: 0;
            padding-top: 64px;
          }
          .pfms-desktop-sidebar {
            display: none !important;
          }
          .pfms-mobile-bar {
            display: flex !important;
          }
        }
      `}</style>

      <main className="pfms-main">
        {children}
      </main>

    </div>
  )
}

export default AppLayout