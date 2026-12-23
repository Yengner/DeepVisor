import 'server-only';

/** PDF rendering, for the PDF routes in src/app/api only. Importing this loads @react-pdf/renderer. */
export { renderReportPdfBuffer, toReportFileName } from './server/pdf/renderReportPdf';
export { fetchPdfImage } from './server/recap/pdf/images';
export { RecapPdfDocument } from './server/recap/pdf/RecapPdf';
