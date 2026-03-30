
let recordActuel = 0;
let pseudo = localStorage.getItem('pseudo_jeu');
let jeuEnCours = false;

const ecranCharge = document.getElementById('ecran-chargement');
const ecranConnexion = document.getElementById('ecran-connexion');
const menuPrincipal = document.querySelector('.Menu-principal');


async function demarrage() {
    ecranCharge.style.display = 'flex';
    ecranConnexion.style.display = 'none';
    menuPrincipal.style.opacity = "0";

    if (pseudo) {
        try {
            const res = await fetch(`http://localhost:3000/api/player/${pseudo}`);

            if (res.ok) {
                const data = await res.json();
                recordActuel = data.points;

                 document.getElementById('affichage-pseudo').textContent = data.pseudo;
                document.getElementById('affichage-record').textContent = data.points;
                
                ecranCharge.style.display = 'none';
                menuPrincipal.style.opacity = "1";
                menuPrincipal.style.pointerEvents = "all";
                
                const parametres = new URLSearchParams(window.location.search);
                if (parametres.get('play') === 'true') {
                    lancerLeJeu(data.pseudo, data.points);
                }

            } else {
                ecranCharge.style.display = 'none';
                ecranConnexion.style.display = 'flex'
                
            }
        } catch (e) {
            ecranCharge.style.display = 'none';
            ecranConnexion.style.display = 'flex';
        }
    } else {
        ecranCharge.style.display = 'none';
        ecranConnexion.style.display = 'flex';
    }
}


async function validerPseudo() {
    const input = document.getElementById('input-pseudo');
    const pseudoChoisi = input.value.trim();
    if (pseudoChoisi === "") return alert("Choisis un nom !");

    const resCheck = await fetch(`http://localhost:3000/api/player/${pseudoChoisi}`);

    if (resCheck.ok) {
        const data = await resCheck.json();
        localStorage.setItem('pseudo_jeu', data.pseudo);
        document.getElementById('affichage-pseudo').textContent = data.pseudo;
        document.getElementById('affichage-record').textContent = data.points;
        lancerLeJeu(data.pseudo, data.points);

    } else {
        const resInit = await fetch('http://localhost:3000/api/init-player', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pseudo: pseudoChoisi })
        });
        if (resInit.ok) {
            const data = await resInit.json();
            localStorage.setItem('pseudo_jeu', data.pseudo);
            document.getElementById('affichage-pseudo').textContent = data.pseudo;
            document.getElementById('affichage-record').textContent = data.points;
            lancerLeJeu(data.pseudo, 0);
        }
    }
}

const btnValider = document.getElementById('btn-lancer-jeu');

if (btnValider) {
    btnValider.addEventListener('click', () => {
        validerPseudo();
    });
}


function lancerLeJeu(pseudoRecu, recordRecu) {
    pseudo = pseudoRecu;
    recordActuel = recordRecu;

    ecranConnexion.style.display = 'none';
    ecranCharge.style.display = 'none';
    menuPrincipal.style.display = "none"; 
    
    jeuEnCours = true;
    gameLoop();
}


demarrage();

const btnJouer = document.querySelector('#play-btn');
btnJouer.addEventListener('click', () => {
    lancerLeJeu(pseudo, recordActuel);
});



async function recupEtTrier() {
    const res = await fetch('http://localhost:3000/api/users');
    let users = await res.json();

    for (let i = 0; i < users.length; i++) {
        for (let j = 0; j < users.length - 1; j++) {
            
            if (users[j].points < users[j + 1].points) {
                
                let temp = users[j];
                users[j] = users[j + 1];
                users[j + 1] = temp;
            }
        }
    }
    return users;
}

let btn_classement = document.querySelector('.classement-btn')
let listeUl = document.getElementById('liste-scores')
let classement_affichage = document.querySelector('#classement-affichage')

btn_classement.addEventListener('click', async () => {

  const users = await recupEtTrier()
  listeUl.innerHTML = ""
  for ( let i = 0 ; i<users.length ; i++ ){
    
    let li = document.createElement('li') 
    li.textContent = `#${i+ 1} ${users[i].pseudo} : ${users[i].points} pts`;

    listeUl.appendChild(li)
  }

  menuPrincipal.style.display = 'none'
  classement_affichage.style.display = "flex";


})


document.getElementById('btn-fermer').addEventListener('click', () => {
    classement_affichage.style.display = "none";
    menuPrincipal.style.display = 'flex'

});



