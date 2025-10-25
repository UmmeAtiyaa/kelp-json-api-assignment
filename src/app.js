const express = require('express');
const fs = require('fs');
const readline = require('readline');
const multer = require('multer');
const dotenv = require('dotenv');
const { pool } = require('./database');
const { parseCsv, constructRecord } = require('./parser');
const { printAgeDistribution } = require('./report');

dotenv.config();
const app = express();
const upload = multer({ dest: 'tmp/' });

app.get('/', (req, res) => {
  res.send('✅ CSV to JSON API is running!');
});

async function insertUsers(rows) {
  const query = `
    INSERT INTO users (name, age, address, additional_info)
    VALUES ($1, $2, $3, $4)
  `;
  const client = await pool.connect();
  try {
    for (const r of rows) {
      await client.query(query, [r.name, r.age, r.address, r.additional_info]);
    }
  } finally {
    client.release();
  }
}

async function processCsv(filePath) {
  const stream = fs.createReadStream(filePath);
  const rl = readline.createInterface({ input: stream });
  let headers, users = [];

  for await (const line of rl) {
    if (!headers) { headers = parseCsv(line); continue; }
    const fields = parseCsv(line);
    const obj = constructRecord(headers, fields);
    const { name, age, address, ...rest } = obj;
    users.push({
      name: `${obj.name.firstName} ${obj.name.lastName}`,
      age: Number(obj.age),
      address: obj.address || null,
      additional_info: rest
    });
  }

  await insertUsers(users);
  printAgeDistribution(users);
}

app.post('/process', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file ? req.file.path : process.env.CSV_DEFAULT_PATH;
    await processCsv(filePath);
    res.send('CSV processed and data inserted successfully!');
  } catch (e) {
    console.error(e);
    res.status(500).send('Error processing CSV');
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
