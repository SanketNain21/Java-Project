@REM Maven Wrapper for Windows
@REM Downloads and runs Maven if not available locally

@echo off
setlocal

set MAVEN_VERSION=4.0.0-rc-4
set MAVEN_URL=https://archive.apache.org/dist/maven/maven-4/%MAVEN_VERSION%/binaries/apache-maven-%MAVEN_VERSION%-bin.zip
set WRAPPER_DIR=%~dp0.mvn\wrapper
set MAVEN_HOME=%WRAPPER_DIR%\apache-maven-%MAVEN_VERSION%

if exist "%MAVEN_HOME%\bin\mvn.cmd" goto run

echo Downloading Maven %MAVEN_VERSION%...
mkdir "%WRAPPER_DIR%" 2>nul
powershell -Command "Invoke-WebRequest -Uri '%MAVEN_URL%' -OutFile '%WRAPPER_DIR%\maven.zip'"
echo Extracting...
powershell -Command "Expand-Archive -Path '%WRAPPER_DIR%\maven.zip' -DestinationPath '%WRAPPER_DIR%' -Force"
del "%WRAPPER_DIR%\maven.zip"

:run
"%MAVEN_HOME%\bin\mvn.cmd" %*
