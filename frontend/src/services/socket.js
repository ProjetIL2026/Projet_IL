import { io } from 'socket.io-client'
import { CLE_TOKEN } from './api'

// Une seule connexion Socket.IO pour tout le front.
// Sans URL, io() se connecte au même serveur que la page
// (le proxy Vite en développement, le serveur Node en production).
let socket = null

export function getSocket() {
  const token = localStorage.getItem(CLE_TOKEN)
  // si l'utilisateur a changé (connexion, déconnexion), on rouvre avec le nouveau token
  if (socket && socket.auth.token !== token) fermerSocket()
  if (!socket) {
    socket = io({ transports: ['websocket'], auth: { token } })
  }
  return socket
}

export function fermerSocket() {
  if (!socket) return
  socket.removeAllListeners()
  socket.disconnect()
  socket = null
}