const vesseau = document .querySelector(".vaisseau-img")
const persoprincipale = document .querySelector(".perso-principale")
const espace = document.querySelector(".fond")
const menuGameOver = document.querySelector('.Menu-GameOver');

const sonTir_p = new Audio("./459610__bolkmar__fx-laser-shoot-a.wav");

sonTir_p.volume = 0.1;

const sonTir_e = new Audio("./435418__v-ktor__shoot01.wav")

sonTir_e.volume = 0.1


const sonDmg_e = new Audio("./506585__mrthenoronha__kill-enemy-4-8-bit (1).wav")

sonDmg_e.volume = 0.1

const sonDmg_p = new Audio("./722376__qubodup__error-2.wav")

sonDmg_p.volume = 0.1



let data_persoprincipale
function p_data_recuperation () {
  let rect = persoprincipale.getBoundingClientRect()
  data_persoprincipale = {
  p_posi_x : parseInt(rect.left),
  p_posi_y : parseInt(rect.top) ,
  vie : 3  }
  
  
}

p_data_recuperation()



let scoreSession = 0;
let vitesse_TE = 4

element_ennemie = []
ennemies=[]
function creation_of_enemies () {

  let ancienneZone = document.querySelector('.zonne_e');
  if (ancienneZone) {
      ancienneZone.remove();
  }

  zonne_ennemie = document.createElement('div')
  zonne_ennemie.classList.add('zonne_e')
  for (let i=0 ; i<3 ; i++) {
    ennemie = document.createElement('img')
    ennemie.src = "./vesseau-ennemie.png";
    ennemie.classList.add('ennemie-img')
    element_ennemie.push(ennemie)
    zonne_ennemie.appendChild(ennemie)
  }
  document.querySelector('.fond').appendChild(zonne_ennemie);
}


function environementAndPositionement_e () {
   let posi_tompo = 0
  let environement = 0
  for (let i =0; i < element_ennemie.length ; i++) {
    posi_tompo = Math.floor(Math.random()*(600-400)) + 200 ;

    environement = i*1920/3
    
    element_ennemie[i].style.left = environement+posi_tompo+ "px"
    let rect = element_ennemie[i].getBoundingClientRect()

    ennemies.push({
        nom: `ennemie${i+1}`,
        position_x : environement+posi_tompo,
        direction : Math.random() < 0.5 ? -1 : 1,
        position_relative : 0,
        position_y: rect.top,
        vie : 2,
        cadence : Math.floor(Math.random()*(1500-1100+1)+1100),
        tirs_data: [],
        ellement_tirs :[]
    })

    }

  }


  function annoncerVague(scoreSession) {
    const el = document.getElementById('notif-vague');
    
    el.textContent = "VAGUE " + scoreSession;
    el.classList.add('active')

    setTimeout(() => {
        el.classList.remove('active')   
    }, 1700);
}




let conteneurVie
let affichageVague

function initialiserUI() {
   affichageVague = document.getElementById('vague-display')
    conteneurVie = document.getElementById('vie-display');

    conteneurVie.innerHTML = '';

    for (let i = 0; i < data_persoprincipale.vie; i++) {
        let barre = document.createElement('div');
        barre.classList.add('barre-vie');
        conteneurVie.appendChild(barre);
    }
}


initialiserUI()

  function lancerNouvelleVague() {
    scoreSession += 1
    vitesse_TE +=1
    affichageVague.textContent = "Vague : " + scoreSession
    creation_of_enemies();
   
    environementAndPositionement_e()
    annoncerVague(scoreSession)
  
  }
 

  function estMouvementValide(i, nouvellePos) {
    
    if (i > 0 && nouvellePos - ennemies[i-1].position_x < 200) return false;
    if (i < ennemies.length-1 && ennemies[i+1].position_x - nouvellePos < 200) return false;
    if (nouvellePos < 0 || nouvellePos > 1920-200) return false;

    return true;
}



function update_ennemies() {
  for (let i = 0; i < ennemies.length; i++) {

    let tentative = ennemies[i].position_x + 3 * ennemies[i].direction;

   
    if (estMouvementValide(i, tentative)) {
      ennemies[i].position_x = tentative;
      ennemies[i].position_relative += 3 * ennemies[i].direction
    } else {
      ennemies[i].direction *= -1; 
    }

    
    element_ennemie[i].style.transform = `translateX(${ennemies[i].position_relative}px)`;
  }
   requestAnimationFrame(update_ennemies);
}

requestAnimationFrame(update_ennemies);






const conteneurEtoiles = document.getElementById('conteneur-etoiles');
let toutelestoiles = []

