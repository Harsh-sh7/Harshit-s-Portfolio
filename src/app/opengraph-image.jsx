import { ImageResponse } from 'next/og';

export const alt = 'Harshit Shakya — Full-stack developer & AI engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The card people see when the link is shared on LinkedIn, X, WhatsApp or Slack
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#000000',
          color: '#ededef',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 30, fontFamily: 'monospace' }}>
          <span style={{ color: '#9d9da6' }}>~/</span>
          <span>harshit</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 84, letterSpacing: '-0.03em', lineHeight: 1.05 }}>Harshit Shakya</div>
          <div style={{ marginTop: 20, fontSize: 38, color: '#9d9da6' }}>
            Full-stack developer & AI engineer
          </div>
          <div style={{ marginTop: 28, fontSize: 28, color: '#9d9da6', maxWidth: 900, lineHeight: 1.4 }}>
            Web apps in TypeScript, React and Next.js, with agentic AI built on LangChain and LangGraph
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', fontSize: 26, color: '#ededef' }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: '#4cc38a', marginRight: 14 }} />
          Available for work
          <span style={{ color: '#6e6e76', margin: '0 18px' }}>·</span>
          <span style={{ color: '#9d9da6' }}>Sonipat, India</span>
        </div>
      </div>
    ),
    size
  );
}
