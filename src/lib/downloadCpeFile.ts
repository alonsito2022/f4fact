import { toast } from "react-toastify";

/**
 * Descarga XML/CDR vía navegación nativa (sin fetch+blob).
 * Chrome marca como "descarga no verificada" los archivos creados con
 * URL.createObjectURL tras un fetch cross-origin.
 */
export function downloadCpeFile(
  url: string,
  filename: string,
  driveKind?: "firma" | "cdr",
  operationId?: number,
  ticketSummaryId?: number,
) {
  const useTicketSummary = Boolean(driveKind && ticketSummaryId);
  const useDrive = Boolean(driveKind && operationId);
  if (!filename || (!useTicketSummary && !useDrive && !url)) {
    toast.error("URL o nombre de archivo no válido");
    return;
  }

  const downloadUrl = useTicketSummary
    ? `${process.env.NEXT_PUBLIC_BASE_API}/operations/ticket_summary_file/${ticketSummaryId}/${driveKind}/`
    : useDrive
      ? `${process.env.NEXT_PUBLIC_BASE_API}/operations/drive_file/${operationId}/${driveKind}/`
      : url.toString().replace("http:", "https:");

  console.log("[Drive/XML] descarga por navegación", {
    operationId,
    ticketSummaryId,
    driveKind,
    downloadUrl,
  });

  const link = document.createElement("a");
  link.href = downloadUrl;
  // Sin fetch/blob ni target=_blank: el navegador recibe Content-Disposition
  // attachment del proxy Django y descarga el archivo de forma verificable.
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
