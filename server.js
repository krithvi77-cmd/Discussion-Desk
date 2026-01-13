const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000; 


app.use(express.static(path.join(__dirname, 'public')));


app.use(express.json());


const DATA_FILE = path.join(__dirname, 'data.json');


function readData() {
    if (!fs.existsSync(DATA_FILE)) return {};
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        console.error("Error reading data.json:", e);
        return {};
    }
}


function writeData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Error writing data.json:", e);
    }
}


app.get('/api/data', (req, res) => {
    const questions = readData();
    res.json(questions);
});


app.post('/api/data', (req, res) => {
    const questions = req.body;
    writeData(questions);
    res.json({ message: 'Data saved successfully', data: questions });
});


app.listen(PORT,  () => {
    console.log(`Server running on all interfaces at port ${PORT}`);
});
