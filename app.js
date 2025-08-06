const express = require('express');
const db = require('./db');
const app = express();
const PORT = 3000;
const userRoutes = require('./routes/userRoutes')

// Middleware
app.use(express.json());

app.use('/', userRoutes);
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});