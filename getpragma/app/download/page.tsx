import Link from 'next/link'
import { DownloadPlatforms } from '@/components/download-platforms'
export const metadata = { title: 'Download Pragma' }
export default function DownloadPage() { return <><header className="page-hero"><p className="eyebrow">PRAGMA / DOWNLOAD</p><h1>Get Pragma on your machine.</h1><p>We’ll highlight the download for your computer. You can still choose another operating system below.</p></header><section className="page-body"><DownloadPlatforms /><p className="download-account-note">You can download the installer without an account. Sign in or create your Pragma account when you open the app to connect your workspace and plan.</p><p><Link href="/sign-up" className="muted-link">Create your Pragma account ↗</Link></p></section></> }
