import {
  getClientIpFromHeaders,
  processContactSubmission,
} from '../server/contactService';

interface ApiReq {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    let parsedBody: unknown = req.body;
    if (typeof req.body === 'string') {
      try {
        parsedBody = JSON.parse(req.body);
      } catch {
        parsedBody = {};
      }
    }

    const clientIp = getClientIpFromHeaders(req.headers, req.socket?.remoteAddress);
    const result = await processContactSubmission(parsedBody, clientIp);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error('Vercel /api/contact error:', error);
    return res.status(500).json({
      ok: false,
      error: 'Unable to process your inquiry right now. Please try WhatsApp or email directly.',
    });
  }
}
