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
    doc.text(`Export: ${filenameBase}`, 14, 15);
    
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
      startY: 20,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [15, 23, 42] }, // Slate 900 for dark theme matching
      alternateRowStyles: { fillColor: [248, 250, 252] }, // Slate 50
    });
    
    doc.save(fileName);
  }
};
