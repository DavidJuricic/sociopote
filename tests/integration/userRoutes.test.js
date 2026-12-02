const app = require('./../../app')
const request = require('supertest')
const getTestHtmlText = require('./../testUtils/getTestHtmlText')
const { con } = require('../../config/pool.js')
const generateRandomString = require('./../testUtils/randomString')
const { mock } = require('nodemailer');

describe('Test de la route /register', () => {
  it(`Devrait retourner une réponse 200 OK et le contenu rendu : formulaire d'inscription`, (done) => {
    request(app)
      .get('/register')
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)

        // Vérifie que la page contient le texte attendu :
        const text1 = 'Créez un compte'
        if (!res.text.includes(text1)) return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))

        const text2 = 'Nous ne partagerons jamais votre adresse email avec un tier'
        if (!res.text.includes(text2)) return done(new Error(`Le texte "${text2}" n'a pas été trouvé dans la réponse.`))

        const text3 = 'Prénom*'
        if (!res.text.includes(text3)) return done(new Error(`Le texte "${text3}" n'a pas été trouvé dans la réponse.`))

        done()
      })
  })
  // Ajoutez d'autres tests si nécessaire
})
//définir ici les données récupéré dans la route suivante dont on aura besoin dans les routes d'après
let confirmedProfileEmail
let emailQueryString
describe('Test de la route POST /register', () => {
  it(`Devrait retourner 200 OK avec un message d'alerte pour un email déjà utilisé`, (done) => {
    request(app)
      .post('/register')
      .send('firstname=David&lastname=Juricic&email=david.juricic@hotmail.fr&password=aaaaaaa1')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)

        // Vérifie que la page contient le texte attendu :
        const text1 = `Vous receverez un courriel contenant un lien à suivre pour valider votre compte.`
        if (!res.text.includes(text1)) {
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        }

        const text2 = `david.juricic@hotmail.fr`
        if (!res.text.includes(text2)) {
          return done(new Error(`Le texte "${text2}" n'a pas été trouvé dans la réponse.`))
        }
        done()
      })
  })
  //mettre un it() pour chaque jeu de données testés
  it('Devrait retourner 200 OK, envoyer un email et renvoyer le contenu rendu. Ce profil sera validé ultérieurement', (done) => {
    confirmedProfileEmail = "toto." + generateRandomString() + "@hotmail.fr"
    request(app)
      .post('/register')
      .send(`firstname=Davidé&lastname=Juricic&email=${confirmedProfileEmail}&password=aaaaaaa1`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)

        // Vérifie que la page contient le texte attendu :
        const text1 = `Vous receverez un courriel contenant un lien à suivre pour valider votre compte.`
        if (!res.text.includes(text1)) {
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        }

        const text2 = `Un courriel de v`
        if (!res.text.includes(text2)) {
          return done(new Error(`Le texte "${text2}" n'a pas été trouvé dans la réponse.`))
        }
        /*const alertMessageText = getTestHtmlText(res.text,'<div id="alertMessage" class="alert alert-success my-1" role="alert">','</div>')
        console.log('Texte de l\'alerte L 85:', alertMessageText);*/

        // Vérifier que le courriel a été envoyé
        const sentMails = mock.getSentMail();
        expect(sentMails.length).toBe(1);

        // vérifier les détails du courriel comme le destinataire, le sujet, le contenu, etc.
        const sentEmails = mock.getSentMail();
        // there should be one
        expect(sentEmails.length).toBe(1);
        // and it should match the to address
        expect(sentEmails[0].to).toBe(confirmedProfileEmail);
        expect(sentEmails[0].subject).toBe('Inscription sur Psychopote');
        expect(sentEmails[0].text).toContain('veuillez suivre sur ce lien pour valider votre inscription');
        //extraire le lien de validation, /verify-email?ui=${user_id}&to=${verifToken}
        emailQueryString = getTestHtmlText(sentEmails[0].text, '/verify-email?', 'Si le lien n')
        done()
      })
  })
})

