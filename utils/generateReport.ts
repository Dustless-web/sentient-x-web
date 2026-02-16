import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateMissionReport = (data: any[]) => {
  if (!data || data.length === 0) return;

  // --- 1. PREPARE THE DATA & STATS ---
  const total = data.length;
  let posCount = 0, neuCount = 0, negCount = 0, totalScore = 0;
  const keywordTally: Record<string, number> = {};

  data.forEach(item => {
    // Tally Sentiment
    totalScore += item.score;
    if (item.score > 0.1) posCount++;
    else if (item.score < -0.1) negCount++;
    else neuCount++;

    // Tally Keywords
    if (item.keywords) {
      const words = typeof item.keywords === 'string' ? item.keywords.split(',') : item.keywords;
      words.forEach((w: string) => {
        const clean = w.trim().toUpperCase();
        if (clean) keywordTally[clean] = (keywordTally[clean] || 0) + 1;
      });
    }
  });

  const averageScore = (totalScore / total) * 100;
  const topKeywords = Object.entries(keywordTally)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(k => `${k[0]} (${k[1]})`)
    .join(" | ");

  // AI Executive Brief Logic
  let insight = "System Stable: User sentiment is currently neutral. Monitoring for emerging trends and anomalies.";
  if (averageScore > 25) insight = "System Nominal: Sentiment is highly positive. Current user experience parameters are optimal.";
  else if (averageScore < -25) insight = "Critical Alert: Overall sentiment has dropped into severe negative territory. Immediate review advised.";
  else if ((negCount / total) > 0.4) insight = "Warning: While overall score is stable, a high volume of negative friction is present in recent logs.";

  // --- 2. INITIALIZE PDF DOCUMENT ---
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleString();
  const targetBank = data[0]?.bank || "Mixed Datasets";

  // --- 3. BUILD THE HEADER ---
  // Background Header Block
  doc.setFillColor(9, 9, 11); // Zinc-950
  doc.rect(0, 0, 210, 40, "F");

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("SENTIENTX", 14, 22);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(161, 161, 170); // Zinc-400
  doc.text("NEURAL TELEMETRY & SENTIMENT REPORT", 14, 30);

  // Meta info on the right
  doc.setFontSize(9);
  doc.text(`DATE: ${dateStr}`, 130, 22);
  doc.text(`BANK: ${targetBank.toUpperCase()}`, 130, 28);

  // --- 4. BUILD THE EXECUTIVE SUMMARY ---
  doc.setTextColor(24, 24, 27); // Zinc-900
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Executive Brief", 14, 55);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(63, 63, 70); // Zinc-700
  const splitInsight = doc.splitTextToSize(`ANALYSIS: ${insight}`, 180);
  doc.text(splitInsight, 14, 62);

  // --- 5. BUILD KEY METRICS SECTION ---
  doc.setDrawColor(228, 228, 231); // Zinc-200 line
  doc.line(14, 75, 196, 75);

  doc.setTextColor(24, 24, 27);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Key Metrics", 14, 85);

  // Stats text
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(63, 63, 70);
  doc.text(`Total Records Analyzed: ${total}`, 14, 93);
  
  // Color code the Net Sentiment
  doc.text(`Net Sentiment Score: `, 14, 100);
  if (averageScore > 0) doc.setTextColor(16, 185, 129); // Emerald
  else if (averageScore < 0) doc.setTextColor(239, 68, 68); // Red
  doc.setFont("helvetica", "bold");
  doc.text(`${averageScore > 0 ? '+' : ''}${averageScore.toFixed(1)}%`, 48, 100);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(63, 63, 70);
  doc.text(`Sentiment Distribution: ${posCount} Positive / ${neuCount} Neutral / ${negCount} Negative`, 14, 107);
  
  doc.setFont("helvetica", "bold");
  doc.text(`Top Trending Entities:`, 14, 114);
  doc.setFont("helvetica", "normal");
  doc.text(topKeywords || "None Detected", 53, 114);

  doc.line(14, 122, 196, 122);

  // --- 6. BUILD THE DATA TABLE ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(24, 24, 27);
  doc.text("Raw Telemetry Logs", 14, 132);

  // Sort data so most recent/relevant are first, cap at 100 to save PDF size
  const tableData = [...data]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 100) 
    .map(item => [
      item.text.length > 80 ? item.text.substring(0, 80) + "..." : item.text,
      item.keywords || "-",
      item.score > 0.1 ? "Positive" : item.score < -0.1 ? "Negative" : "Neutral",
      `${(item.score * 100).toFixed(1)}%`
    ]);

  autoTable(doc, {
    startY: 138,
    head: [["Feedback snippet", "Entities", "Label", "Score"]],
    body: tableData,
    theme: "grid",
    headStyles: { 
      fillColor: [24, 24, 27], // Dark Header
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 10
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [63, 63, 70],
    },
    columnStyles: {
      0: { cellWidth: 80 }, // Text column
      1: { cellWidth: 40 }, // Keywords
      2: { cellWidth: 30 }, // Label
      3: { cellWidth: 20, halign: 'right' } // Score
    },
    // Dynamically color the text in the "Label" and "Score" columns
    didParseCell: function(data) {
      if (data.section === 'body') {
        // BYPASS: Tell TypeScript this is definitely an array of strings
        const rawRow = data.row.raw as string[];
        if (!rawRow) return;

        const scoreStr = String(rawRow[3]);
        const isPositive = scoreStr.includes('+') || parseFloat(scoreStr) > 0;
        const isNegative = scoreStr.includes('-') || parseFloat(scoreStr) < 0;

        if (data.column.index === 2 || data.column.index === 3) {
          if (isPositive) data.cell.styles.textColor = [16, 185, 129]; // Emerald
          else if (isNegative) data.cell.styles.textColor = [239, 68, 68]; // Red
        }
      }
    },
  });

  // --- 7. FOOTER AND SAVE ---
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(161, 161, 170);
    doc.text(
      `SentientX Neural Engine - Generated ${new Date().toLocaleDateString()} - Page ${i} of ${pageCount}`, 
      14, 
      doc.internal.pageSize.height - 10
    );
  }

  // Download the file
  const safeBankName = targetBank.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`SentientX_Report_${safeBankName}_${new Date().toISOString().split('T')[0]}.pdf`);
};