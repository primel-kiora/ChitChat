import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { clerkMiddleware, getAuth } from '@clerk/express';

const TLSSigAPIv2 = require('tls-sig-api-v2');

const app = express();
app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

const sdkAppId = Number(process.env.TENCENT_SDK_APP_ID);
const tencent = new TLSSigAPIv2.Api(sdkAppId, process.env.TENCENT_SECRET_KEY!);

app.get('/health', (_req, res) => {
  res.json({ ok: true, app: 'ChitChat API' });
});

app.get('/api/im/usersig', (req, res) => {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ error: 'Non authentifié' });
  }

  const expireSeconds = 60 * 60 * 24; // 24 heures
  const userSig = tencent.genSig(userId, expireSeconds);

  res.json({ sdkAppId, userId, userSig, expiresIn: expireSeconds });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`ChitChat API sur http://localhost:${port}`);
});