import { processCloudinarySignRequest } from '../server/cloudinarySign.js';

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

  const result = await processCloudinarySignRequest({
    method: req.method,
    headers: req.headers,
    body: parsedBody || {},
    env: process.env
  });

  res.status(result.status).json(result.payload);
}
