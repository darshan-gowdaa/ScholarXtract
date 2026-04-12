import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const executeExport = async (data, format, filenameBase, headers, options = {}) => {
  if (!data || !data.length) return;
  
  const fileName = `${filenameBase}.${format}`;

  if (format === "xlsx" || format === "csv") {
    // Generate Workbook for XLSX or CSV
    const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    XLSX.writeFile(workbook, fileName, { bookType: format === 'csv' ? 'csv' : 'xlsx' });
  } else if (format === "pdf") {
    // Generate PDF
    const doc = new jsPDF("landscape");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(30, 30, 30);
    const displayTitle = options.pdfTitle || filenameBase.replace(/_/g, ' ');
    doc.text(displayTitle, 14, 18);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    
    const generatedText = `Generated on: ${new Date().toLocaleString()} `;
    doc.text(generatedText, 14, 25);
    const generatedWidth = doc.getTextWidth(generatedText);
    
    doc.text("by using ", 14 + generatedWidth, 25);
    const byUsingWidth = doc.getTextWidth("by using ");
    
    doc.setTextColor(30, 100, 230);
    doc.text("https://scholar-xtract.vercel.app/", 14 + generatedWidth + byUsingWidth, 25);
    const linkWidth = doc.getTextWidth("https://scholar-xtract.vercel.app/");
    doc.link(14 + generatedWidth + byUsingWidth, 25 - 3.5, linkWidth, 5, { url: "https://scholar-xtract.vercel.app/" });
    
    doc.setTextColor(80, 80, 80);
    doc.text(`Total Records: ${data.length}`, 14, 30);
    
    const displayHeaders = headers ? headers : Object.keys(data[0] || {});
    const isBulkExport = displayHeaders.includes("Profile");
    const groupingColumn = isBulkExport ? "Profile" : null;
    
    const groupedData = [];
    if (groupingColumn) {
        // preserve order
        const groupsMap = new Map();
        data.forEach((row) => {
            const key = String(row[groupingColumn] ?? "Unknown");
            if (!groupsMap.has(key)) groupsMap.set(key, { rows: [], url: row["Profile URL"] || "" });
            groupsMap.get(key).rows.push(row);
        });
        groupsMap.forEach((groupInfo, key) => {
            groupedData.push({ groupTitle: key, groupUrl: groupInfo.url, data: groupInfo.rows });
        });
    } else {
        groupedData.push({ groupTitle: null, groupUrl: null, data: data });
    }

    let currentY = 35;
    const localHeaders = displayHeaders.filter(h => h !== groupingColumn && h !== "#" && h !== "Profile URL");
    const pdfHeaders = ["Sl.", ...localHeaders];

    groupedData.forEach(({ groupTitle, groupUrl, data: groupRows }) => {
        if (groupTitle) {
            // New page if not enough space
            if (currentY > doc.internal.pageSize.getHeight() - 40) {
                doc.addPage();
                currentY = 20;
            }
            doc.setFont("helvetica", "bold");
            doc.setFontSize(13);
            doc.setTextColor(30, 100, 230);
            
            const titleText = `Scholar: ${groupTitle}`;
            doc.text(titleText, 14, currentY);
            
            if (groupUrl) {
                const textWidth = doc.getTextWidth(titleText);
                doc.link(14, currentY - 5, textWidth, 6, { url: groupUrl });
            }
            currentY += 5;
        }

        const tableBody = groupRows.map((row, index) => {
            let mappedRow;
            if (!headers) {
                mappedRow = Object.keys(row)
                   .filter(k => k !== groupingColumn && k !== "#" && k !== "Profile URL")
                   .map(k => String(row[k] ?? ""));
            } else {
                mappedRow = localHeaders.map(h => String(row[h] ?? ""));
            }
            return [index + 1, ...mappedRow];
        });

        autoTable(doc, {
            head: [pdfHeaders],
            body: tableBody,
            startY: currentY,
            theme: 'grid',
            styles: { 
                font: 'helvetica', 
                fontSize: 8, 
                cellPadding: { top: 2, right: 3, bottom: 2, left: 3 },
                valign: 'middle',
                overflow: 'linebreak',
                cellWidth: 'wrap',
            },
            columnStyles: {
                0: { cellWidth: 10, halign: 'center' },       // Sl.
                1: { cellWidth: 'auto', minCellWidth: 40 },   // Title
                2: { cellWidth: 'auto', minCellWidth: 25 },   // Authors
                3: { cellWidth: 'auto', minCellWidth: 20 },   // Journal / Source
                4: { cellWidth: 15, halign: 'center' },       // Cited By
                5: { cellWidth: 15, halign: 'center' },       // Year
                6: { cellWidth: 16, textColor: [30, 100, 230], fontStyle: 'bold', halign: 'center' }, // Article Link
                7: { cellWidth: 16, textColor: [30, 100, 230], fontStyle: 'bold', halign: 'center' }, // Citations Link
            },
            headStyles: { 
                fillColor: [40, 40, 40],
                textColor: [255, 255, 255],
                fontStyle: 'bold',
                halign: 'center',
            },
            alternateRowStyles: { 
                fillColor: [250, 250, 250] 
            },
            margin: { top: 20, right: 10, bottom: 20, left: 10 },
            didParseCell: (hookData) => {
                if (hookData.section === 'body') {
                    const val = hookData.cell.raw;
                    if (typeof val === 'string' && val.startsWith('http')) {
                        hookData.cell.text = ["Link \u2197"];
                    }
                }
            },
            didDrawCell: (hookData) => {
                // Add hyperlinks for link columns
                if (hookData.section === 'body') {
                    const val = hookData.cell.raw;
                    if (typeof val === 'string' && val.startsWith('http')) {
                        doc.link(hookData.cell.x, hookData.cell.y, hookData.cell.width, hookData.cell.height, { url: val });
                    }
                }
            },
        });
        
        currentY = doc.lastAutoTable.finalY + 12;
    });
    
    doc.save(fileName);
  }
};
