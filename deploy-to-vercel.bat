@echo off
title Vercel Deployment - SEO Newsroom
cd /d "C:\Users\ADMIN\.gemini\antigravity\scratch\seo-newsroom"
set NODE_TLS_REJECT_UNAUTHORIZED=0

echo ===================================================
echo     SEO NEWSROOM - VERCEL ONE-CLICK DEPLOY
echo ===================================================
echo.
echo Step 1: Logging in to Vercel...
echo (A browser window will open, or select GitHub / Email)
echo.

call npx.cmd vercel login

echo.
echo Step 2: Deploying to Production on Vercel...
echo.

call npx.cmd vercel deploy --prod --yes

echo.
echo ===================================================
echo     DEPLOYMENT COMPLETED!
echo ===================================================
pause
