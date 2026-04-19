#!/bin/bash
# ServerManager - Arranque rápido desarrollo

echo "=== ServerManager ==="
echo ""

# Backend
echo "[1/2] Iniciando backend en :3500 ..."
cd "$(dirname "$0")/backend"
npm run dev &
BACKEND_PID=$!

sleep 3

# Frontend
echo "[2/2] Iniciando frontend en :4200 ..."
cd "$(dirname "$0")/frontend"
npx ng serve --port 4200 --open &
FRONTEND_PID=$!

echo ""
echo "Backend  → http://localhost:3500"
echo "Frontend → http://localhost:4200"
echo "Health   → http://localhost:3500/health"
echo ""
echo "Usuario: admin@fibextelecom.lat"
echo "Clave:   Admin2026!"
echo ""
echo "Ctrl+C para detener..."

wait $BACKEND_PID $FRONTEND_PID
