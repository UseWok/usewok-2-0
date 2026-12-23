// The step marks of Defense (public/tt-df-stream.js): a web search is Google's own "G", thinking is the light bulb.
const P = {
  observe: <><path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z" /><circle cx="9" cy="9" r="2.25" /></>,
  decide: <path d="M9 16.25V10.5M9 10.5L4 5.5M9 10.5l5-5M4 5.5V2.75M4 5.5H1.25M14 5.5V2.75M14 5.5h2.75" />,
  action: <path d="M10.25 1.75L3.5 10h5l-.75 6.25L14.5 8h-5z" />,
  connector: <path d="M6.25 1.75v3M11.75 1.75v3M4.25 4.75h9.5v3a4.75 4.75 0 0 1-9.5 0zM9 12.5v3.75" />,
  publish: <path d="M16.25 1.75L8.5 9.5M16.25 1.75l-5 14.5-2.75-6.75L1.75 6.75z" />,
  event: <><rect x="2.25" y="3.25" width="13.5" height="12.5" rx="2.5" /><path d="M5.75 1.75v3M12.25 1.75v3M2.25 7.25h13.5" /></>,
  proof: <path d="M15.25 4.75L7 13 2.75 8.75" />,
  think: <path d="M6.75 13.25h4.5M7.5 16.25h3M9 1.75a5 5 0 0 0-3 9c.6.45 1 1.1 1.1 1.85l.05.4h3.7l.05-.4c.1-.75.5-1.4 1.1-1.85a5 5 0 0 0-3-9z" />,
  start: <><circle cx="9" cy="9" r="7.25" /><path d="M9 5v4l2.75 1.75" /></>,
  end: <path d="M3.75 16.25V2.75M3.75 3.5h9.5l-2 3.25 2 3.25h-9.5" />,
};

export default function StepIcon({ k }) {
  if (k === "search") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
    );
  }
  return <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[k] || P.observe}</svg>;
}