describe('Test de la route GET /verify-email', () => {
  it('Devrait retourner une réponse 302 puis 200 et le contenu rendu avec un message pour le compte validé avec succès', (done) => {
    request(app)
      .get(`/verify-email?${emailQueryString}`)
      /*.query( marche pas
        {ui:linkParams.ui, to:linkParams.to}
       )*/
      .expect(302)
      .end((err, res) => {
        if (err) return done(err)
        // Il faut effectuez une nouvelle requête vers la nouvelle URL en cas de redirection !
        request(app)
          .get(res.header['location'])  // Utilisez l'en-tête 'location' pour l'URL de redirection
          .expect(200)
          .end((err, res) => {
            if (err) return done(err);
            const text1 = `Psychopote`
            if (!res.text.includes(text1)) {
              return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
            }
            const text2 = `Votre compte a bien`
            if (!res.text.includes(text2)) {
              return done(new Error(`Le texte "${text2}" n'a pas été trouvé dans la réponse.`))
            }
            const text3 = `Vous pouvez maintenant vous loguer`
            if (!res.text.includes(text3)) {
              return done(new Error(`Le texte "${text3}" n'a pas été trouvé dans la réponse.`))
            }
            done()
          })
      })
  })

  it('Devrait retourner une réponse 302 puis 200 et le contenu rendu avec une alerte pour un lien non fonctionnel', (done) => {
    request(app)
      .get(`/verify-email?ui=1000&to=toto`)
      .expect(302)
      .end((err, res) => {
        if (err) return done(err)
        request(app)
          .get(res.header['location'])
          .expect(200)
          .end((err, res) => {
            if (err) return done(err);

            const text1 = `est pas valide ou a expir`
            if (!res.text.includes(text1)) {
              return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
            }
            done()
          })
      })
  })
})

let antiCsrfTokenValue
describe('Test de la route get /login', () => {
  it('Devrait retourner une réponse 200 OK et le contenu rendu : form de connexion', (done) => {
    request(app)
      .get('/login')
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)
        const text1 = 'Adresse email'
        if (!res.text.includes(text1))
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        // Vérifier la présence du cookie dans les en-têtes de la réponse
        const setCookieHeader = res.header['set-cookie'];
        if (setCookieHeader) {
          antiCsrfTokenValue = extractCookie('antiCsrfToken', setCookieHeader);
        } else {
          console.error('Aucun en-tête Set-Cookie trouvé dans la réponse.');
        }
        done()
      })
  })
})
let accessTokenCookie
let headerInfoCookie
describe('Test de la route POST /login', () => {
  it(`Devrait retourner 302, puis 200 avec un contenu rendu et une alerte due à l'absence de jeton anti-csrf`, (done) => {
    request(app)
      .post(`/login`)
      .send(`email=toto&password=tatatiti1&act=${antiCsrfTokenValue}`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .expect(302)
      .end((err, res) => {
        if (err) return done(err)
        request(app)
          .get(res.header['location'])
          .expect(200)
          .end((err, res) => {
            if (err) return done(err);
            const text1 = `est plus valide.`
            if (!res.text.includes(text1)) {
              return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
            }
            done()
          })
      })
  })

  it(`Devrait retourner une réponse 200 OK et le contenu rendu avec message d'alerte pour une valeur d'email non valide`, (done) => {
    request(app)
      .post('/login')
      .send(`email=toto&password=tatatiti1&act=${antiCsrfTokenValue}`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .set('Cookie', `antiCsrfToken=${antiCsrfTokenValue}`)
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)
        const text1 = `doit être un email.`
        if (!res.text.includes(text1)) {
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        }
        done()
      })
  })
  it(`Devrait retourner une réponse 200 OK et le contenu rendu + alerte d'email inconnu`, (done) => {
    request(app)
      .post('/login')
      .send(`email=tototiti2@hotmail.fr&password=tatatiti1&act=${antiCsrfTokenValue}`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .set('Cookie', `antiCsrfToken=${antiCsrfTokenValue}`)
      .expect(200)
      .end((err, res) => {
        /*const alertMessageText = getTestHtmlText(res.text,'<div id="alertMessage" class="alert alert-danger my-1" role="alert">','</div>')
        console.log('Texte de l\'alerte:', alertMessageText);*/
        if (err) return done(err)
        const text1 = `Email inconnu.`
        if (!res.text.includes(text1)) {
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        }
        done()
      })
  })
  it('Devrait retourner une réponse 200 OK puis 302 avec msg succes + cookies', (done) => {
    request(app)
      .post('/login')
      .send(`email=${confirmedProfileEmail}&password=aaaaaaa1&act=${antiCsrfTokenValue}`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .set('Cookie', `antiCsrfToken=${antiCsrfTokenValue}`)
      .expect(302)
      .end((err, res) => {
        if (err) return done(err)

        //récupérer des cookies dans les en-têtes de la réponse
        const setCookieHeader = res.header['set-cookie'];
        request(app)
          .get('/' + res.header['location'])
          .expect(200)
          .end((err, res) => {
            if (err) return done(err);

            const text1 = `tes maintenant connect`
            if (!res.text.includes(text1)) {
              return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
            }
            // Vérifier la présence des cookie dans les en-têtes de la réponse
            accessTokenCookie = extractCookie('accessToken', setCookieHeader);
            headerInfoCookie = extractCookie('headerInfo', setCookieHeader);
            if (!accessTokenCookie || !headerInfoCookie) {
              return done(new Error(`Il y a un problème de cookie`))
            }
            done()
          })
      })
  })
})

describe('Test de la route get /my-profile', () => {
  it('Devrait retourner 200 OK avec les détails du profil', (done) => {
    request(app)
      .get('/my-profile')
      .set('Cookie', `accessToken=${accessTokenCookie}`)
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)
        const text1 = 'Votre profil'
        if (!res.text.includes(text1))
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
        done()
      })
  })
})
let userId
describe('Test de la route get /my-profile/delete', () => {
  it('Devrait retourner une réponse 200 OK et le contenu rendu : form de suppression du compte', (done) => {
    request(app)
      .get('/my-profile/delete')
      .set('Cookie', `accessToken=${accessTokenCookie}`)
      .expect(200)
      .end((err, res) => {
        if (err) return done(err)
        userId = getTestHtmlText(res.text, `id="champCache" value="`, `">`)

        //Récupération du token anti-CSRF du cookie pour le teste d'après
        const setCookieHeader = res.header['set-cookie'];
        if (setCookieHeader) {
          antiCsrfTokenValue = extractCookie('antiCsrfToken', setCookieHeader);
        } else {
          console.error('Aucun en-tête Set-Cookie trouvé dans la réponse.');
        }

        const text1 = 'Pour valider la suppression de'
        if (!res.text.includes(text1))
          return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))

        done()
      })
  })
})

