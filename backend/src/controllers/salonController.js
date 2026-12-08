const bdd = require('../bdd');
const crypto = require('crypto');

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
