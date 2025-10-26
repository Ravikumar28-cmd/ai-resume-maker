import Link from 'next/link'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-800">AI Resume Lab</h1>
          <nav className="space-x-4">
            <Link href="/match" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Match</Link>
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">AI Suggest</Link>
            <Link href="/interview" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Interview</Link>
            {/* <Link href="/about" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">About</Link> */}
          </nav>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
    </div>
  )
}