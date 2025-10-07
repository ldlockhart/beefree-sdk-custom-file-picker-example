import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = 3001;

// Enable CORS for frontend running on a different port
app.use(cors());
app.use(express.json());

// Load credentials from environment variables (stored in .env)
const BEE_CLIENT_ID = process.env.BEE_CLIENT_ID;
const BEE_CLIENT_SECRET = process.env.BEE_CLIENT_SECRET;

// --- CRITICAL V2 AUTH ENDPOINT ---
// This proxy securely fetches the temporary access token from Beefree's service.
// It keeps the Client Secret safe on the server.
app.post('/proxy/bee-auth', async (req, res) => {
  try {
    const { uid } = req.body;

    // 1. Server-to-Server Call to Beefree's API
    const response = await axios.post(
      'https://auth.getbee.io/loginV2',
      {
        client_id: BEE_CLIENT_ID,
        client_secret: BEE_CLIENT_SECRET,
        uid: uid || 'demo-user' // UID identifies the user/client account
      },
      { headers: { 'Content-Type': 'application/json' } }
    );

    // 2. Return the secure token (access_token) to the client
    res.json(response.data);
  } catch (error) {
    console.error('Auth error:', error.message);
    res.status(500).json({ error: 'Failed to authenticate' });
  }
});

// The proxy server is only designed to handle the POST /proxy/bee-auth request.
// Any GET request to the root will return the standard 404/CANNOT GET error.
// The React client will only ever call the secure POST endpoint.
app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});

// A placeholder for the .env file that must be created manually by the user
/*
// .env.example contents:
BEE_CLIENT_ID='YOUR-CLIENT-ID'
BEE_CLIENT_SECRET='YOUR-CLIENT-SECRET'
*/
