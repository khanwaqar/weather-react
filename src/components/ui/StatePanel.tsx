import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react'

export function LoadingPanel({ label = 'Loading weather data' }: { label?: string }) {
  return <div className="state-panel" role="status"><LoaderCircle className="spin" size={22} /><span>{label}</span></div>
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="state-panel state-error" role="alert"><AlertTriangle size={21} /><span>{message}</span>{onRetry && <button className="icon-button" type="button" onClick={onRetry} aria-label="Retry"><RefreshCw size={17} /></button>}</div>
}

export function EmptyPanel({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-panel"><div className="empty-orbit"><span /></div><h3>{title}</h3><p>{detail}</p></div>
}
