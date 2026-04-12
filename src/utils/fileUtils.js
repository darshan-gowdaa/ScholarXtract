// src/utils/fileUtils.js

export const sanitizeSheetName = (label, fallbackIndex) => {
  if (label && label.trim()) {
    return label
      .trim()
      .replace(/[^a-z0-9\s-]/gi, "")
      .slice(0, 28);
  }
  return `Profile_${fallbackIndex}`;
};

export const buildWorkbookFileName = () => {
  const now = new Date();
  const date = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getFullYear()).slice(-2)}`;
  const time = now.toTimeString().split(' ')[0].replace(/:/g, '');
  return `ScholarXtract_Bulk_Report_${date}_${time}.xlsx`;
};
