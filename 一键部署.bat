@echo off
chcp 65001 > nul
title 18岁生日网站一键云端部署工具
color 0A

echo.
echo    ╭─────────────────────────────────────╮
echo    │                                     │
echo    │    18岁生日网站云端部署工具         │
echo    │                                     │
echo    ╰─────────────────────────────────────╯
echo.

:: 检查Git是否安装
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未检测到Git，请先安装Git：
    echo    https://git-scm.com/downloads
    pause
    exit /b
)

:: 检查GitHub CLI是否安装
where gh >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  未检测到GitHub CLI，将使用网页方式创建仓库
    echo    建议安装GitHub CLI以获得更好体验：
    echo    https://cli.github.com/
    echo.
)

:: 获取用户输入
set /p repo_name=请输入仓库名称(默认: 18th-birthday-website): 
if "%repo_name%"=="" set repo_name=18th-birthday-website

set /p repo_desc=请输入仓库描述(默认: 18岁生日纪念网站 - 玫瑰金主题设计): 
if "%repo_desc%"=="" set repo_desc=18岁生日纪念网站 - 玫瑰金主题设计

echo.
echo 🔄 开始部署流程...

:: 提交所有更改
echo 📦 提交本地更改...
git add .
git commit -m "Ready for cloud deployment"

:: 检查是否有GitHub CLI
where gh >nul 2>nul
if %errorlevel% equ 0 (
    :: 使用GitHub CLI自动创建仓库
    echo 🚀 使用GitHub CLI创建仓库...
    gh repo create %repo_name% --public --description "%repo_desc%" --source=.
    if %errorlevel% neq 0 (
        echo ❌ GitHub CLI创建仓库失败，请检查登录状态
        goto manual_method
    )
    
    :: 推送到GitHub
    echo 📤 推送到GitHub...
    git push -u origin main
    
    :: 启用GitHub Pages
    echo ⚙️  启用GitHub Pages...
    gh repo edit %repo_name% --enable-pages
    
    echo.
    echo ✅ 部署完成！
    echo 🌐 网站地址: https://github.com/%USERNAME%/%repo_name%
    echo 🔗 Pages地址: https://%USERNAME%.github.io/%repo_name%
    
) else (
    :: 手动方法
    :manual_method
    echo.
    echo 📋 请按以下步骤手动完成部署：
    echo.
    echo 1️⃣  访问: https://github.com/new
    echo 2️⃣  创建新仓库: %repo_name%
    echo 3️⃣  仓库描述: %repo_desc%
    echo 4️⃣  选择 Public
    echo 5️⃣  不要勾选 "Initialize with README"
    echo.
    echo 📥 创建完成后，在终端执行：
    echo    git remote add origin https://github.com/[你的用户名]/%repo_name%.git
    echo    git branch -M main
    echo    git push -u origin main
    echo.
    echo ⚙️  然后在仓库设置中启用GitHub Pages
)

echo.
echo 🎉 完成后，你的网站将永久运行在：
echo    https://[你的GitHub用户名].github.io/%repo_name%
echo.
pause