@echo off
set NPM="d:\Coding Software\Node js\npm.cmd"
set NODE="d:\Coding Software\Node js\node.exe"

echo Starting InstaFetch...
echo.

echo [1/2] Starting backend on port 5000...
start "InstaFetch Backend" cmd /k "cd /d d:\Projects\Instagram\backend && %NODE% server.js"

timeout /t 2 /nobreak > nul

echo [2/2] Starting frontend on port 5173...
start "InstaFetch Frontend" cmd /k "cd /d d:\Projects\Instagram\frontend && %NPM% run dev"

echo.
echo ==========================================
echo   InstaFetch is starting!
echo   Backend : http://localhost:5000/health
echo   Frontend: http://localhost:5173
echo ==========================================
pause
