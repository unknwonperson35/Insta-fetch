@echo off
set NPM="d:\Coding Software\Node js\npm.cmd"
set NODE="d:\Coding Software\Node js\node.exe"

echo Installing backend dependencies...
cd /d d:\Projects\Instagram\backend
%NPM% install

echo.
echo Installing frontend dependencies...
cd /d d:\Projects\Instagram\frontend  
%NPM% install

echo.
echo SUCCESS! All dependencies installed.
echo Run start.bat to launch the app.
pause
