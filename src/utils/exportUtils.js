import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const executeExport = async (data, format, filenameBase, headers) => {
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
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    
    const displayTitle = filenameBase.replace(/_/g, ' ');
    doc.text(displayTitle, 14, 15);
    
    // Convert data array of objects to array of arrays based on headers
    const tableBody = data.map(row => {
        if (!headers) {
            return Object.values(row).map(val => String(val ?? ""));
        }
        return headers.map(h => String(row[h] ?? ""));
    });
    
    const displayHeaders = headers ? headers : Object.keys(data[0] || {});

    autoTable(doc, {
      head: [displayHeaders],
      body: tableBody,
      startY: 22,
      theme: 'plain',
      styles: { 
        font: 'helvetica', 
        fontSize: 8, 
        textColor: [60, 60, 60], 
        lineColor: [220, 220, 220], 
        lineWidth: 0.1,
        cellPadding: 3,
      },
      headStyles: { 
        fontStyle: 'bold', 
        textColor: [20, 20, 20], 
        fillColor: [245, 245, 245],
      },
      alternateRowStyles: { 
        fillColor: [252, 252, 252] 
      },
      margin: { top: 20, right: 14, bottom: 20, left: 14 },
    });
    
    doc.save(fileName);
  }
};
