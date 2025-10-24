class SimuladorETA {
    constructor(rutasData) {
        this.rutas = this._crearRutas(rutasData); // Inicializa las rutas usando la estructura POO
        this._enlazarElementosDOM();
        this._cargarRutasEnSelect();
        this._enlazarEventos();
    }

    /**
     * Convierte el JSON de datos en objetos de clase Ruta y Parada.
     * Principio: Factory Method para creación de objetos.
     * @param {Object[]} rutasData - Datos brutos de rutas.
     * @returns {Ruta[]} Array de objetos Ruta.
     */
    _crearRutas(rutasData) {
        return rutasData.map(r => {
            const paradas = r.paradas.map(p => new Parada(p.id, p.nombre));
            return new Ruta(r.id, r.nombre, r.frecuenciaMinutos, paradas);
        });
    }

    /**
     * Enlaza los elementos HTML a las propiedades de la clase para facilitar el acceso.
     */
    _enlazarElementosDOM() {
        this.selectRuta = document.getElementById('select-ruta');
        this.selectParada = document.getElementById('select-parada');
        this.btnCalcular = document.getElementById('calcular-eta-btn');
        this.resultTitle = document.getElementById('result-title');
        this.etaTimeElement = document.getElementById('eta-time');
        this.etaCountdownElement = document.getElementById('eta-countdown');
        this.resultPanel = document.getElementById('result-panel');
        this.errorElement = document.getElementById('error-message');
    }

    /**
     * Carga las rutas disponibles en el selector inicial.
     */
    _cargarRutasEnSelect() {
        this.rutas.forEach(ruta => {
            const option = document.createElement('option');
            option.value = ruta.id;
            option.textContent = `${ruta.nombre} (Frec: ${ruta.frecuenciaMinutos} min)`;
            this.selectRuta.appendChild(option);
        });
    }

    /**
     * Enlaza los listeners de eventos para la interacción del usuario.
     */
    _enlazarEventos() {
        this.selectRuta.addEventListener('change', this.handleRutaChange.bind(this));
        this.selectParada.addEventListener('change', this.handleParadaChange.bind(this));
        this.btnCalcular.addEventListener('click', this.calcularETA.bind(this));

        // Inicializa el estado del botón
        this._actualizarEstadoBoton();
    }

    /**
     * Maneja el cambio en la selección de la ruta.
     */
    handleRutaChange() {
        const rutaId = this.selectRuta.value;
        this.selectParada.innerHTML = '<option value="">-- Selecciona una Parada --</option>'; // Limpiar paradas

        if (rutaId) {
            const ruta = this.rutas.find(r => r.id === rutaId);
            if (ruta) {
                // Cargar paradas de la ruta seleccionada
                ruta.paradas.forEach(parada => {
                    const option = document.createElement('option');
                    option.value = parada.id;
                    option.textContent = parada.nombre;
                    this.selectParada.appendChild(option);
                });
                this.selectParada.disabled = false;
            }
        } else {
            this.selectParada.disabled = true;
        }

        this._actualizarEstadoBoton();
        this._limpiarResultados();
    }

    /**
     * Maneja el cambio en la selección de la parada.
     */
    handleParadaChange() {
        this._actualizarEstadoBoton();
        this._limpiarResultados();
    }

    /**
     * Habilita/Deshabilita el botón de cálculo.
     */
    _actualizarEstadoBoton() {
        const rutaSeleccionada = this.selectRuta.value;
        const paradaSeleccionada = this.selectParada.value;

        if (rutaSeleccionada && paradaSeleccionada) {
            this.btnCalcular.disabled = false;
        } else {
            this.btnCalcular.disabled = true;
        }
    }

    /**
     * Limpia los resultados de la pantalla.
     */
    _limpiarResultados() {
        this.resultTitle.textContent = 'Esperando Cálculo...';
        this.etaTimeElement.textContent = '--:--';
        this.etaCountdownElement.textContent = '-- min';
        this.resultPanel.classList.remove('active');
        this.errorElement.style.display = 'none';
        this.errorElement.textContent = '';
    }

    /**
     * Función principal que ejecuta el cálculo y actualiza la interfaz.
     */
    calcularETA() {
        this._limpiarResultados();

        const rutaId = this.selectRuta.value;
        const paradaId = parseInt(this.selectParada.value);

        if (!rutaId || isNaN(paradaId)) {
            this._mostrarError("Por favor, selecciona una Ruta y una Parada válidas.");
            return;
        }

        const ruta = this.rutas.find(r => r.id === rutaId);
        if (!ruta) {
            this._mostrarError("Error: La ruta seleccionada no existe en el simulador.");
            return;
        }

        try {
            // Llamada al método de la clase Ruta para el cálculo (Polimorfismo/Abstracción)
            const { etaTiempo, minutosRestantes } = ruta.calcularProximoPaso(paradaId);
            
            this._mostrarResultado(ruta.nombre, minutosRestantes, etaTiempo);

        } catch (error) {
            console.error("Error al calcular ETA:", error);
            this._mostrarError("Ocurrió un error interno en el cálculo del tiempo.");
        }
    }

    /**
     * Muestra el resultado ETA en el panel de resultados.
     * @param {string} rutaNombre - Nombre de la ruta.
     * @param {number} minutosRestantes - Minutos hasta la llegada.
     * @param {string} etaTiempo - Hora de llegada (HH:MM).
     */
    _mostrarResultado(rutaNombre, minutosRestantes, etaTiempo) {
        const paradaNombre = this.selectParada.options[this.selectParada.selectedIndex].textContent;

        this.resultTitle.textContent = `Resultado para ${rutaNombre} - ${paradaNombre}`;
        this.etaTimeElement.textContent = etaTiempo;
        
        // Manejo visual de la cuenta regresiva (mostrar solo el número y 'min' o 'seg')
        if (minutosRestantes > 1) {
             this.etaCountdownElement.textContent = `${minutosRestantes} min`;
        } else if (minutosRestantes === 1) {
             this.etaCountdownElement.textContent = `1 min`;
        } else {
             // Si el tiempo es 0 o negativo, significa que ya debería estar llegando o haber pasado
             this.etaCountdownElement.textContent = 'YA VIENE';
             this.etaCountdownElement.parentElement.classList.remove('minutes-box');
             this.etaCountdownElement.parentElement.style.backgroundColor = '#facc15'; // Color amarillo
             this.etaCountdownElement.parentElement.style.color = 'black';
        }
        
        this.resultPanel.classList.add('active');
    }

    /**
     * Muestra un mensaje de error.
     * @param {string} mensaje - Mensaje de error a mostrar.
     */
    _mostrarError(mensaje) {
        this.errorElement.textContent = mensaje;
        this.errorElement.style.display = 'block';
    }
}