function initialiserEtoiles(nombre) {
    for (let i = 0; i < nombre; i++) {

        const etoileEl = document.createElement('i');
        etoileEl.classList.add('fas', 'fa-star');
        conteneurEtoiles.appendChild(etoileEl);
        toutelestoiles.push(etoileEl)
        
       
}
}
initialiserEtoiles(100);





const etoiles = [];

let apuissurD = false


for (let i = 0; i < toutelestoiles.length; i++) {

    toutelestoiles[i].style.top = Math.floor(Math.random()*1080) + "px"
    toutelestoiles[i].style.left =Math.floor(Math.random()*1920)+ "px"

    let valeurTop = parseInt(toutelestoiles[i].style.top);


    etoiles.push({
        nom: `etoile${i}`,
        positionactuel : valeurTop 
    })
   
}


function annimationdesetoiles () {
  
    for (let i = 0; i < toutelestoiles.length; i++) {
        etoiles[i].positionactuel += 4
    
    toutelestoiles[i].style.transform = `translateY(${etoiles[i].positionactuel}px)`;
    if (etoiles[i].positionactuel > 1000) {
    etoiles[i].positionactuel = -1000 }}
    requestAnimationFrame(annimationdesetoiles)
   
}



annimationdesetoiles ()

let direction = 0;
let positionXvesseau = 0;  

function deplacervesseau() {
  let dp = direction * 6
  positionXvesseau += dp;
  data_persoprincipale.p_posi_x += dp
  persoprincipale.style.transform = `translateX(${positionXvesseau}px)`;
  requestAnimationFrame(deplacervesseau);
}

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase()
  if (key === "d") direction = 1;
  else if (key === "a") direction = -1;
   
});

document.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase()
  if (key === "d" && direction === 1) direction = 0;
  else if (key === "a" && direction === -1) direction = 0;
});

deplacervesseau();




const tirs = []
let element_tirs =[]
let animationDemarree = false


function annimationdestires (){
  for (let i = 0 ; i<element_tirs.length ; i++) {
    tirs[i].deplacement -= 9
    tirs[i].positiony -=9
    element_tirs[i].style.transform = `translateY(${tirs[i].deplacement}px)`

  }
  requestAnimationFrame(() => annimationdestires())  

}


document.addEventListener("keydown",(e)=> {
  if (e.key === " ") {
      const tires = document.createElement("div");
      const tir1 = document.createElement("img")                                
      const tir2 = document.createElement("img")
      tir1.src = "./p-laser.png";
        tir2.src = "./p-laser.png";
      tires.classList.add("tires");
      tir1.classList.add("laser-img");
      tir2.classList.add("laser-img");
      tires.appendChild(tir1)  
      tires.appendChild(tir2)  

      if(tirs.length === 0 || parseInt(getComputedStyle(persoprincipale).top)-tirs[tirs.length-1].deplacement > 1000 ) {
        element_tirs.push(tires)
      persoprincipale.appendChild(tires)
      const rect = tires.getBoundingClientRect()
      const posiY = rect.top    
      const posiX = rect.left
    
      espace.appendChild(tires) 
      tires.style.top = parseInt(posiY) + "px";
      tires.style.left = parseInt(posiX) + "px";

      let instanceSon = sonTir_p.cloneNode();  
        instanceSon.volume = 0.90; 
        instanceSon.play();


       
      tirs.push({ 
        nom : `tires${tirs.length-1}`,
        positionx : parseInt(posiX),
        positiony : parseInt(posiY),
        deplacement: 0  
      })
      } }

    if (!animationDemarree) {
        animationDemarree = true
        annimationdestires()
      }
    }
 )  


//  function test_position_tirs (){
//    let tir_t = document.createElement('div')
//       tir_t.classList.add('fas', 'fa-atom')
//       element_ennemie[0].appendChild(tir_t)
//       const rect = tir_t.getBoundingClientRect()
//       te_posi_x = rect.left
//       te_posi_y = rect.top
//       console.log("la position x du tir ennemie :",te_posi_x)
//       console.log("la position y du tir ennemie :", te_posi_y)

//  }


//  test_position_tirs ()


//  let tirs_ennemies = []
    
