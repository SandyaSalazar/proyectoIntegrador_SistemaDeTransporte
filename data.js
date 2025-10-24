const data = {
    rutas: [
        { id: 'R01', nombre: 'Poblado - Envigado', frecuencia: 15, horariosBase: ['05:00', '05:15', '05:30', '05:45', '06:00', '06:15', '06:30', '06:45', '07:00', '07:30', '08:00', '08:30', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'] },
        { id: 'R02', nombre: 'Itagüí - Centro', frecuencia: 20, horariosBase: ['05:00', '05:20', '05:40', '06:00', '06:20', '06:40', '07:00', '07:20', '07:40', '08:00', '08:40', '09:20', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'] },
        { id: 'R03', nombre: 'Bello - Niquía', frecuencia: 10, horariosBase: ['05:00', '05:10', '05:20', '05:30', '05:40', '05:50', '06:00', '06:10', '06:20', '06:30', '06:40', '06:50', '07:00', '07:15', '07:30', '07:45', '08:00', '08:30', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'] }
    ],
    paradas: [
        { id: 'P01', nombre: 'CC El Tesoro', tiempoDesdeInicioMin: 5, rutaId: 'R01' },
        { id: 'P02', nombre: 'Parque Envigado', tiempoDesdeInicioMin: 15, rutaId: 'R01' },
        { id: 'P03', nombre: 'Estación Envigado', tiempoDesdeInicioMin: 25, rutaId: 'R01' },
        
        { id: 'P04', nombre: 'Parque Itagüí', tiempoDesdeInicioMin: 10, rutaId: 'R02' },
        { id: 'P05', nombre: 'Estación Sabaneta', tiempoDesdeInicioMin: 20, rutaId: 'R02' },
        { id: 'P06', nombre: 'Alpujarra', tiempoDesdeInicioMin: 35, rutaId: 'R02' },

        { id: 'P07', nombre: 'Parque Bello', tiempoDesdeInicioMin: 5, rutaId: 'R03' },
        { id: 'P08', nombre: 'Estación Madera', tiempoDesdeInicioMin: 12, rutaId: 'R03' },
        { id: 'P09', nombre: 'CC Puerta del Norte', tiempoDesdeInicioMin: 20, rutaId: 'R03' },
    ]
};
//****iniciando dom
const rutasInstanciadas = {};

function inicializarSistemaPOO() {
    // Instanciar objetos Ruta
    data.rutas.forEach(r => {
        const nuevaRuta = new Ruta(r.id, r.nombre, r.frecuencia, r.horariosBase);
        rutasInstanciadas[r.id] = nuevaRuta;
    });

    // Instanciar objetos Parada y asignarlos a su respectiva Ruta (Agregación)
    data.paradas.forEach(p => {
        const nuevaParada = new Parada(p.id, p.nombre, p.tiempoDesdeInicioMin);
        if (rutasInstanciadas[p.rutaId]) {
            rutasInstanciadas[p.rutaId].agregarParada(nuevaParada);
        }
    });

    // console.log("Sistema POO inicializado:", rutasInstanciadas);
    cargarRutasEnSelect();
}
//******manipulación del dom
const rutaSelect = document.getElementById('ruta-select');
const paradaSelect = document.getElementById('parada-select');
const resultadoDiv = document.getElementById('resultado');

/**
 * Llena el dropdown de rutas al inicio.
 */
function cargarRutasEnSelect() {
    // Vaciar select de rutas por si acaso
    rutaSelect.innerHTML = '<option value="" disabled selected>Seleccione una ruta</option>';
    
    Object.values(rutasInstanciadas).forEach(ruta => {
        const option = document.createElement('option');
        option.value = ruta.id;
        option.textContent = ruta.nombre;
        rutaSelect.appendChild(option);
    });
}


// actualización datos de paradas
function actualizarParadas() {
    const rutaId = rutaSelect.value;
    paradaSelect.innerHTML = '<option value="" disabled selected>Seleccione una parada</option>';
    paradaSelect.disabled = true;

    if (rutaId && rutasInstanciadas[rutaId]) {
        const ruta = rutasInstanciadas[rutaId];
        ruta.obtenerParadas().forEach(parada => {
            const option = document.createElement('option');
            option.value = parada.id;
            option.textContent = parada.nombre;
            paradaSelect.appendChild(option);
        });
        paradaSelect.disabled = false;
    }
    // Limpiar resultado al cambiar la ruta
    mostrarResultado('...', 'text-gray-500');
}
function mostrarResultado(mensaje, colorClass = 'text-green-600') {
    resultadoDiv.className = `p-4 font-extrabold text-2xl md:text-4xl ${colorClass}`;
    resultadoDiv.textContent = mensaje;
}

//****fn ppal calcular eta */
function calcularETA() {
    const rutaId = rutaSelect.value;
    const paradaId = paradaSelect.value;

    if (!rutaId || !paradaId) {
        mostrarResultado('Por favor, seleccione una Ruta y una Parada.', 'text-red-500');
        return;
    }

    // 1. Obtener los objetos POO
    const ruta = rutasInstanciadas[rutaId];
    
    // Buscar el objeto Parada dentro de la Ruta seleccionada
    const parada = ruta.obtenerParadas().find(p => p.id === paradaId);

    if (!ruta || !parada) {
        mostrarResultado('Error interno: Ruta o Parada no encontradas.', 'text-red-500');
        return;
    }

    // 2. Usar el método de cálculo de la clase Ruta (POO)
    const eta = ruta.calcularETA(parada);

    // 3. Mostrar resultado en la interfaz
    mostrarResultado(`Próximo bus: ${eta}`);
}
 ///event listeners
document.addEventListener('DOMContentLoaded', () => {
    inicializarSistemaPOO();

    // Evento de cambio para la selección de Ruta
    rutaSelect.addEventListener('change', actualizarParadas);

    // Evento del botón para calcular ETA
    document.getElementById('btn-calcular').addEventListener('click', calcularETA);
    
    // Inicializar el mensaje de resultado
    mostrarResultado('Seleccione su ruta y parada.', 'text-gray-500');
});
