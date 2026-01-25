import express, { Request, Response } from 'express';
import cors from 'cors';
import 'dotenv/config';
console.log("HuggingFace Token Present:", !!process.env.HUGGINGFACE_API_TOKEN); // Debug log

import connectDB from './configs/db.js';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import Authrouter from './routes/Authroutes.js';
import ThumbnailRouter from './routes/ThumbnailRoutes.js';
import UserRouter from './routes/UserRoutes.js';

declare module 'express-session' {
  interface SessionData {
    isLoggedIn: boolean;
    userId: string;
  }
}

await connectDB();

const app = express();

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }, // 7 days
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI as string,
      collectionName: 'sessions',
    }),
  })
);

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('Server is Live!');
});

app.use('/api/auth', Authrouter);
app.use('/api/thumbnail', ThumbnailRouter);
app.use('/api/user', UserRouter);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
