// src/pages/ShortenerPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, TextField, Button, Typography, Paper, CircularProgress, Alert, Grid } from '@mui/material';
import axios from 'axios';

const UrlInputRow = ({ id, value, onChange }) => (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mb: 2 }}>
        <TextField
            fullWidth
            label="Original Long URL"
            name="url"
            value={value.url}
            onChange={(e) => onChange(id, e)}
            variant="outlined"
            required
        />
        <TextField
            label="Validity (mins)"
            name="validity"
            type="number"
            value={value.validity}
            onChange={(e) => onChange(id, e)}
            sx={{ width: { xs: '100%', sm: 150 } }}
        />
        <TextField
            label="Custom Shortcode"
            name="shortcode"
            value={value.shortcode}
            onChange={(e) => onChange(id, e)}
            sx={{ width: { xs: '100%', sm: 250 } }}
        />
    </Box>
);

const ShortenerPage = ({ setLatestUrl }) => {
    // ... (Your existing state and handler functions remain the same)
    const [inputs, setInputs] = useState([{ id: 1, url: '', validity: '', shortcode: '' }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleInputChange = (id, event) => {
        const { name, value } = event.target;
        setInputs(inputs.map(input => (input.id === id ? { ...input, [name]: value } : input)));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError('');
        const input = inputs[0];
        try {
            new URL(input.url);
        } catch (_) {
            setError(`Invalid URL format: ${input.url}`);
            setLoading(false);
            return;
        }
        try {
            const payload = {
                url: input.url,
                ...(input.validity && { validity: parseInt(input.validity, 10) }),
                ...(input.shortcode && { shortcode: input.shortcode }),
            };
            const response = await axios.post('/shorturls', payload);
            setLatestUrl({ originalUrl: input.url, ...response.data });
            navigate('/stats');
        } catch (err) {
            setError(err.response?.data?.error || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Grid container spacing={4} justifyContent="center" alignItems="flex-start">
            <Grid item xs={12} md={8}>
                <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 } }}>
                    <Typography variant="h4" component="h1" gutterBottom sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                        Shorten a URL
                    </Typography>
                    <form onSubmit={handleSubmit}>
                        <UrlInputRow key={inputs[0].id} id={inputs[0].id} value={inputs[0]} onChange={handleInputChange} />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth={{ xs: true, sm: false }}>
                                {loading ? <CircularProgress size={24} /> : 'Shorten & View Stats'}
                            </Button>
                        </Box>
                    </form>
                    {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}
                </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
                <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, backgroundColor: 'grey.100' }}>
                    <Typography variant="h6" gutterBottom>How It Works</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Simply paste your long URL into the field, and we'll create a short, memorable link for you. You can also add an optional validity period and a custom shortcode.
                    </Typography>
                </Paper>
            </Grid>
        </Grid>
    );
};

export default ShortenerPage;