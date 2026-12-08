const bdd = require('../bdd');
const crypto = require('crypto');
const messageController = require('./messageController');
const tempsReel = require('../socket');

exports.creer = async (req, res, next) => {
  try{
    const {nom, estSauvegarde} = req.body;
    if(!nom){
      return res.status(400).json({message: "Nom du salon requis."});
    }
    const code = crypto.randomBytes(4).toString('hex');
    const [result] = await bdd.query('INSERT INTO salon (code_unique, nom, est_sauvegarde, host_id) VALUES (?, ?, ?, ?)', [code, nom, Boolean(estSauvegarde), req.user.utilisateur_id]);
    res.status(201).json({message: "Salon créé avec succès !", salon_id: result.insertId, code});
  }
  catch(error){
    next(error);
  }
};

exports.getSalon = async (req, res, next) => {
  try{
    const [salons] = await bdd.query('SELECT salon_id, code_unique, nom, capacite_max, est_sauvegarde, host_id FROM salon WHERE code_unique = ?', [req.params.code]);
    if (salons.length === 0){
      return res.status(404).json({message: "Salon introuvable."});
    }
    return res.json(salons[0]);
  }
  catch(error){
    next(error);
  }
};

exports.mesSalons = async (req, res, next) => {
  try{
    const [salons] = await bdd.query('SELECT salon_id, code_unique, nom, est_sauvegarde FROM salon WHERE host_id = ?', [req.user.utilisateur_id]);
    return res.json(salons);
  }
  catch(error){
    next(error);
  }
};

// --- Gestion des salons par l'hôte (renommer / sauvegarder / supprimer) ---

// vérifie que le salon existe et que l'utilisateur connecté en est l'hôte (ou admin)
// renvoie le salon, ou null après avoir déjà répondu avec une erreur
const salonDeLHote = async (req, res) => {
  const [salons] = await bdd.query('SELECT salon_id, code_unique, nom, est_sauvegarde, host_id FROM salon WHERE code_unique = ?', [req.params.code]);
  if (salons.length === 0){
    res.status(404).json({message: "Salon introuvable."});
    return null;
  }
  const salon = salons[0];
  if (salon.host_id !== req.user.utilisateur_id && !req.user.est_admin){
    res.status(403).json({message: "Seul l'hôte du salon peut faire cette action."});
    return null;
  }
  return salon;
};

// PUT /api/salons/:code : renommer un salon
exports.renommer = async (req, res, next) => {
  try{
    const nom = typeof req.body.nom === 'string' ? req.body.nom.trim() : '';
    if(!nom || nom.length > 50){
      return res.status(400).json({message: "Nom du salon invalide (1 à 50 caractères)."});
    }
    const salon = await salonDeLHote(req, res);
    if (!salon) return;
    await bdd.query('UPDATE salon SET nom = ? WHERE salon_id = ?', [nom, salon.salon_id]);
    tempsReel.renommerSalon(salon.code_unique, nom);
    return res.json({message: "Salon renommé.", nom});
  }
  catch(error){
    next(error);
  }
};

// PUT /api/salons/:code/sauvegarder : garder le salon même quand il est vide
exports.sauvegarder = async (req, res, next) => {
  try{
    const salon = await salonDeLHote(req, res);
    if (!salon) return;
    await bdd.query('UPDATE salon SET est_sauvegarde = true WHERE salon_id = ?', [salon.salon_id]);
    tempsReel.sauvegarderSalon(salon.code_unique);
    return res.json({message: "Salon sauvegardé."});
  }
  catch(error){
    next(error);
  }
};

// DELETE /api/salons/:code : supprimer un salon (et ses messages)
exports.supprimer = async (req, res, next) => {
  try{
    const salon = await salonDeLHote(req, res);
    if (!salon) return;
    await messageController.supprimerMessages(salon.salon_id);
    await bdd.query('DELETE FROM salon WHERE salon_id = ?', [salon.salon_id]);
    // puis on prévient les participants connectés et on les fait sortir
    tempsReel.fermerSalon(salon.code_unique);
    return res.json({message: "Salon supprimé."});
  }
  catch(error){
    next(error);
  }
};