let tirs_ennemeis = []
 function creation_ennemie_tirs () {
  for (let i =0 ; i<ennemies.length ; i++) {
        
    if (ennemies[i].tirs_data.length == 0 || ennemies[i].tirs_data[ennemies[i].tirs_data.length-1].te_position_y-ennemies[i].position_y > ennemies[i].cadence  ) {
      
      let tir_e = document.createElement('img')
      tir_e.src = "./e-laser.png"
      tir_e.classList.add('laser-ennemi-img')
  
      ennemies[i].ellement_tirs.push(tir_e)

      element_ennemie[i].appendChild(tir_e)


      let instanceSon = sonTir_e.cloneNode();  
        instanceSon.volume = 0.20; 
        instanceSon.play();


      let dx = data_persoprincipale.p_posi_x - ennemies[i].position_x
      let dy = data_persoprincipale.p_posi_y - ennemies[i].position_y
      let angle_cl = Math.atan2(dy , dx)

      let nouveauTir = { 
      element: tir_e, 
      te_position_x : ennemies[i].position_x,
        te_position_y : 220,
        te_position_relative_x : 0,
        te_position_relative_y : 0,
        angle: angle_cl,
        parentEnnemi: ennemies[i]
    };

    ennemies[i].tirs_data.push(nouveauTir); 
    tirs_ennemeis.push(nouveauTir);

      
      espace.appendChild(tir_e);
      tir_e.style.top = 220 + "px";
      tir_e.style.left = ennemies[i].position_x + "px";

    }
 }}

function mouvement_tirs_ennemies () {

    for(let n=0 ; n< tirs_ennemeis.length; n++) {
      const angle = tirs_ennemeis[n].angle
      const deplacement_x = Math.cos(angle) * vitesse_TE
      const deplacement_y = Math.sin(angle) * vitesse_TE
      tirs_ennemeis[n].te_position_relative_x +=  deplacement_x
      tirs_ennemeis[n].te_position_relative_y +=  deplacement_y

      tirs_ennemeis[n].element.style.transform = `translate(${tirs_ennemeis[n].te_position_relative_x}px,${tirs_ennemeis[n].te_position_relative_y}px)`

      tirs_ennemeis[n].te_position_x+=  deplacement_x
       tirs_ennemeis[n].te_position_y +=  deplacement_y
    
    }

  }

