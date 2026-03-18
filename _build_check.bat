@echo off
set NPM="d:\Coding Software\Node js\npm.cmd"
cd /d d:\Projects\Instagram\frontend
%NPM% run build 2>&1
echo BUILD_DONE
