import express from 'express'
import { Log } from '../LoggingMiddleWare/index.js';
import validUrl from 'valid-url'
import { nanoid } from 'nanoid';
import cors from "cors"

const app = express();


app.use(express.json());
app.use(cors());
const urlDatabase = {};
const PORT = 3001;
app.get('/health', (req, res) => {
    res.send('URL Shortener Backend is running!');
});
app.post('/shorturls',async (req,res)=>{
    const { url, validity, shortcode: customShortcode } = req.body;
    if (!validUrl.isWebUri(url)) {
        Log('backend', 'warn', 'handler', `Invalid URL format received: ${url}`);
        return res.status(400).json({ error: 'Invalid URL format.' });
    }
    try {
        let shortcode = customShortcode;
        if (shortcode) {
            if (urlDatabase[shortcode]) {
                Log('backend', 'info', 'handler', `Custom shortcode '${shortcode}' already exists.`);
                return res.status(409).json({ error: 'Shortcode is already in use.' });
            }
        } else {
            shortcode = nanoid(7);
            while (urlDatabase[shortcode]) {
                shortcode = nanoid(7);
            }
        }        
        const validityMinutes = validity || 30;
        const expiryDate = new Date(Date.now() + validityMinutes * 60 * 1000);
        urlDatabase[shortcode] = {
            originalUrl: url,
            expiryDate: expiryDate.toISOString(),
            creationDate: new Date().toISOString(),
            clicks: [],
        };
        
        const shortLink = `http://localhost:${PORT}/${shortcode}`;
        Log('backend', 'info', 'service', `Short URL created: ${shortLink} -> ${url}`);
        res.status(201).json({
            shortLink,
            expiry: expiryDate.toISOString(),
        });
    } catch (error) {
        Log('backend', 'error', 'service', `Error creating short URL: ${error.message}`);
        res.status(500).json({ error: 'Internal server error.' });
    }
})
app.get('/:shortcode',(req,res)=>{
    const { shortcode } = req.params;
    const urlData = urlDatabase[shortcode];

    if (!urlData) {
        Log('backend', 'warn', 'handler', `Non-existent shortcode accessed: ${shortcode}`);
        return res.status(404).json({ error: 'Shortcode not found.' });
    }
    if (new Date(urlData.expiryDate) < new Date()) {
        Log('backend', 'info', 'handler', `Expired shortcode accessed: ${shortcode}`);
        return res.status(410).json({ error: 'This link has expired.' }); // 410 Gone
    }
    urlData.clicks.push({
        timestamp: new Date().toISOString(),
        source: req.headers.referer || 'Direct',
        geoLocation: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    });

    Log('backend', 'info', 'service', `Redirecting shortcode ${shortcode} to ${urlData.originalUrl}`);
    res.redirect(302, urlData.originalUrl);
})
app.get('/shorturls/:shortcode', (req, res) => {
    const { shortcode } = req.params;
    const urlData = urlDatabase[shortcode];

    if (!urlData) {
        return res.status(404).json({ error: 'Shortcode not found.' });
    }
    
    const response = {
        totalClicks: urlData.clicks.length,
        creationDate: urlData.creationDate,
        expiryDate: urlData.expiryDate,
        originalUrl: urlData.originalUrl,
        clickData: urlData.clicks,
    };

    Log('backend', 'info', 'service', `Statistics requested for shortcode: ${shortcode}`);
    res.status(200).json(response);
});

app.get('/shorturls', (req, res) => {
  const allUrls = Object.entries(urlDatabase).map(([shortcode, data]) => ({
    shortcode,  
    shortLink: `http://localhost:${PORT}/${shortcode}`,
    originalUrl: data.originalUrl,
    totalClicks: data.clicks.length,
    expiryDate: data.expiryDate,
  }));
  console.log(allUrls);
  
  res.status(200).json(allUrls);
});
app.listen(PORT,()=>{
    console.log(`Server is listening on PORT: ${PORT}`);
})