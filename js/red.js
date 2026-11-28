// Mapeo de nombres para que el usuario entienda
const nombresAgencias = {
    "S": "Servidor Central",
    "T": "Trujillo",
    "E": "La Esperanza",
    "H": "Huanchaco",
    "C": "Agente Corresponsal",
    "L": "Laredo",
    "O": "Rural"
};

function cargarEnlaces() {
    const contenedor = document.getElementById('listaEnlaces');
    if (!contenedor) return;
    
    contenedor.innerHTML = '';
    const visitados = new Set();

    // Recorremos los vértices del grafo
    gestor.grafo.vertices.forEach(ag => {
        let arista = ag.adyacentes;
        while (arista) {
            // Evitar mostrar el mismo enlace dos veces (A-B y B-A)
            const key = ag.id < arista.agenciaDestino ? `${ag.id}-${arista.agenciaDestino}` : `${arista.agenciaDestino}-${ag.id}`;
            
            if (!visitados.has(key)) {
                visitados.add(key);
                const nombreOrigen = nombresAgencias[ag.id] || ag.id;
                const nombreDestino = nombresAgencias[arista.agenciaDestino] || arista.agenciaDestino;
                
                contenedor.innerHTML += `
                    <div class="list-group-item d-flex justify-content-between align-items-center py-3">
                        <div>
                            <div class="fw-bold">${ag.id} (${nombreOrigen}) ↔ ${arista.agenciaDestino} (${nombreDestino})</div>
                            <small class="text-muted">Latencia: ${arista.latenciaMs} ms</small>
                        </div>
                        <button class="btn btn-sm ${arista.activa ? 'btn-outline-success' : 'btn-danger'} w-auto px-3" 
                            onclick="toggleEnlace('${ag.id}', '${arista.agenciaDestino}', ${arista.activa})">
                            ${arista.activa ? '<i class="bi bi-check-circle"></i> Activo' : '<i class="bi bi-x-circle"></i> Caído'}
                        </button>
                    </div>`;
            }
            arista = arista.siguiente;
        }
    });
}

function toggleEnlace(origen, destino, estadoActual) {
    // Cambiamos el estado en el grafo
    gestor.grafo.cambiarEstadoEnlace(origen, destino, !estadoActual);
    
    // Limpiamos el resultado anterior y recargamos la lista
    document.getElementById('resultadoRuta').innerHTML = `<i class="bi bi-signpost-split text-muted mb-3" style="font-size: 4rem; opacity: 0.3;"></i><p class="text-muted">Presiona el botón inferior para calcular la ruta.</p>`;
    cargarEnlaces();
}

function reiniciarRed() {
    // Recorremos todos los vértices y ponemos todos los enlaces activos
    gestor.grafo.vertices.forEach(ag => {
        let arista = ag.adyacentes;
        while (arista) {
            arista.activa = true;
            arista = arista.siguiente;
        }
    });
    document.getElementById('resultadoRuta').innerHTML = `<i class="bi bi-signpost-split text-muted mb-3" style="font-size: 4rem; opacity: 0.3;"></i><p class="text-muted">Presiona el botón inferior para calcular la ruta.</p>`;
    cargarEnlaces();
}

function calcularRuta() {
    // Algoritmo de Dijkstra desde C (Corresponsal) a S (Servidor)
    const res = gestor.grafo.dijkstra("C", "S");
    const div = document.getElementById('resultadoRuta');
    
    if (res.camino.length === 0) {
        div.innerHTML = `<div class="alert alert-danger w-100 text-center">
            <i class="bi bi-exclamation-octagon fs-2 d-block mb-2"></i>
            <h5 class="fw-bold">Red Incomunicada</h5>
            <p class="mb-0">No existe ninguna ruta disponible desde el Agente (C) hacia el Servidor (S) con los enlaces actuales.</p>
        </div>`;
    } else {
        // Creamos un diseño visual de la ruta paso a paso
        let pasosHtml = '';
        res.camino.forEach((nodo, index) => {
            const nombre = nombresAgencias[nodo] || nodo;
            pasosHtml += `<div class="badge bg-dark fs-6 p-2 mb-1">${nodo} - ${nombre}</div>`;
            if (index < res.camino.length - 1) {
                pasosHtml += `<i class="bi bi-arrow-down text-danger fs-4 d-block mx-auto my-1"></i>`;
            }
        });

        div.innerHTML = `
            <div class="w-100">
                <div class="alert alert-success text-center border-success shadow-sm mb-3">
                    <h6 class="fw-bold mb-1"><i class="bi bi-check-circle-fill"></i> Ruta Óptima Encontrada</h6>
                    <h3 class="mb-0 fw-bold text-success">${res.latencia} ms</h3>
                    <small class="text-muted">Latencia total del trayecto</small>
                </div>
                <div class="text-center p-3 bg-light rounded border">
                    <p class="text-muted small fw-bold mb-2">TRAYECTO DE RED:</p>
                    <div class="d-flex flex-column align-items-center">
                        ${pasosHtml}
                    </div>
                </div>
            </div>
        `;
    }
}

// Inicializar la lista de enlaces cuando cargue la página
document.addEventListener('DOMContentLoaded', cargarEnlaces);