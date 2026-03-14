'use client'

import { useRef } from 'react'
import QRCode from 'react-qr-code'
import { Download, Printer } from 'lucide-react'

interface WorksiteQRCodeProps {
  url: string
  siteName: string
}

export function WorksiteQRCode({ url, siteName }: WorksiteQRCodeProps) {
  const qrRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow || !qrRef.current) return

    const svgElement = qrRef.current.querySelector('svg')
    if (!svgElement) return

    const svgContent = svgElement.outerHTML

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code - ${siteName}</title>
          <style>
            body { font-family: sans-serif; text-align: center; padding: 40px; background: white; }
            h1 { font-size: 24px; margin-bottom: 8px; }
            p { color: #666; margin-bottom: 24px; font-size: 14px; }
            .qr-wrapper { display: inline-block; padding: 20px; border: 2px solid #e5e7eb; border-radius: 12px; }
            .url { margin-top: 16px; font-family: monospace; font-size: 12px; color: #374151; word-break: break-all; }
            .instruction { margin-top: 24px; font-size: 14px; color: #4b5563; background: #f9fafb; padding: 16px; border-radius: 8px; }
          </style>
        </head>
        <body>
          <h1>🦺 Report a Safety Incident</h1>
          <p>${siteName}</p>
          <div class="qr-wrapper">${svgContent}</div>
          <div class="url">${url}</div>
          <div class="instruction">
            <strong>Scan this QR code with your phone camera</strong><br>
            Report injuries, near-misses, and safety hazards.<br>
            No app or login required.
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div>
      <div ref={qrRef} className="bg-white p-4 rounded-xl inline-block w-full flex justify-center mb-4">
        <QRCode
          value={url}
          size={160}
          style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white py-2.5 rounded-xl text-sm transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
        <button
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-2 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 py-2.5 rounded-xl text-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Download
        </button>
      </div>
    </div>
  )
}