describe('Test de la route get /my-profile/delete-confirmed', () => {
  it('Devrait retourner 302 puis 200 avec un message de succès et suppression des cookies', (done) => {
    request(app)
      .post('/my-profile/delete')
      .send(`ui=${userId}&password=aaaaaaa1&act=${antiCsrfTokenValue}`)
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .set('Accept', 'application/json')
      .set('Cookie', `antiCsrfToken=${antiCsrfTokenValue}; accessToken=${accessTokenCookie}`)
      .expect(302)
      .end((err, res) => {
        if (err) return done(err)

        request(app)
          .get(res.header['location'])
          .expect(200)
          .end((err, res) => {
            if (err) return done(err);

            const text1 = `Votre compte a bien `
            if (!res.text.includes(text1)) {
              return done(new Error(`Le texte "${text1}" n'a pas été trouvé dans la réponse.`))
            }
            // Vérifier la suppression des cookies dans les en-têtes de la réponse
            const setCookieHeader = res.header['set-cookie'];
            accessTokenCookie = extractCookie('accessToken', setCookieHeader);
            headerInfoCookie = extractCookie('headerInfo', setCookieHeader);
            if (accessTokenCookie || headerInfoCookie) {
              return done(new Error(`Il y a un problème de suppression de cookie`))
            }
            done()
          })
      })
  })
})

//Le pool sait gérer automatiquement la libération des connexions lorsque l'application se ferme.
//Mais dans les tests automatisés, il est recommandé de gérer explicitement la fermeture des connexions
afterAll(async () => {
  await con.end();
  mock.reset();
});

/** Extrait la valeur d'un cookie en particulier */
function extractCookie(cookieName, setCookieHeader) {
  const cookieRegex = new RegExp(`${cookieName}=([^;]+)`);
  const match = cookieRegex.exec(setCookieHeader);
  return match ? match[1] : null;
}
