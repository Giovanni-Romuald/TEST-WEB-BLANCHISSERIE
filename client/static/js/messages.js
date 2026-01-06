// Fonction pour fermer un message
function closeMessage(messageId) {
    const messageElement = document.getElementById(messageId);
    if (messageElement) {
        messageElement.classList.add('closing');
        
        // Supprime l'élément après l'animation
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 400);
    }
}

// Fermeture automatique après 7 secondes (optionnel)
document.addEventListener('DOMContentLoaded', function() {
    const messages = document.querySelectorAll('.message-alert');
    
    messages.forEach(message => {
        // Ajoute la classe pour l'animation de la barre de progression
        message.classList.add('auto-close');
        
        // Fermeture automatique après 7 secondes
        setTimeout(() => {
            const messageId = message.getAttribute('id');
            if (messageId) {
                closeMessage(messageId);
            }
        }, 7000);
    });
    
    // Fermer tous les messages avec un bouton global (optionnel)
    const closeAllBtn = document.createElement('button');
    closeAllBtn.innerHTML = 'Fermer tous les messages';
    closeAllBtn.className = 'close-all-messages';
    closeAllBtn.style.cssText = `
        position: fixed;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10000;
        background: #333;
        color: white;
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
        display: none;
    `;
    
    closeAllBtn.onclick = function() {
        document.querySelectorAll('.message-alert').forEach(msg => {
            const messageId = msg.getAttribute('id');
            if (messageId) closeMessage(messageId);
        });
        this.style.display = 'none';
    };
    
    // Affiche le bouton uniquement s'il y a des messages
    if (messages.length > 1) {
        document.body.appendChild(closeAllBtn);
        closeAllBtn.style.display = 'block';
    }
});