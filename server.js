require('dotenv').config();
const express = require('express');
const stripe  = require('stripe')(process.env.STRIPE_SECRET_KEY);
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 8080;

app.use(express.static(path.join(__dirname)));
app.use(express.json());

// Serve publishable key to the frontend safely
app.get('/config', (req, res) => {
  res.json({ publishableKey: process.env.STRIPE_PUBLISHABLE_KEY });
});

// Create a PaymentIntent for the given amount
app.post('/create-payment-intent', async (req, res) => {
  const { amount } = req.body;

  if (!amount || isNaN(amount) || amount < 1) {
    return res.status(400).json({ error: 'Invalid donation amount.' });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount:   Math.round(parseFloat(amount) * 100), // convert dollars → cents
      currency: 'usd',
      metadata: {
        organization: 'Khidmat Inc',
        email:        'khidmatezahra247@gmail.com'
      },
      description: 'Charitable Donation — Khidmat Inc 501(c)(3)'
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Khidmat Inc server running at http://localhost:${PORT}`);
});
