// --- js/consultas.js ---

function actualizarHistorial() {
    const tbody = document.getElementById('tablaHistorial');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    // Obtenemos los datos directamente de la estructura del árbol
    const txs = gestor.arbolBST.inOrden();
    
    if (txs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Árbol vacío. Procesa operaciones primero.</td></tr>';
    } else {
        txs.forEach(tx => {
            tbody.innerHTML += `<tr>
                <td>${tx.codigoOperacion}</td>
                <td>${tx.entidadDestino}</td>
                <td>S/ ${tx.monto}</td>
                <td><span class="badge bg-secondary">${tx.estado}</span></td>
            </tr>`;
        });
    }
}

function buscar() {
    const codigo = document.getElementById('buscarCodigo').value.trim();
    if (!codigo) return;
    
    const res = gestor.arbolBST.buscar(codigo);
    const div = document.getElementById('resultadoBusqueda');
    
    if (res.tx) {
        div.innerHTML = `<div class="alert alert-success">
            <h6 class="fw-bold">✅ Transacción Encontrada</h6>
            <p class="mb-1">Código: ${res.tx.codigoOperacion}</p>
            <p class="mb-1">Destino: ${res.tx.entidadDestino}</p>
            <p class="mb-1">Monto: S/ ${res.tx.monto}</p>
            <p class="mb-1">Estado: ${res.tx.estado}</p>
            <hr>
            <small class="text-muted">Nodos visitados: <strong>${res.pasos}</strong> (Complejidad O(log N))</small>
        </div>`;
    } else {
        div.innerHTML = `<div class="alert alert-warning">
            ❌ Transacción no encontrada.<br>
            <small class="text-muted">Nodos visitados: <strong>${res.pasos}</strong></small>
        </div>`;
    }
}

// Inicializar la tabla cuando cargue la página
document.addEventListener('DOMContentLoaded', actualizarHistorial);