// src/App.jsx
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';
import ShortenerPage from './pages/ShortenerPage';
import StatisticsPage from './pages/StatisticsPage';

function App() {
  // State to hold the most recently created URL data
  const [latestUrl, setLatestUrl] = useState(null);

  return (
    <Router>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            URL Shortener
          </Typography>
          <Button color="inherit" component={Link} to="/">Shortener</Button>
          <Button color="inherit" component={Link} to="/stats">Statistics</Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Routes>
          {/* Pass the setLatestUrl function to the ShortenerPage */}
          <Route 
            path="/" 
            element={<ShortenerPage setLatestUrl={setLatestUrl} />} 
          />
          {/* Pass the latestUrl data to the StatisticsPage */}
          <Route 
            path="/stats" 
            element={<StatisticsPage latestUrl={latestUrl} />} 
          />
        </Routes>
      </Container>
    </Router>
  );
}
export default App;