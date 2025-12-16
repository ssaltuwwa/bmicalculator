const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware: Parse request body
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Home route: Serve HTML form
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// BMI calculation route (POST)
app.post('/calculate-bmi', (req, res) => {
  const { weight, height } = req.body;

  // Validate input
  if (!weight || !height || weight <= 0 || height <= 0) {
    return res.status(400).json({
      error: 'Please enter valid positive numbers for weight and height'
    });
  }

  // Calculate BMI
  const bmi = (weight / (height * height)).toFixed(2);

  // Determine category
  let category = '';
  let color = '';

  if (bmi < 18.5) {
    category = 'Underweight';
    color = 'blue';
  } else if (bmi < 24.9) {
    category = 'Normal weight';
    color = 'green';
  } else if (bmi < 29.9) {
    category = 'Overweight';
    color = 'orange';
  } else {
    category = 'Obese';
    color = 'red';
  }

  // Return result
  res.json({
    bmi,
    category,
    color,
    message: `Your BMI is ${bmi}, which is classified as "${category}".`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});