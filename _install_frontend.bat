@echo off
set NPM="d:\Coding Software\Node js\npm.cmd"

echo Installing frontend dependencies...
cd /d d:\Projects\Instagram\frontend
%NPM% install
echo FRONTEND_DONE
