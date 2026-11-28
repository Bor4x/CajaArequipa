class Transaccion {
    constructor(codigo, origen, destino, entidad, monto) {
        this.codigoOperacion = codigo;
        this.numeroOrigen = origen;
        this.numeroDestino = destino;
        this.entidadDestino = entidad;
        this.monto = monto;
        this.fechaHora = new Date();
        this.idAgencia = "C";
        this.estado = "En Cola";
    }
}

class Agencia {
    constructor(id, nombre, esRural = false) {
        this.id = id;
        this.nombre = nombre;
        this.esRural = esRural;
        this.activa = true;
        this.adyacentes = null; // Puntero al primer Arista (Lista enlazada)
    }
}

class AristaAgencia {
    constructor(agenciaDestino, latenciaMs, activa = true) {
        this.agenciaDestino = agenciaDestino;
        this.latenciaMs = latenciaMs;
        this.activa = activa;
        this.siguiente = null; // Puntero al siguiente Arista
    }
}