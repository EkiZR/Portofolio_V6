export const cvPath = "cv.pdf"
export const cvBucket = "portfolio-cv"
export const downloadName = "Eki_Zulfar_Rachman_CV.pdf"

export async function validateCv(file) {
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) {
    throw new Error("Choose a PDF file.")
  }
  if (file.size > 5 * 1024 * 1024) throw new Error("Your PDF must be 5 MB or smaller.")
  if ((await file.slice(0, 5).text()) !== "%PDF-") throw new Error("This file is not a valid PDF.")
}

export function formatSize(size) {
  return size < 1048576 ? Math.ceil(size / 1024) + " KB" : (size / 1048576).toFixed(1) + " MB"
}
