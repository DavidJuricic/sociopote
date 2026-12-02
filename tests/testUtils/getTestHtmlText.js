/**
 * Extrait le texte situé entre deux balises - ou deux chaines de charactères - spécifiées dans un texte à analyser.
 *
 * @param {string} text - Le texte à analyser.
 * @param {string} elementStart - La balise de début à rechercher.
 * @param {string} elementEnd - La balise de fin à rechercher.
 * @returns {string} Le texte extrait situé entre les balises spécifiées.
 */
getTestHtmlText = (text, elementStart, elementEnd) => {
    // Trouver l'élément qui match avec elementStart
    let startIndex = text.indexOf(elementStart);
    if (startIndex === -1) {
        console.error('Balise de début non trouvée.');
        return;
    }
    startIndex = startIndex + elementStart.length
    // Trouver l'élément qui match avec elementEnd dans la suite du texte
    const endIndex = text.indexOf(elementEnd, startIndex);
    if (endIndex === -1) {
        console.error('Balise de fin non trouvée.');
        return;
    }
    // Extraire le texte entre les indices
    const innerText = text.substring(startIndex, endIndex).trim()
    return innerText
}
module.exports = getTestHtmlText
