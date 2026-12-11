import express, { type Request, type Response } from 'express';
import http from 'http';
import path from 'path';
import 'dotenv/config';
import {
  getClientIpFromHeaders,
  processContactSubmission,
  readStoredInquiries,
} from './server/contactService.ts';
import {
  buildInquiryWorkbookBuffer,
  findDriveSpreadsheet,
  syncInquiriesViaGoogleDrive,
  verifyOwnerAccessToken,
} from './server/googleDriveSync.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', runtime: 'express', timestamp: new Date().toISOString() });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      const clientIp = getClientIpFromHeaders(req.headers, req.socket.remoteAddress);
      const result = await processContactSubmission(req.body, clientIp);
      return res.status(result.status).json(result.body);
    } catch (error) {
      console.error('Contact submission error:', error);
      return res.status(500).json({
        ok: false,
        error: 'An unexpected server error occurred while processing your message.',
      });
    }
  });

  app.get('/api/drive/status', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyOwnerAccessToken(req.headers.authorization);
      if (!authResult.ok) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }
      const inquiries = readStoredInquiries();
      const driveFile = await findDriveSpreadsheet(authResult.owner.token);
      return res.json({
        ok: true,
        ownerEmail: authResult.owner.email,
        autoWebhookConfigured: Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()),
        totalInquiries: inquiries.length,
        driveFile,
        recentInquiries: [...inquiries].reverse().slice(0, 15),
      });
    } catch (error) {
      console.error('Drive status error:', error);
      return res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to check Google Drive status.',
      });
    }
  });

  app.get('/api/drive/export', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyOwnerAccessToken(req.headers.authorization);
      if (!authResult.ok) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }
      const inquiries = readStoredInquiries();
      const buffer = await buildInquiryWorkbookBuffer(inquiries);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="MJA-Client-Inquiries-Leads.xlsx"'
      );
      return res.send(buffer);
    } catch (error) {
      console.error('Drive export error:', error);
      return res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to export Excel workbook.',
      });
    }
  });

  app.post('/api/drive/sync', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyOwnerAccessToken(req.headers.authorization);
      if (!authResult.ok) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }
      const inquiries = readStoredInquiries();
      const result = await syncInquiriesViaGoogleDrive(authResult.owner.token, inquiries);
      return res.json({
        ok: true,
        driveFile: result.file,
        totalRows: result.totalRows,
        newlyAdded: result.newlyAdded,
      });
    } catch (error) {
      console.error('Drive sync error:', error);
      return res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Unable to sync Google Drive sheet.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
