// Petit client pour appeler l'API REST du backend.
// En développement, Vite renvoie /api vers localhost:8888 (voir vite.config.js) ;
// en production, le front est servi par le même serveur que l'API.

export const CLE_TOKEN = 'token'

export async function api(methode, url, corps) {
  const headers = { 'Content-Type': 'application/json' }
  const token = localStorage.getItem(CLE_TOKEN)
  if (token) headers.Authorization = 'Bearer ' + token

  const reponse = await fetch('/api' + url, {
    method: methode,
    headers,
    body: corps ? JSON.stringify(corps) : undefined
  })

  // certaines erreurs (serveur éteint, proxy) ne renvoient pas de JSON
  const donnees = await reponse.json().catch(() => ({}))
  if (!reponse.ok) {
    const erreur = new Error(donnees.message || 'Erreur ' + reponse.status)
    erreur.status = reponse.status
    throw erreur
  }
  return donnees
}
