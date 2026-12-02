// Fonction pour récupérer la valeur d'un cookie par son nom
function getCookieValue(cookieName) {
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === cookieName) {
        return decodeURIComponent(value);
      }
    }
    return null;
}

// Récupérer la valeur du cookie "headerInfo"
const headerInfoCookieValue = getCookieValue('headerInfo');

// objet JSON dans le cookie, le parser
let headerInfo;
try {
    headerInfo = JSON.parse(headerInfoCookieValue);
} catch (error) {
    console.error('Erreur lors de l\'analyse du cookie "headerInfo":', error);
}

// Utiliser les données récupérées
if (headerInfo) {
    const headerGreeting = document.getElementById("headerGreeting")
    headerGreeting.innerText=`${headerInfo.firstname} ${headerInfo.lastname}`
    
    document.getElementById("unloggedUser").hidden = true
    document.getElementById("loggedUser").hidden = false

} else {
    
}
