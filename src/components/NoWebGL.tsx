// NoWebGL fallback component

export default function NoWebGL({ onSwitchToFull }: { onSwitchToFull?: () => void }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0d0d0f',
      color: '#f0ece4',
      fontFamily: 'Space Grotesk, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      textAlign: 'center',
    }}>
      <div style={{
        width: 60,
        height: 60,
        border: '1px solid rgba(96,165,250,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        fontSize: 24,
      }}>⚠️</div>

      <h1 style={{
        fontFamily: 'Syne, sans-serif',
        fontSize: 'clamp(28px, 4vw, 48px)',
        fontWeight: 800,
        letterSpacing: '-0.02em',
        marginBottom: 16,
      }}>Rohith</h1>

      <h2 style={{
        fontSize: 18,
        fontWeight: 400,
        color: '#60a5fa',
        marginBottom: 24,
        fontStyle: 'italic',
      }}>Software Developer · Full-Stack & AI Engineer</h2>

      <p style={{
        fontSize: 14,
        color: '#8a8680',
        maxWidth: 480,
        lineHeight: 1.7,
        marginBottom: 40,
      }}>
        This portfolio uses WebGL for its 3D environment, which isn&apos;t supported by your browser or device.
        You can still reach Rohith through the links below.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
        <a href="mailto:rohith82005@gmail.com" style={{ color: '#60a5fa', textDecoration: 'none', fontSize: 14 }}>
          rohith82005@gmail.com
        </a>
        <a href="https://www.linkedin.com/in/rohith-h-p-b4ab3a282/" target="_blank" rel="noopener noreferrer"
          style={{ color: '#60a5fa', textDecoration: 'none', fontSize: 14 }}>
          LinkedIn
        </a>
        <a href="https://github.com/Rohith7276" target="_blank" rel="noopener noreferrer"
          style={{ color: '#60a5fa', textDecoration: 'none', fontSize: 14 }}>
          GitHub
        </a>
        {onSwitchToFull && (
          <button
            onClick={onSwitchToFull}
            style={{
              marginTop: 12,
              padding: '10px 20px',
              borderRadius: 999,
              border: '1px solid rgba(56, 189, 248, 0.45)',
              background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
              color: '#ffffff',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Open Full Portfolio
          </button>
        )}
      </div>
    </div>
  )
}
