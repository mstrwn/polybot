import express from 'express'
import axios from 'axios'
import cors from 'cors'
import https from 'https'

const app = express()
const PORT = 3001

app.use(cors())

const httpsAgent = new https.Agent({
  keepAlive: true,
  rejectUnauthorized: false
})

const api = axios.create({
  baseURL: 'https://gamma-api.polymarket.com',
  httpsAgent,
  headers: {
    'User-Agent': 'Mozilla/5.0',
    'Accept': 'application/json'
  },
  timeout: 15000
})

app.get('/gamma/*', async (req, res) => {
  try {
    const path = req.originalUrl.replace('/gamma', '')
    const response = await api.get(path)
    res.json(response.data)
  } catch (err) {
    console.error('Proxy error:', err.message)
    res.status(500).json({
      error: 'Proxy error',
      message: err.message
    })
  }
})

app.listen(PORT, () => {
  console.log(`Proxy running on http://localhost:${PORT}`)
})