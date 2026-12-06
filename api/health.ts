interface ApiReq {
  method?: string;
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
}

export default function handler(_req: ApiReq, res: ApiRes) {
  return res.status(200).json({
    status: 'ok',
    runtime: 'vercel',
    timestamp: new Date().toISOString(),
  });
}
