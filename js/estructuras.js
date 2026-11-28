// --- Nodos Básicos ---
class NodoTransaccion {
    constructor(dato) {
        this.dato = dato;
        this.siguiente = null;
    }
}

class NodoBST {
    constructor(dato) {
        this.dato = dato;
        this.izquierdo = null;
        this.derecho = null;
    }
}

// --- COLA FIFO ---
class ColaTransacciones {
    constructor() {
        this.frente = null;
        this.final = null;
        this.contador = 0;
    }
    enqueue(tx) {
        const nuevo = new NodoTransaccion(tx);
        if (!this.frente) {
            this.frente = nuevo;
            this.final = nuevo;
        } else {
            this.final.siguiente = nuevo;
            this.final = nuevo;
        }
        this.contador++;
    }
    dequeue() {
        if (!this.frente) return null;
        const tx = this.frente.dato;
        this.frente = this.frente.siguiente;
        if (!this.frente) this.final = null;
        this.contador--;
        return tx;
    }
    obtenerTodos() {
        let lista = [];
        let actual = this.frente;
        while (actual) {
            lista.push(actual.dato);
            actual = actual.siguiente;
        }
        return lista;
    }
}

// --- PILA LIFO ---
class PilaReversas {
    constructor() {
        this.tope = null;
        this.contador = 0;
    }
    push(tx) {
        const nuevo = new NodoTransaccion(tx);
        nuevo.siguiente = this.tope;
        this.tope = nuevo;
        this.contador++;
    }
    pop() {
        if (!this.tope) return null;
        const tx = this.tope.dato;
        this.tope = this.tope.siguiente;
        this.contador--;
        return tx;
    }
    obtenerTodos() {
        let lista = [];
        let actual = this.tope;
        while (actual) {
            lista.push(actual.dato);
            actual = actual.siguiente;
        }
        return lista;
    }
}

// --- ÁRBOL BST ---
class ArbolBST {
    constructor() {
        this.raiz = null;
        this.totalNodos = 0;
    }
    insertar(tx) {
        const nuevo = new NodoBST(tx);
        if (!this.raiz) {
            this.raiz = nuevo;
            this.totalNodos++;
            return;
        }
        let actual = this.raiz;
        while (true) {
            if (tx.codigoOperacion.toLowerCase() < actual.dato.codigoOperacion.toLowerCase()) {
                if (!actual.izquierdo) {
                    actual.izquierdo = nuevo;
                    this.totalNodos++;
                    break;
                }
                actual = actual.izquierdo;
            } else if (tx.codigoOperacion.toLowerCase() > actual.dato.codigoOperacion.toLowerCase()) {
                if (!actual.derecho) {
                    actual.derecho = nuevo;
                    this.totalNodos++;
                    break;
                }
                actual = actual.derecho;
            } else {
                break; // Código duplicado
            }
        }
    }
    buscar(codigo) {
        let actual = this.raiz;
        let pasos = 0;
        while (actual) {
            pasos++;
            if (codigo.toLowerCase() === actual.dato.codigoOperacion.toLowerCase()) {
                return { tx: actual.dato, pasos: pasos };
            }
            if (codigo.toLowerCase() < actual.dato.codigoOperacion.toLowerCase()) {
                actual = actual.izquierdo;
            } else {
                actual = actual.derecho;
            }
        }
        return { tx: null, pasos: pasos };
    }
    inOrden() {
        let resultado = [];
        const recorrer = (nodo) => {
            if (!nodo) return;
            recorrer(nodo.izquierdo);
            resultado.push(nodo.dato);
            recorrer(nodo.derecho);
        };
        recorrer(this.raiz);
        return resultado;
    }
}

// --- GRAFO Y DIJKSTRA ---
class GrafoAgencias {
    constructor() {
        this.vertices = [];
    }
    agregarAgencia(id, nombre) {
        if (!this.vertices.find(a => a.id === id)) {
            this.vertices.push(new Agencia(id, nombre));
        }
    }
    agregarEnlace(origenId, destinoId, latencia) {
        const origen = this.vertices.find(a => a.id === origenId);
        const destino = this.vertices.find(a => a.id === destinoId);
        if (!origen || !destino) return;

        // Origen -> Destino
        let nuevaAristaO = new AristaAgencia(destinoId, latencia);
        nuevaAristaO.siguiente = origen.adyacentes;
        origen.adyacentes = nuevaAristaO;

        // Destino -> Origen (No dirigido)
        let nuevaAristaD = new AristaAgencia(origenId, latencia);
        nuevaAristaD.siguiente = destino.adyacentes;
        destino.adyacentes = nuevaAristaD;
    }
    cambiarEstadoEnlace(id1, id2, estado) {
        const cambiar = (origenId, destinoId) => {
            const ag = this.vertices.find(a => a.id === origenId);
            if (!ag) return;
            let arista = ag.adyacentes;
            while (arista) {
                if (arista.agenciaDestino === destinoId) arista.activa = estado;
                arista = arista.siguiente;
            }
        };
        cambiar(id1, id2);
        cambiar(id2, id1);
    }
    dijkstra(inicioId, finId) {
        let distancias = {};
        let anteriores = {};
        let visitados = new Set();

        this.vertices.forEach(v => distancias[v.id] = Infinity);
        distancias[inicioId] = 0;

        while (visitados.size < this.vertices.length) {
            let actualId = null;
            let minDist = Infinity;

            for (let v of this.vertices) {
                if (!visitados.has(v.id) && distancias[v.id] < minDist) {
                    minDist = distancias[v.id];
                    actualId = v.id;
                }
            }

            if (actualId === null || actualId === finId) break;
            visitados.add(actualId);

            let agencia = this.vertices.find(v => v.id === actualId);
            let arista = agencia.adyacentes;

            while (arista) {
                if (arista.activa) {
                    let nuevaDist = distancias[actualId] + arista.latenciaMs;
                    if (nuevaDist < distancias[arista.agenciaDestino]) {
                        distancias[arista.agenciaDestino] = nuevaDist;
                        anteriores[arista.agenciaDestino] = actualId;
                    }
                }
                arista = arista.siguiente;
            }
        }

        if (distancias[finId] === Infinity) return { camino: [], latencia: 0 };

        let camino = [];
        let paso = finId;
        while (paso !== inicioId) {
            camino.unshift(paso);
            paso = anteriores[paso];
        }
        camino.unshift(inicioId);

        return { camino, latencia: distancias[finId] };
    }
}