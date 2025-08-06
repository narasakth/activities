const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');

// To parse JSON bodies
app.use(express.json());
app.use('/', userRoutes);

// Start server on port 3000
app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});