// src/pages/StatisticsPage.jsx
import React from 'react';
import { Paper, Typography, Box, Alert } from '@mui/material';

// Accept latestUrl as a prop
const StatisticsPage = ({ latestUrl }) => {
  // If no URL has been created yet, show a message
  if (!latestUrl) {
    return (
      <Alert severity="info">
        No URL has been shortened yet. Go to the Shortener page to create one!
      </Alert>
    );
  }

  // Display the data from the prop
  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        Statistics for Recently Created Link
      </Typography>
      <Box sx={{ mt: 2 }}>
        <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Original: {latestUrl.originalUrl}
            </Typography>
            <Typography variant="h6">
              Short Link: <a href={latestUrl.shortLink} target="_blank" rel="noopener noreferrer">{latestUrl.shortLink}</a>
            </Typography>
            <Typography variant="body2">
              Expires at: {new Date(latestUrl.expiry).toLocaleString()}
            </Typography>
            {/* You would need to fetch detailed stats if you want click counts */}
            <Typography variant="body2" sx={{mt: 1}}>
              Total Clicks: 0 (Refresh this page after clicking the link to see updates)
            </Typography>
        </Paper>
      </Box>
    </Paper>
  );
};

export default StatisticsPage;