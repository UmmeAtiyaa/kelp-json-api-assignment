function parseCsv(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
    }
    else if (ch === '"')
        inQuotes = !inQuotes;
    else if (ch === ',' && !inQuotes) {
        result.push(cur.trim()); cur = '';
    }
    else
        current += ch;
  }
  result.push(cur.trim());
  return result;
}

function setNested(obj, path, value) {
  const parts = path.split('.');
  let temp = obj;
  parts.forEach((key, i) => {
    if (i === parts.length - 1) temp[key] = value;
    else temp[key] = temp[key] || {};
    temp = temp[key];
  });
}

function constructRecord(headers, row) {
  const obj = {};
  headers.forEach((h, i) => setNested(obj, h, row[i]));
  return obj;
}

module.exports = { parseCsv, constructRecord };