//base datos rutas y paradas (simulado)
const datosRutasSimuladas = [
    {
        id: 'R01',
        nombre: 'Circular Sur - Laureles',
        frecuenciaMinutos: 15, // Cada 15 minutos (simulación)
        paradas: [
            { id: 101, nombre: 'Terminal Sur' },
            { id: 102, nombre: 'Avenida 33 / CC Unicentro' },
            { id: 103, nombre: 'Parque de Laureles' },
            { id: 104, nombre: 'Estadio / Av. Colombia' }
        ]
    },
    {
        id: 'R02',
        nombre: 'Envigado - Sabaneta Express',
        frecuenciaMinutos: 20, // Cada 20 minutos (simulación)
        paradas: [
            { id: 201, nombre: 'Estación Envigado (Metro)' },
            { id: 202, nombre: 'Parque de Envigado' },
            { id: 203, nombre: 'Mayorista / Itagüí' },
            { id: 204, nombre: 'Parque de Sabaneta' }
        ]
    },
    {
        id: 'R03',
        nombre: 'Caldas - Centro',
        frecuenciaMinutos: 30, // Cada 30 minutos (simulación)
        paradas: [
            { id: 301, nombre: 'Parque de Caldas' },
            { id: 302, nombre: 'Estación La Estrella' },
            { id: 303, nombre: 'Avenida Regional' },
            { id: 304, nombre: 'Centro - Carrera 45' }
        ]
    }
];

// Inicialización del simulador
document.addEventListener('DOMContentLoaded', () => {
    // Se instancia el motor de la aplicación SimuladorETA con los datos simulados
    new SimuladorETA(datosRutasSimuladas);
});