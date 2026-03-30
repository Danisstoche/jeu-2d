const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());


mongoose.connect('mongodb://127.0.0.1:27017/MonJeuVaisseau')
    .then(() => console.log("Connecté à MongoDB"))
    .catch(err => console.log("Erreur de connexion", err));


    const UserSchema = new mongoose.Schema({
    pseudo: { type: String, required: true, unique: true }, 
    dateCreation: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);


const ScoreSchema = new mongoose.Schema({
    joueurId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    pseudo: { type: String },
    points: { type: Number, required: true },
    dateAtteint: { type: Date, default: Date.now }
});

const Score = mongoose.model('Score', ScoreSchema);




app.get('/api/player/:pseudo', async (req, res) => {
    try {
       
        const joueur = await User.findOne({ pseudo: req.params.pseudo });

        if (joueur) {
           
            const scoreDoc = await Score.findOne({ joueurId: joueur._id });
            
            
            res.json({
                pseudo: joueur.pseudo,
                points: scoreDoc ? scoreDoc.points : 0, 
            });

        } else {
            res.status(404).send("Inconnu");
        }

    } catch (err) {
        res.status(500).send("Erreur");
    }
});

app.post('/api/init-player', async (req, res) => {
    try {
       
        const nouveauJoueur = new User({ pseudo: req.body.pseudo });
        const joueurEnregistre = await nouveauJoueur.save(); 

      
        const nouveauScore = new Score({ 
            joueurId: joueurEnregistre._id, 
            pseudo: joueurEnregistre.pseudo, 
            points: 0 
        });
        await nouveauScore.save();

       
        res.status(201).json({
            message: "Pilote et Score initialisés !",
            id: joueurEnregistre._id,
            pseudo: joueurEnregistre.pseudo,
            points: 0
        });

    } catch (err) {
        res.status(400).send("Ce pseudo est déjà pris ou erreur base.");
    }
});

app.post('/api/update-score', async (req, res) => {
    const { pseudo, points } = req.body;

    try {
       
        await Score.findOneAndUpdate(
            { pseudo: pseudo }, 
            { points: points }
        );
        
        res.status(200).send("Record mis à jour");
    } catch (err) {
        res.status(500).send("Erreur lors de la mise à jour");
    }
});



app.get('/api/users', async (req, res) => {
    const scores = await Score.find(); 
    res.json(scores);
});

app.listen(3000, () => console.log("Serveur lancé sur le port 3000"));





