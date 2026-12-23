// Share through the system's own sheet, or put the address on the clipboard
// where there is none. `copy` does the copying and says so on the page.
export async function shareOrCopy({ title, text, url }, copy) {
  if (!navigator.share) return copy(url);
  try {
    await navigator.share({ title, text, url });
  } catch {} // The reader closed the system's own sheet.
}
