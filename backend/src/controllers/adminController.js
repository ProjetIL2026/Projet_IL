const bdd = require('../bdd');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

exports.getAllUsers = async (req, res, next) => {
    try{
        if(!req.user.est_admin){
            return res.status(403).json({message : "Permission non accordée: Vous devez être admin."})
        }
        const[users] = await bdd.query('SELECT utilisateur_id, pseudo, email, est_admin, est_invite FROM utilisateur');
        return res.json(users);
    }
    catch(error){
        next(error);
    }
};

exports.updateUser = async (req, res, next) => {
  try{
    if(!req.user.est_admin){
        return res.status(403).json({message: "Permission non accordée: Vous devez être admin."});
    }
    const {pseudo, email, motDePasse, est_admin} = req.body;
    const userId = req.params.id;
    if(!pseudo && !email && !motDePasse && est_admin === undefined){
        return res.status(400).json({message: "Aucune modification fournie."});
    }
    if(pseudo){
        await bdd.query('UPDATE utilisateur SET pseudo = ? WHERE utilisateur_id = ?', [pseudo, userId]);
    }
    if(email){
        await bdd.query('UPDATE utilisateur SET email = ? WHERE utilisateur_id = ?', [email, userId]);
    }
    if(motDePasse){
        const motdepasse_hash = await bcrypt.hash(motDePasse, SALT_ROUNDS);
        await bdd.query('UPDATE utilisateur SET motdepasse_hash = ? WHERE utilisateur_id = ?', [motdepasse_hash, userId]);
    }
    if(est_admin !== undefined){
        await bdd.query('UPDATE utilisateur SET est_admin = ? WHERE utilisateur_id = ?', [est_admin, userId]);
    }
    return res.json({message: "Utilisateur mis à jour avec succès."});
  }
  catch(error){
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
    try{
        if(!req.user.est_admin){
            return res.status(403).json({message : "Permission non accordée: Vous devez être admin."});
        }
        const userId = req.params.id;
        await bdd.query('DELETE FROM message where utilisateur_id = ?', [userId]);
        await bdd.query('DELETE FROM message WHERE salon_id IN (SELECT salon_id FROM salon WHERE host_id = ?)', [userId]);
        await bdd.query('DELETE FROM salon WHERE host_id = ?', [userId]);
        await bdd.query('DELETE FROM utilisateur WHERE utilisateur_id = ?', [userId]);
        return res.json({message : "Utilisateur supprimé avec succès."});
    }
    catch(error){
        next(error);
    }
};

exports.getAllSalons = async (req, res, next) => {
    try{
        if(!req.user.est_admin){
            return res.status(403).json({message : "Permission non accordée: Vous devez être admin."});
        }
        const [salons] = await bdd.query('SELECT salon_id, code_unique, nom, capacite_max, est_sauvegarde, host_id FROM salon');
        return res.json(salons);
    }
    catch(error){
        next(error);
    }
};

exports.updateSalon = async (req, res, next) => {
    try{
        if(!req.user.est_admin){
            return res.status(403).json({message : "Permission non accordée: Vous devez être admin."});
        }
        const {nom, host_id} = req.body;
        const salonId = req.params.id;
        if(!nom && !host_id){
            return res.status(400).json({message : "Aucune modification fournie."});
        }
        if(nom){
            await bdd.query('UPDATE salon SET nom = ? WHERE salon_id = ?', [nom, salonId]);
        }
        if(host_id){
            await bdd.query('UPDATE salon SET host_id = ? WHERE salon_id = ?', [host_id, salonId]);
        }
        return res.json({message : "Salon mis à jour avec succès."});
    }
    catch(error){
        next(error);
    }
};

exports.deleteSalon = async (req, res, next) => {
    try{
        if(!req.user.est_admin){
            return res.status(403).json({message : "Permission non accordée: Vous devez être admin."});
        }
        const salonId = req.params.id;
        await bdd.query('DELETE FROM message WHERE salon_id = ?', [salonId]);
        await bdd.query('DELETE FROM salon WHERE salon_id = ?', [salonId]);
        return res.json({message : "Salon supprimé avec succès."});
    }
    catch(error){
        next(error);
    }
};