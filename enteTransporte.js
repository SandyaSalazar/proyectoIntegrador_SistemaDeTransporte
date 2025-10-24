class EnteTransporte {
    constructor(id, nombre) {
        this._id = id; // Encapsulamiento con _
        this._nombre = nombre;
    }

    get id() {
        return this._id;
    }

    get nombre() {
        return this._nombre;
    }

    // Método polimórfico base (será sobrescrito)
    obtenerDescripcion() {
        return `Ente: ${this.nombre} (ID: ${this.id})`;
    }
}
