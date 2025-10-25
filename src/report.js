function printAgeDistribution(rows) {
  const total = rows.length;
  const groups = { '<20': 0, '20-40': 0, '40-60': 0, '>60': 0 };

  rows.forEach(r => {
    if (r.age < 20) groups['<20']++;
    else if (r.age < 40) groups['20-40']++;
    else if (r.age <= 60) groups['40-60']++;
    else groups['>60']++;
  });

  console.log('Age-Group | % Distribution');
  console.log('---------------------------');
  for (const [key, count] of Object.entries(groups)) {
    console.log(`${key.padEnd(9)} | ${(count / total * 100).toFixed(2)}%`);
  }
}

module.exports = { printAgeDistribution };
