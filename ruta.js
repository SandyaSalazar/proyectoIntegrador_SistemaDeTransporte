class Ruta {
    /**
     * @param {string} id - Identificador de la ruta (ej: 'R01').
     * @param {string} nombre - Nombre de la ruta (ej: 'Circular Sur').
     * @param {number} frecuenciaMinutos - Tiempo promedio entre buses (simulación de frecuencia).
     * @param {Parada[]} paradas - Array de objetos Parada.
     */
    constructor(id, nombre, frecuenciaMinutos, paradas) {
        this.id = id;
        this.nombre = nombre;
        this.frecuenciaMinutos = frecuenciaMinutos;
        this.paradas = paradas;
    }
    calcularProximoPaso(paradaId) {
        // En un sistema real, se usaría la posición GPS.
        // Aquí simulamos el cálculo basado en la frecuencia.

        const ahora = new Date();
        const horaActualMs = ahora.getTime();

        // 1. Calcular la frecuencia en milisegundos
        const frecuenciaMs = this.frecuenciaMinutos * 60 * 1000;

        // 2. Determinar el tiempo base (simulamos que el bus salió de la terminal a la medianoche)
        // Esto crea un ciclo repetitivo de frecuencias a lo largo del día.
        const tiempoDesdeMedianocheMs = ahora.getHours() * 3600000 + ahora.getMinutes() * 60000 + ahora.getSeconds() * 1000;

        // 3. Determinar cuándo fue el último paso simulado
        const ultimoPasoMs = tiempoDesdeMedianocheMs - (tiempoDesdeMedianocheMs % frecuenciaMs);

        // 4. Determinar cuándo será el próximo paso simulado
        let proximoPasoMs = ultimoPasoMs + frecuenciaMs;

        // 5. Si el próximo paso ya pasó, sumar otra frecuencia (esto debería ser raro, pero es un seguro)
        // En una simulación simple, el 'próximo paso' es el siguiente múltiplo de la frecuencia.
        // Usamos una pequeña corrección:
        if (proximoPasoMs < tiempoDesdeMedianocheMs) {
            proximoPasoMs += frecuenciaMs;
        }

        // 6. Convertir el tiempo de milisegundos a un objeto Date (del día de hoy)
        const proximoPasoFecha = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
        proximoPasoFecha.setMilliseconds(proximoPasoFecha.getMilliseconds() + proximoPasoMs);

        // 7. Cálculo del tiempo de espera (Minutos restantes)
        const diferenciaMs = proximoPasoFecha.getTime() - horaActualMs;
        const minutosRestantes = Math.ceil(diferenciaMs / 60000);

        // 8. Formato de salida (HH:MM)
        const hora = proximoPasoFecha.getHours().toString().padStart(2, '0');
        const minuto = proximoPasoFecha.getMinutes().toString().padStart(2, '0');
        const etaTiempo = `${hora}:${minuto}`;

        return { etaTiempo, minutosRestantes };
    }
}