// Credenciales de tu proyecto Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBzFo4tAspET175kUceKjR8d9-4WeHzUi8",
    authDomain: "safezone-9afe4.firebaseapp.com",
    databaseURL: "https://safezone-9afe4-default-rtdb.firebaseio.com",
    projectId: "safezone-9afe4",
    storageBucket: "safezone-9afe4.firebasestorage.app",
    messagingSenderId: "366054781732",
    appId: "1:366054781732:web:a3fe42d60d90130732b9b1"
};

// Inicialización
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

let clickCount = 0;
let clickTimer, touchTimer;

const emisorOverlay = document.getElementById('emisor-overlay');
const touchArea = document.getElementById('touch-multitouch-zone');
const btnCancelar = document.getElementById('btn-cancelar');

// 1. Simulación botón de encendido (4 clics)
document.getElementById('btn-power-trigger').addEventListener('click', () => {
    clickCount++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { clickCount = 0; }, 1500);

    if (clickCount === 4) {
        dispararAlertaFirebase();
        clickCount = 0;
    }
});

// 2. Control multitáctil de 4 dedos (2 segundos)
touchArea.addEventListener('touchstart', (e) => {
    if (e.touches.length === 4) {
        touchArea.style.backgroundColor = "rgba(56, 189, 248, 0.2)";
        touchArea.innerText = "¡MANTENÉ EL CONTACTO!";
        touchTimer = setTimeout(() => {
            dispararAlertaFirebase();
        }, 2000); 
    }
});

touchArea.addEventListener('touchend', () => {
    clearTimeout(touchTimer);
    touchArea.style.backgroundColor = "rgba(15, 23, 42, 0.2)";
    touchArea.innerText = "ZONA MULTITÁCTIL\nApoyá 4 dedos acá por 2s";
});

// 3. Envío de datos a Firebase
function dispararAlertaFirebase() {
    emisorOverlay.style.display = 'flex';

    fetch('https://api.ipify.org?format=json')
        .then(res => res.json())
        .then(data => {
            database.ref('sistema_alerta').set({
                estado: "PELIGRO",
                ip_dispositivo: data.ip
            });
        })
        .catch(() => {
            database.ref('sistema_alerta').set({
                estado: "PELIGRO",
                ip_dispositivo: "192.168.1.105 (Modo Local)"
            });
        });
}

// 4. Cancelar Alerta
btnCancelar.addEventListener('click', () => {
    emisorOverlay.style.display = 'none';
    database.ref('sistema_alerta').set({
        estado: "NORMAL",
        ip_dispositivo: ""
    });
});