@echo off
set NPM="d:\Coding Software\Node js\npm.cmd"

echo [1/2] Installing backend dependencies...
cd /d d:\Projects\Instagram\backend
%NPM% install
echo Backend done.

echo.
echo [2/2] Installing frontend dependencies...
cd /d d:\Projects\Instagram\frontend  
%NPM% install
echo Frontend done.

echo.
echo SUCCESS! All dependencies installed.
