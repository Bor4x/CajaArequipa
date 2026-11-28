class GestorBilletera {
    constructor() {
        this.colaLlegadas = new ColaTransacciones();
        this.colaOffline = new ColaTransacciones();
        this.pilaReversas = new PilaReversas();
        this.arbolBST = new ArbolBST();
        this.grafo = new GrafoAgencias();
        this.estaOnline = true;
        
        this.inicializarRed();
        this.cargarEstado(); 
    }

    inicializarRed() {
        this.grafo.agregarAgencia("S", "Servidor Central");
        this.grafo.agregarAgencia("T", "Agencia Trujillo");
        this.grafo.agregarAgencia("E", "Agencia La Esperanza");
        this.grafo.agregarAgencia("H", "Agencia Huanchaco");
        this.grafo.agregarAgencia("C", "Agente Corresponsal");
        this.grafo.agregarAgencia("L", "Agencia Laredo");
        this.grafo.agregarAgencia("O", "Agencia Rural");

        this.grafo.agregarEnlace("S", "T", 20);
        this.grafo.agregarEnlace("S", "E", 45);
        this.grafo.agregarEnlace("T", "E", 15);
        this.grafo.agregarEnlace("T", "H", 25);
        this.grafo.agregarEnlace("T", "L", 30);
        this.grafo.agregarEnlace("T", "O", 70);
        this.grafo.agregarEnlace("L", "O", 40);
        this.grafo.agregarEnlace("H", "C", 35);
        this.grafo.agregarEnlace("E", "C", 20);
    }

    guardarEstado() {
        const estado = {
            cola: this.colaLlegadas.obtenerTodos(),
            pila: this.pilaReversas.obtenerTodos(),
            arbol: this.arbolBST.inOrden(),
            online: this.estaOnline
        };
        sessionStorage.setItem('cajaArequipaData', JSON.stringify(estado));
    }

    cargarEstado() {
        const data = sessionStorage.getItem('cajaArequipaData');
        if (data) {
            const estado = JSON.parse(data);
            this.estaOnline = estado.online;
            
            // 1. Reconstruir la Cola
            estado.cola.forEach(tx => {
                let nuevaTx = new Transaccion(tx.codigoOperacion, tx.numeroOrigen, tx.numeroDestino, tx.entidadDestino, tx.monto);
                nuevaTx.estado = tx.estado;
                this.colaLlegadas.enqueue(nuevaTx);
            });

            // 2. Reconstruir la Pila (invertir porque obtenerTodos devuelve de arriba a abajo)
            let pilaTemp = estado.pila.reverse(); 
            pilaTemp.forEach(tx => {
                let nuevaTx = new Transaccion(tx.codigoOperacion, tx.numeroOrigen, tx.numeroDestino, tx.entidadDestino, tx.monto);
                nuevaTx.estado = tx.estado;
                this.pilaReversas.push(nuevaTx);
            });

            // 3. Reconstruir el Árbol
            estado.arbol.forEach(tx => {
                let nuevaTx = new Transaccion(tx.codigoOperacion, tx.numeroOrigen, tx.numeroDestino, tx.entidadDestino, tx.monto);
                nuevaTx.estado = tx.estado;
                this.arbolBST.insertar(nuevaTx);
            });
        }
    }

    registrarTransaccion(tx) {
        if (this.estaOnline) {
            this.colaLlegadas.enqueue(tx);
            this.guardarEstado();
            return `Operación ${tx.codigoOperacion} encolada.`;
        } else {
            tx.estado = "Offline";
            this.colaOffline.enqueue(tx);
            this.guardarEstado();
            return `Operación ${tx.codigoOperacion} guardada offline.`;
        }
    }

    procesarSiguiente() {
        const tx = this.colaLlegadas.dequeue();
        if (!tx) return null;
        tx.estado = "Confirmada";
        this.pilaReversas.push(tx);
        this.arbolBST.insertar(tx); // Insertar en el árbol
        this.guardarEstado(); // Guardar en la memoria
        return tx;
    }

    revertirUltimo() {
        const tx = this.pilaReversas.pop();
        if (!tx) return null;
        tx.estado = "Revertida";
        this.guardarEstado();
        return tx;
    }

    sincronizarOffline() {
        if (this.colaOffline.contador === 0) return "No hay pendientes.";
        let cant = 0;
        while (this.colaOffline.frente) {
            const tx = this.colaOffline.dequeue();
            tx.estado = "En Cola";
            this.colaLlegadas.enqueue(tx);
            cant++;
        }
        this.guardarEstado();
        return `Se sincronizaron ${cant} operaciones.`;
    }
}

const gestor = new GestorBilletera();