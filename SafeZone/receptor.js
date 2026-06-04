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

const panelReceptor = document.getElementById('panel-receptor');
const viewWaiting = document.getElementById('receptor-waiting');
const viewAlarm = document.getElementById('receptor-alarm');
const ipText = document.getElementById('display-shared-ip');

// Recepción de datos en tiempo real desde Firebase
database.ref('sistema_alerta').on('value', (snapshot) => {
    const data = snapshot.val();

    if (data && data.estado === "PELIGRO") {
        panelReceptor.classList.add('danger-mode');
        viewWaiting.style.display = 'none';
        viewAlarm.style.display = 'flex';
        ipText.innerText = data.ip_dispositivo;
    } else {
        panelReceptor.classList.remove('danger-mode');
        viewWaiting.style.display = 'flex';
        viewAlarm.style.display = 'none';
    }
});