async function gameLoop() {

  if (!jeuEnCours) return;

  if (data_persoprincipale.vie <= 0) {
    if (scoreSession > recordActuel) {
            
            try {
                await fetch('http://localhost:3000/api/update-score', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        pseudo: pseudo, 
                        points: scoreSession 
                    })
                });
                recordActuel = scoreSession; 
            } catch (e) {
                console.error("Erreur lors de la sauvegarde du record", e);
            }
        }

    menuGameOver.style.zIndex = "1000";
    menuGameOver.style.opacity = "1";
    menuGameOver.style.pointerEvents = "all"
             
    return; 
  }
  creation_ennemie_tirs()     
  mouvement_tirs_ennemies()
   colision_tirs_ennemie()
   colision_tirs_perso()
   supression_ennemeies ()

   
     
  
  
  requestAnimationFrame(gameLoop)
}




 
function colision_tirs_ennemie () {
 
    for(let n = tirs_ennemeis.length - 1; n >= 0; n--) {
      
      let persoGauche_X = data_persoprincipale.p_posi_x ;
      let persoHaut_Y = data_persoprincipale.p_posi_y ;
      let persoDroite_X = data_persoprincipale.p_posi_x + 100;
      let persoBas_Y = data_persoprincipale.p_posi_y + 90;
      let t_eGauche= tirs_ennemeis[n].te_position_x
      let t_eHaut = tirs_ennemeis[n].te_position_y
      let t_eDroite = tirs_ennemeis[n].te_position_x + 25
      let t_eBas = tirs_ennemeis[n].te_position_y + 25

      let estCoincéX = (t_eGauche > persoGauche_X) && (t_eDroite < persoDroite_X);
      let estCoincéY = (t_eHaut> persoHaut_Y) && (t_eBas< persoBas_Y);


      if (estCoincéX && estCoincéY) {
        data_persoprincipale.vie -=1


        conteneurVie.removeChild(conteneurVie.lastElementChild)

        vesseau.style.filter = "sepia(1) saturate(10000%) hue-rotate(320deg)";

        let instanceSon = sonDmg_p.cloneNode();  
        instanceSon.volume = 0.20; 
        instanceSon.play();

      setTimeout(() => { 
        vesseau.style.filter = "none";
        }, 100);


         let tableauInterne = tirs_ennemeis[n].parentEnnemi.tirs_data;
        let indexInterne = tableauInterne.indexOf(tirs_ennemeis[n]);

        if (indexInterne > -1) {
      tableauInterne.splice(indexInterne, 1);
      
      }

        tirs_ennemeis[n].element.remove();
        tirs_ennemeis.splice(n, 1)
      }
      else if (t_eHaut > 1080 || t_eGauche < -50 || t_eDroite > 1970) {

         let tableauInterne = tirs_ennemeis[n].parentEnnemi.tirs_data;
        let indexInterne = tableauInterne.indexOf(tirs_ennemeis[n]);

        if (indexInterne > -1) {
      tableauInterne.splice(indexInterne, 1);
      
      }
        tirs_ennemeis[n].element.remove();
        tirs_ennemeis.splice(n, 1);
      
      }

    }}





    function colision_tirs_perso () {
      for(let n = tirs.length - 1; n >= 0; n--) {
        let t_pGauche= tirs[n].positionx
      let t_pHaut = tirs[n].positiony
      let t_pDroite = tirs[n].positionx + 25

      if (t_pHaut < -50) {
      element_tirs[n].remove();
      element_tirs.splice(n, 1);
      tirs.splice(n, 1);
      continue;
    }

      for(let i =0 ;  i<ennemies.length ; i++) {

      let ennemieGauche_X = ennemies[i].position_x ;
      let ennemieHaut_Y = ennemies[i].position_y ;
      let ennemieDroite_X = ennemies[i].position_x + 60;
      let ennemie_bas_Y = ennemies[i].position_y + 70;
      
      let estCoincéCoterD = (t_pDroite > ennemieGauche_X) && (t_pDroite < ennemieDroite_X);

      let estCoincéCoterG = (t_pGauche > ennemieGauche_X) && (t_pGauche < ennemieDroite_X);
      
      let estCoincéY = (t_pHaut> ennemieHaut_Y) && (t_pHaut < ennemie_bas_Y);


      if (estCoincéY && estCoincéCoterD || estCoincéY && estCoincéCoterG  ) {
        ennemies[i].vie -=1
       element_ennemie[i].style.filter ="sepia(1) saturate(10000%) hue-rotate(320deg)";

        let instanceSon = sonDmg_e.cloneNode();  
        instanceSon.volume = 0.20; 
        instanceSon.play();

      setTimeout(() => {
        element_ennemie[i].style.color = "purple";  
        element_ennemie[i].style.filter = "none";
        }, 100);

        element_tirs[n].remove();
        element_tirs.splice(n, 1)
        tirs.splice(n, 1)

        break;
  
      }

    }
    }}



    function supression_ennemeies () {

      if (!ennemies || ennemies.length === 0) return;

      for (let i = ennemies.length-1 ;  i>=0 ; i-- ) {
        if ( ennemies[i].vie <= 0) {
          element_ennemie[i].remove();
        element_ennemie.splice(i, 1)
        ennemies.splice(i, 1)

        }
      }

      if (ennemies.length === 0 ) {
        lancerNouvelleVague()
      }
    }

    lancerNouvelleVague()




  const restartBtn = document.querySelector('#restart-button');

restartBtn.addEventListener('click', () => {
  
    window.location.search = "play=true";
});




const menuPose = document.querySelector('.Menu-pose');
let enPause = false; 

window.addEventListener('keydown', (e) => {
    if (e.key === "Escape") { 
        if (jeuEnCours && !enPause) {
          
            jeuEnCours = false; 
            enPause = true;
            menuPose.style.display = "flex";
            menuPose.style.zIndex = "2000";
            menuPose.style.opacity = "1";
            menuPose.style.pointerEvents = "all";
        } else if (enPause) {
    
            reprendreJeu();
        }
    }
});

function reprendreJeu() {
    enPause = false;
    jeuEnCours = true;
    menuPose.style.display = "none";
    menuPose.style.zIndex = "-2000";
    menuPose.style.opacity = "0";
    menuPose.style.pointerEvents = "none";
    
  
    gameLoop(); 
}

const btnReprendre = document.querySelector('.Menu-pose h1:first-child');

if (btnReprendre) {
    btnReprendre.addEventListener('click', () => {
        reprendreJeu(); 
    });
}



const btnRetourPose = document.querySelector('.Menu-pose h1:last-child');

if (btnRetourPose) {
    btnRetourPose.addEventListener('click', () => {
        window.location.href = window.location.pathname;
    });
}


const btnRetourGameOver = document.querySelector('.Menu-GameOver h1:last-child'); 

if (btnRetourGameOver) {
    btnRetourGameOver.addEventListener('click', () => {
        window.location.href = window.location.pathname;
    });
}

