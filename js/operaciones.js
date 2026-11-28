function mostrarAlerta(msg, tipo) {
    const container = document.getElementById('toastContainer');
    const toastId = 'toast-' + Date.now();
    const icono = tipo === 'success' ? 'check-circle-fill' : (tipo === 'warning' ? 'exclamation-triangle-fill' : 'info-circle-fill');
    const color = tipo === 'success' ? 'text-success' : (tipo === 'warning' ? 'text-warning' : 'text-info');

    const html = `
        <div id="${toastId}" class="toast align-items-center border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center">
                    <i class="bi bi-${icono} ${color} fs-5 me-2"></i>
                    <span>${msg}</span>
                </div>
                <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', html);
    const toastElement = document.getElementById(toastId);
    // Verificamos que bootstrap esté cargado antes de intentar mostrar el toast
    if (typeof bootstrap !== 'undefined') {
        const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
        toast.show();
    }
    
    toastElement.addEventListener('hidden.bs.toast', () => toastElement.remove());
}

function actualizarUI() {
    const cntCola = document.getElementById('cntCola');
    const cntOffline = document.getElementById('cntOffline');
    const cntPila = document.getElementById('cntPila');
    const tbody = document.getElementById('tablaCola');
    
    if(!cntCola || !tbody) return; // Validación de seguridad

    cntCola.innerText = gestor.colaLlegadas.contador;
    cntOffline.innerText = gestor.colaOffline.contador;
    cntPila.innerText = gestor.pilaReversas.contador;

    tbody.innerHTML = '';
    const txs = gestor.colaLlegadas.obtenerTodos();
    
    if (txs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">No hay operaciones en cola</td></tr>';
    } else {
        txs.forEach((tx, i) => {
            tbody.innerHTML += `<tr>
                <td>${i+1}</td>
                <td><strong>${tx.codigoOperacion}</strong></td>
                <td>${tx.entidadDestino}</td>
                <td>S/ ${tx.monto}</td>
                <td><span class="badge bg-warning text-dark">${tx.estado}</span></td>
            </tr>`;
        });
    }
}

function registrar() {
    const codigo = document.getElementById('codigo').value;
    const origen = document.getElementById('origen').value;
    const destino = document.getElementById('destino').value;
    const entidad = document.getElementById('entidad').value;
    const monto = parseFloat(document.getElementById('monto').value);

    if (!codigo || !origen || !destino || !entidad || isNaN(monto) || monto <= 0) {
        mostrarAlerta("Todos los campos son obligatorios y el monto debe ser mayor a 0.", "danger");
        return;
    }

    const tx = new Transaccion(codigo, origen, destino, entidad, monto);
    const msg = gestor.registrarTransaccion(tx);
    mostrarAlerta(msg, "success");
    
    // Limpiar formulario
    document.getElementById('codigo').value = '';
    document.getElementById('origen').value = '';
    document.getElementById('destino').value = '';
    document.getElementById('entidad').value = '';
    document.getElementById('monto').value = '';
    
    actualizarUI();
}

function simularPico() {
    const entidades = ["Yape", "Plin", "Caja Arequipa", "BCP"];
    for (let i = 0; i < 15; i++) {
        const tx = new Transaccion(
            `OP-${Date.now().toString().slice(-5)}-${i}`, 
            `CTA-${Math.floor(Math.random()*900+100)}`, 
            `CTA-${Math.floor(Math.random()*900+100)}`, 
            entidades[Math.floor(Math.random()*4)], 
            (Math.random()*500+10).toFixed(2)
        );
        gestor.registrarTransaccion(tx);
    }
    mostrarAlerta("Se generaron 15 transacciones correctamente.", "success");
    actualizarUI();
}

function procesar() {
    const tx = gestor.procesarSiguiente();
    if (!tx) {
        mostrarAlerta("La cola de llegadas está vacía.", "info");
    } else {
        mostrarAlerta(`Operación ${tx.codigoOperacion} procesada con éxito.`, "success");
    }
    actualizarUI();
}

function revertir() {
    const tx = gestor.revertirUltimo();
    if (!tx) {
        mostrarAlerta("No hay operaciones en la pila para revertir.", "info");
    } else {
        mostrarAlerta(`Operación ${tx.codigoOperacion} revertida correctamente.`, "warning");
    }
    actualizarUI();
}

function cambiarConexion(online) {
    gestor.estaOnline = online;
    const lbl = document.getElementById('lblConexion');
    if (online) {
        lbl.innerHTML = "🌐 ONLINE";
        lbl.className = "form-check-label fw-bold text-success";
        const msg = gestor.sincronizarOffline();
        mostrarAlerta(`Conexión restaurada. ${msg}`, "success");
    } else {
        lbl.innerHTML = "🔌 OFFLINE";
        lbl.className = "form-check-label fw-bold text-danger";
        mostrarAlerta("Modo Offline activado. Las operaciones se guardarán localmente.", "warning");
    }
    actualizarUI();
}

// Iniciar la interfaz al cargar
document.addEventListener('DOMContentLoaded', actualizarUI);