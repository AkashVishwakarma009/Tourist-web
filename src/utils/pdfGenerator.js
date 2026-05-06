import jsPDF from 'jspdf'
import 'jspdf-autotable'

/**
 * Generate a PDF for a saved itinerary
 * @param {Object} itinerary - The itinerary object from generateItinerary()
 */
export function exportItineraryPDF(itinerary) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const BLUE  = [37,  99,  235]
  const DARK  = [31,  41,  55]
  const GRAY  = [107, 114, 128]
  const LIGHT = [243, 244, 246]

  const pageW = doc.internal.pageSize.getWidth()

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(...BLUE)
  doc.rect(0, 0, pageW, 40, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('Smart Tourist Guide', pageW / 2, 15, { align: 'center' })

  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text(`Travel Itinerary — ${itinerary.destination}`, pageW / 2, 25, { align: 'center' })

  doc.setFontSize(9)
  doc.text(`Generated on ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}`, pageW / 2, 33, { align: 'center' })

  // ── Summary Box ─────────────────────────────────────────────────────────
  let y = 50
  doc.setFillColor(...LIGHT)
  doc.roundedRect(14, y, pageW - 28, 28, 3, 3, 'F')

  doc.setTextColor(...DARK)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  const summaryItems = [
    [`📍 Destination`, itinerary.destination],
    [`📅 Duration`,    `${itinerary.days} Day${itinerary.days > 1 ? 's' : ''}`],
    [`💰 Budget`,      itinerary.budgetLabel || itinerary.budget],
    [`🏨 Hotel`,       itinerary.recommendedHotel?.name || 'To be arranged'],
    [`💵 Est. Total`,  `₹${(itinerary.totalEstimatedCost || 0).toLocaleString('en-IN')}`],
  ]

  const colW = (pageW - 28) / 3
  summaryItems.forEach((item, i) => {
    const col = i % 3
    const row = Math.floor(i / 3)
    const x   = 18 + col * colW
    const sy  = y + 8 + row * 12
    doc.setFont('helvetica', 'bold')
    doc.text(item[0] + ': ', x, sy)
    doc.setFont('helvetica', 'normal')
    const labelW = doc.getTextWidth(item[0] + ': ')
    doc.text(item[1], x + labelW, sy)
  })

  y += 36

  // ── Day-wise Itinerary ───────────────────────────────────────────────────
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(...BLUE)
  doc.text('Day-wise Itinerary', 14, y)
  y += 6

  const tableBody = (itinerary.days_plan || []).map((d) => [
    d.title || `Day ${d.day}`,
    `☀️ ${d.morning}\n🌤 ${d.afternoon}\n🌙 ${d.evening}`,
    `🍳 ${d.breakfast}\n🍱 ${d.lunch}\n🍽 ${d.dinner}`,
    `₹${(d.estimatedDailyCost || 0).toLocaleString('en-IN')}`,
  ])

  doc.autoTable({
    startY: y,
    head:   [['Day', 'Activities', 'Meals', 'Est. Cost']],
    body:   tableBody,
    styles:           { fontSize: 9, cellPadding: 4, overflow: 'linebreak', valign: 'top' },
    headStyles:       { fillColor: BLUE, textColor: 255, fontStyle: 'bold' },
    alternateRowStyles:{ fillColor: [249, 250, 251] },
    columnStyles: {
      0: { cellWidth: 28, fontStyle: 'bold' },
      1: { cellWidth: 72 },
      2: { cellWidth: 60 },
      3: { cellWidth: 22, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  })

  y = doc.lastAutoTable.finalY + 10

  // ── Tips Section ─────────────────────────────────────────────────────────
  if (itinerary.tips?.length) {
    if (y > 250) { doc.addPage(); y = 20 }
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(...BLUE)
    doc.text('Travel Tips', 14, y)
    y += 7

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...DARK)
    itinerary.tips.forEach((tip) => {
      const lines = doc.splitTextToSize(`• ${tip}`, pageW - 28)
      doc.text(lines, 14, y)
      y += lines.length * 5 + 2
    })
  }

  // ── Footer ───────────────────────────────────────────────────────────────
  const pageCount = doc.internal.getNumberOfPages()
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...GRAY)
    doc.text(
      `Smart Tourist Guide  •  Page ${p} of ${pageCount}  •  smarttouristguide.web.app`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' },
    )
  }

  // Save
  const filename = `itinerary-${itinerary.destination?.toLowerCase().replace(/\s+/g, '-')}-${itinerary.days}days.pdf`
  doc.save(filename)
}
