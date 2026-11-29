set windows-shell := ["powershell.exe", "-NoLogo", "-NoProfile", "-Command"]

# List available recipes
default:
    @just --list

# Install dependencies
install:
    npm install

# Install dependencies, then start dev server
start: install dev

# Start dev server
dev:
    npm run dev

# Production build
build:
    npm run build

# Preview production build
preview: build
    npm run preview

# Lint with oxlint
lint:
    npm run lint

# Lint and build
check: lint build

# Remove build output
clean:
    node -e "require('fs').rmSync('dist', { recursive: true, force: true })"
