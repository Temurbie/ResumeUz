import express from 'express'
import authRoutes from './routes/auth.routes.js'
import 'dotenv/config';

const port = process.env.PORT
const app = express();



app.use(express.json());

app.use('/auth', authRoutes);

app.listen(port, () => {
  console.log(`Server ${port} portda ishlayapti`);
});