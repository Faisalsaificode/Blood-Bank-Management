const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

connectDB;

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));



app.get('/api/health',(req, res) =>{
    res.status(200).json({
        success: true,
        message: 'Blood Bank API is running',
        timestamp: new Date().toISOString()
    });
});


app.use((req, res) =>{
    res.status(404).json({
        success: false,
        message: 'Route not found'
    })
})

const PORT = process.env.PORT || 5000;


const server = app.listen(PORT, () => {
    console.log(`Blood Bank Management System API is Running in ${process.env.NODE_ENV}`)
    
})
