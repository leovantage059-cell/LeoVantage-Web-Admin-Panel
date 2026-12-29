import { processAdminPushRequest } from '../server/webPushServer.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  let parsedBody = req.body;
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      parsedBody = {};
    }
  }

  const result = await processAdminPushRequest({
    method: req.method,
    headers: req.headers,
    body: parsedBody || {},
    env: process.env
  });

  res.status(result.status).json(result.payload);
}
