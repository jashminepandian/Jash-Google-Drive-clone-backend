import express from 'express';
import searchRoutes from './routes/search'; // adjust path if needed

const app = express();

// other middlewares and routes...

app.use('/api/files', searchRoutes);

// start server
app.listen(process.env.PORT || 5000, () => {
  console.log('Server running...');
});
