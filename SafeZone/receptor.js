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
const coordsText = document.getElementById('display-shared-coords');
const btnVerMapa = document.getElementById('btn-ver-mapa');

// --- SISTEMA DE BUSQUEDA Y ASIGNACIÓN ---
const miIdReceptor = prompt("Ingresá tu ID de Receptor (ej: Papa456):");

if (miIdReceptor) {
    // Registramos al receptor en la lista global
    database.ref('usuarios/' + miIdReceptor).set({
        rol: "receptor"
    });

    // Escuchamos los cambios en los usuarios para saber quién nos eligió
    database.ref('usuarios').on('value', (snapshot) => {
        const usuarios = snapshot.val();
        let emisorAsignadoId = null;

        for (let idUser in usuarios) {
            if (usuarios[idUser].rol === "emisor" && usuarios[idUser].receptorAsignado === miIdReceptor) {
                emisorAsignadoId = idUser;
                break;
            }
        }

        if (emisorAsignadoId) {
            console.log("Conectado al emisor asignado: " + emisorAsignadoId);
            iniciarMonitoreoTarget(emisorAsignadoId);
        }
    });
}

// Función dinámica de escucha en tiempo real
function iniciarMonitoreoTarget(idEmisor) {
    // Nos desvinculamos de cualquier escucha previa para no acumular funciones
    database.ref('alertas/' + idEmisor).off();

    // Escuchamos el nodo específico de las alertas de nuestro emisor
    database.ref('alertas/' + idEmisor).on('value', (snapshot) => {
        const data = snapshot.val();

        if (data && data.estado === "PELIGRO") {
            panelReceptor.classList.add('danger-mode');
            viewWaiting.style.display = 'none';
            viewAlarm.style.display = 'flex';

            if (data.latitud && data.longitud) {
                // Mostramos los datos geográficos y quién emite
                coordsText.innerHTML = `<strong>¡Alerta de ${data.emisorNombre}!</strong><br>Lat: ${data.latitud.toFixed(5)}<br>Lon: ${data.longitud.toFixed(5)}<br><span style="font-size:11px; color:#FCA5A5;">Margen: ±${Math.round(data.precision)}m</span>`;
                
                // Generamos la URL corregida hacia Google Maps usando template literals válidos
                btnVerMapa.href = `https://www.google.com/maps/search/?api=1&query=${data.latitud},${data.longitud}`;
                btnVerMapa.style.display = 'inline-block';
            } else {
                coordsText.innerText = `Ubicación no disponible de ${data.emisorNombre || 'Emisor'}\n(${data.error_geo || 'Error desconocido'})`;
                btnVerMapa.style.display = 'none';
            }
        } else {
            panelReceptor.classList.remove('danger-mode');
            viewWaiting.style.display = 'flex';
            viewAlarm.style.display = 'none';
        }
    });
}