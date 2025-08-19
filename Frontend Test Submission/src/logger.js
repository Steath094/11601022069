
import axios from 'axios';

const API_URL = 'http://20.244.56.144/evaluation-service/logs';

const AUTHORIZATION_TOKEN = import.meta.env.VITE_AUTHORIZATION_TOKEN;
const VALIDATION = {
    levels: new Set(["debug", "info", "warn", "error", "fatal"]),
    backendPackages: new Set(["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service", "auth", "config", "middleware", "utils"]),
    frontendPackages: new Set(["api", "auth", "config", "middleware", "utils"]),
};

export const Log = async (stack, level, pkg, message) => {
    if (!AUTHORIZATION_TOKEN) {
        return console.error("FATAL: VITE_AUTHORIZATION_TOKEN is not defined in your frontend's .env file.");
    }
    if (stack !== 'backend' && stack !== 'frontend') {
        return console.error(`Validation Error: Invalid stack '${stack}'.`);
    }
    if (!VALIDATION.levels.has(level)) {
        return console.error(`Validation Error: Invalid level '${level}'.`);
    }
    if (stack === 'backend' && !VALIDATION.backendPackages.has(pkg)) {
        return console.error(`Validation Error: Package '${pkg}' is not valid for the backend.`);
    }
    if (stack === 'frontend' && !VALIDATION.frontendPackages.has(pkg)) {
        return console.error(`Validation Error: Package '${pkg}' is not valid for the frontend.`);
    }

    // --- API Call ---
    try {
        const response = await axios.post(
            API_URL,
            { stack, level, package: pkg, message },
            {
                headers: {
                    'Authorization': `Bearer ${AUTHORIZATION_TOKEN}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        console.log('✅ Log created successfully:', response.data);
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.response?.data || error.message;
        console.error('❌ Failed to send log to server:', errorMessage);
    }
};