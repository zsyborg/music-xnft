import '../styles/globals.css'

export const metadata = {
  title: 'Music Synth xNFT',
  description: 'A tiny drum machine that lives in your wallet',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

