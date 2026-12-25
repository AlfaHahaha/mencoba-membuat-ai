const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('AI Proxy is running 🚀');
});

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log('Server jalan!');
});
