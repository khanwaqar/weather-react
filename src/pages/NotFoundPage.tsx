import { Link } from 'react-router-dom'
import { ArrowLeft, CloudSun } from 'lucide-react'

export default function NotFoundPage() {
  return <section className="empty-panel not-found-panel"><CloudSun size={32} color="var(--blue)" /><h1>That forecast moved on.</h1><p>The page you requested isn’t part of SkyPulse. Return to the dashboard to check the weather.</p><Link to="/" className="button button-primary"><ArrowLeft size={15} />Back to overview</Link></section>
}
