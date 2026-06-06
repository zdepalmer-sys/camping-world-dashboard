import './globals.css'

export const metadata = {
  title: 'Camping World — Inventory Dashboard',
  description: 'Role-aware inventory & posting dashboard',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
