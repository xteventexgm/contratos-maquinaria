import './style.css';
import { ApiModel } from './models/api';
import { AlquilerController } from './controllers/alquilerController';


let isAdmin = false;
const btnAdmin = document.getElementById('btn-admin');
const iconoAdmin = document.getElementById('icono-admin');
const textoAdmin = document.getElementById('texto-admin');

function actualizarPermisosUI() {
    const inputsAdmin = document.querySelectorAll('.admin-input');
    inputsAdmin.forEach(input => {
        (input as HTMLInputElement).disabled = !isAdmin;
        if (!isAdmin) input.classList.add('opacity-70');
        else input.classList.remove('opacity-70');
    });

    const botonesAccion = document.querySelectorAll('.btn-admin-accion');
    botonesAccion.forEach(btn => {
        (btn as HTMLButtonElement).disabled = !isAdmin;
        if (!isAdmin) btn.classList.add('opacity-50', 'cursor-not-allowed');
        else btn.classList.remove('opacity-50', 'cursor-not-allowed');
    });
}

btnAdmin?.addEventListener('click', () => {
    if (isAdmin) {
        isAdmin = false;
        if(iconoAdmin) iconoAdmin.innerText = "🔒";
        if(textoAdmin) textoAdmin.innerText = "Modo Admin";
        btnAdmin.classList.replace('bg-green-600', 'bg-indigo-700');
        btnAdmin.classList.replace('hover:bg-green-700', 'hover:bg-indigo-600');
    } else {
        const pass = prompt("Ingrese la contraseña de administrador:");
        if (pass === "admin123") {
            isAdmin = true;
            if(iconoAdmin) iconoAdmin.innerText = "🔓";
            if(textoAdmin) textoAdmin.innerText = "Admin Activo";
            btnAdmin.classList.replace('bg-indigo-700', 'bg-green-600');
            btnAdmin.classList.replace('hover:bg-indigo-600', 'hover:bg-green-700');
        } else if (pass !== null) {
            alert("❌ Contraseña incorrecta.");
        }
    }
    actualizarPermisosUI();
});

let catalogoVehiculos: any[] = [];
let catalogoEquipos: any[] = [];

async function cargarCatalogo() {
    try {
        catalogoVehiculos = await ApiModel.obtenerVehiculos();
        catalogoEquipos = await ApiModel.obtenerEquipos();

        const listaVehiculosCat = document.getElementById('lista-vehiculos-catalogo');
        const listaEquiposCat = document.getElementById('lista-equipos-catalogo');
        const listaVehiculosAdmin = document.getElementById('lista-vehiculos-admin');
        const listaEquiposAdmin = document.getElementById('lista-equipos-admin');

        if(listaVehiculosCat) listaVehiculosCat.innerHTML = '';
        if(listaEquiposCat) listaEquiposCat.innerHTML = '';
        if(listaVehiculosAdmin) listaVehiculosAdmin.innerHTML = '';
        if(listaEquiposAdmin) listaEquiposAdmin.innerHTML = '';

        catalogoVehiculos.forEach(v => {
            const estadoBadge = `<span class="px-2 py-1 text-xs rounded-full font-semibold ${v.estado === 'Disponible' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">${v.estado}</span>`;
            const rowBase = `<td class="p-3 border-b">${v.placa}</td><td class="p-3 border-b">${v.tipovehiculo}</td><td class="p-3 border-b font-mono">${v.capacidadmaximakg} kg</td><td class="p-3 border-b font-mono">${v.capacidadvolumenm3} m³</td><td class="p-3 border-b">${estadoBadge}</td>`;
            
            if(listaVehiculosCat) listaVehiculosCat.innerHTML += `<tr class="hover:bg-gray-50">${rowBase}</tr>`;
            if(listaVehiculosAdmin) listaVehiculosAdmin.innerHTML += `<tr class="hover:bg-gray-50">${rowBase}<td class="p-3 border-b"><div class="flex justify-center gap-2"><button onclick="editarVehiculo('${v.idvehiculo}')" class="btn-admin-accion bg-amber-500 text-white px-3 py-1 rounded shadow text-xs font-semibold hover:bg-amber-600 transition" ${v.estado !== 'Disponible' ? 'disabled' : ''}>✏️ Editar</button><button onclick="eliminarVehiculo('${v.idvehiculo}')" class="btn-admin-accion bg-red-500 text-white px-3 py-1 rounded shadow text-xs font-semibold hover:bg-red-600 transition" ${v.estado !== 'Disponible' ? 'disabled' : ''}>🗑️ Eliminar</button></div></td></tr>`;
        });

        catalogoEquipos.forEach(e => {
            const estadoBadge = `<span class="px-2 py-1 text-xs rounded-full font-semibold ${e.estado === 'Disponible' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${e.estado}</span>`;
            const rowBase = `<td class="p-3 border-b font-semibold text-indigo-700">${e.nombre}</td><td class="p-3 border-b">${e.tipo}</td><td class="p-3 border-b font-mono">${e.pesokg} kg</td><td class="p-3 border-b font-mono">${e.volumenm3} m³</td><td class="p-3 border-b font-mono font-bold text-gray-700">${e.potenciakw} KW</td><td class="p-3 border-b font-mono text-green-600">$${e.costoalquilerdiario}</td><td class="p-3 border-b">${estadoBadge}</td>`;
            
            if(listaEquiposCat) listaEquiposCat.innerHTML += `<tr class="hover:bg-gray-50">${rowBase}</tr>`;
            if(listaEquiposAdmin) listaEquiposAdmin.innerHTML += `<tr class="hover:bg-gray-50">${rowBase}<td class="p-3 border-b"><div class="flex justify-center gap-2"><button onclick="editarEquipo('${e.idequipo}')" class="btn-admin-accion bg-amber-500 text-white px-3 py-1 rounded shadow text-xs font-semibold hover:bg-amber-600 transition" ${e.estado !== 'Disponible' ? 'disabled' : ''}>✏️ Editar</button><button onclick="eliminarEquipo('${e.idequipo}')" class="btn-admin-accion bg-red-500 text-white px-3 py-1 rounded shadow text-xs font-semibold hover:bg-red-600 transition" ${e.estado !== 'Disponible' ? 'disabled' : ''}>🗑️ Eliminar</button></div></td></tr>`;
        });
        actualizarPermisosUI();
    } catch (error) { console.error("Error cargando el catálogo:", error); }
}


const formVehiculo = document.getElementById('form-vehiculo');
formVehiculo?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const id = (document.getElementById('v-id') as HTMLInputElement).value;
    const payload = {
        idvehiculo: id || `VEH-${Date.now()}`,
        placa: (document.getElementById('v-placa') as HTMLInputElement).value,
        tipovehiculo: (document.getElementById('v-tipo') as HTMLSelectElement).value,
        capacidadmaximakg: Number((document.getElementById('v-peso') as HTMLInputElement).value),
        capacidadvolumenm3: Number((document.getElementById('v-volumen') as HTMLInputElement).value)
    };
    try {
        if (id) await ApiModel.actualizarVehiculo(id, payload);
        else await ApiModel.registrarVehiculo(payload);
        (formVehiculo as HTMLFormElement).reset();
        (document.getElementById('v-id') as HTMLInputElement).value = '';
        await cargarCatalogo(); await prepararFormularioAlquiler();
        alert("✅ Vehículo guardado exitosamente.");
    } catch (error) { alert("❌ Error al guardar vehículo."); }
});

const formEquipo = document.getElementById('form-equipo');
formEquipo?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const id = (document.getElementById('e-id') as HTMLInputElement).value;
    const payload = {
        idequipo: id || `EQP-${Date.now()}`,
        nombre: (document.getElementById('e-nombre') as HTMLInputElement).value,
        tipo: (document.getElementById('e-tipo') as HTMLSelectElement).value,
        pesokg: Number((document.getElementById('e-peso') as HTMLInputElement).value),
        volumenm3: Number((document.getElementById('e-volumen') as HTMLInputElement).value),
        potenciakw: Number((document.getElementById('e-potencia') as HTMLInputElement).value),
        costoalquilerdiario: Number((document.getElementById('e-costo') as HTMLInputElement).value)
    };
    try {
        if (id) await ApiModel.actualizarEquipo(id, payload);
        else await ApiModel.registrarEquipo(payload);
        (formEquipo as HTMLFormElement).reset();
        (document.getElementById('e-id') as HTMLInputElement).value = '';
        await cargarCatalogo(); await prepararFormularioAlquiler();
        alert("✅ Equipo guardado exitosamente.");
    } catch (error) { alert("❌ Error al guardar equipo."); }
});

(window as any).eliminarVehiculo = async (id: string) => {
    if (!isAdmin) return;
    if(confirm("¿Eliminar este vehículo?")) {
        try { await ApiModel.eliminarVehiculo(id); await cargarCatalogo(); await prepararFormularioAlquiler(); }
        catch (e) { alert("❌ Error: Vehículo en uso o con historial."); }
    }
};

(window as any).editarVehiculo = (id: string) => {
    if (!isAdmin) return;
    const v = catalogoVehiculos.find(x => x.idvehiculo === id);
    if(v) {
        (document.getElementById('v-id') as HTMLInputElement).value = v.idvehiculo;
        (document.getElementById('v-placa') as HTMLInputElement).value = v.placa;
        (document.getElementById('v-tipo') as HTMLSelectElement).value = v.tipovehiculo;
        (document.getElementById('v-peso') as HTMLInputElement).value = v.capacidadmaximakg;
        (document.getElementById('v-volumen') as HTMLInputElement).value = v.capacidadvolumenm3;
        formVehiculo?.scrollIntoView({behavior: 'smooth'});
    }
};

(window as any).eliminarEquipo = async (id: string) => {
    if (!isAdmin) return;
    if(confirm("¿Eliminar este equipo?")) {
        try { await ApiModel.eliminarEquipo(id); await cargarCatalogo(); await prepararFormularioAlquiler(); }
        catch (e) { alert("❌ Error: Equipo en uso o con historial."); }
    }
};

(window as any).editarEquipo = (id: string) => {
    if (!isAdmin) return;
    const e = catalogoEquipos.find(x => x.idequipo === id);
    if(e) {
        (document.getElementById('e-id') as HTMLInputElement).value = e.idequipo;
        (document.getElementById('e-nombre') as HTMLInputElement).value = e.nombre;
        (document.getElementById('e-tipo') as HTMLSelectElement).value = e.tipo;
        (document.getElementById('e-peso') as HTMLInputElement).value = e.pesokg;
        (document.getElementById('e-volumen') as HTMLInputElement).value = e.volumenm3;
        (document.getElementById('e-potencia') as HTMLInputElement).value = e.potenciakw;
        (document.getElementById('e-costo') as HTMLInputElement).value = e.costoalquilerdiario;
        formEquipo?.scrollIntoView({behavior: 'smooth'});
    }
};

const formCliente = document.getElementById('form-cliente');
let clienteEnEdicion: string | null = null; 

async function cargarClientes() {
    try {
        const clientes = await ApiModel.obtenerClientes();
        const listaClientes = document.getElementById('lista-clientes');
        if(!listaClientes) return;

        listaClientes.innerHTML = '';
        if (clientes.length === 0) {
            listaClientes.innerHTML = '<tr><td colspan="6" class="p-4 text-center text-gray-500">No hay clientes registrados.</td></tr>';
            return;
        }

        clientes.forEach(c => {
            listaClientes.innerHTML += `
                <tr class="hover:bg-gray-50">
                    <td class="p-3 border-b font-mono font-bold text-gray-700">${c.cedula}</td><td class="p-3 border-b">${c.nombres} ${c.apellidos}</td>
                    <td class="p-3 border-b">${c.sexo}</td><td class="p-3 border-b">${c.fechanacimiento}</td><td class="p-3 border-b font-mono text-indigo-600">${c.celular}</td>
                    <td class="p-3 border-b">
                        <div class="flex justify-center gap-3">
                            <button data-cedula="${c.cedula}" class="btn-editar-cli btn-admin-accion flex items-center gap-1 bg-amber-500 text-white px-3 py-1 rounded shadow text-sm font-semibold hover:bg-amber-600 transition">✏️ Editar</button>
                            <button data-cedula="${c.cedula}" class="btn-eliminar-cli btn-admin-accion flex items-center gap-1 bg-red-500 text-white px-3 py-1 rounded shadow text-sm font-semibold hover:bg-red-600 transition">🗑️ Eliminar</button>
                        </div>
                    </td>
                </tr>`;
        });
        actualizarPermisosUI();
    } catch (error) { console.error("Error al cargar clientes:", error); }
}

formCliente?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const payload = {
        cedula: (document.getElementById('cli-cedula') as HTMLInputElement).value.trim(),
        nombres: (document.getElementById('cli-nombres') as HTMLInputElement).value,
        apellidos: (document.getElementById('cli-apellidos') as HTMLInputElement).value,
        sexo: (document.getElementById('cli-sexo') as HTMLSelectElement).value,
        fechaNacimiento: (document.getElementById('cli-nacimiento') as HTMLInputElement).value,
        celular: (document.getElementById('cli-celular') as HTMLInputElement).value
    };

    try {
        if (clienteEnEdicion) await ApiModel.actualizarCliente(clienteEnEdicion, payload);
        else await ApiModel.registrarCliente(payload);
        alert('✅ Cliente guardado.');
        cancelarEdicion(); await cargarClientes();
    } catch (error) { alert('❌ Error: Verifique datos o cédula existente.'); }
});

document.getElementById('lista-clientes')?.addEventListener('click', async (e) => {
    if (!isAdmin) return;
    const target = e.target as HTMLElement;

    if (target.closest('.btn-eliminar-cli')) {
        const cedula = target.closest('.btn-eliminar-cli')?.getAttribute('data-cedula')!;
        if (confirm("¿Eliminar este cliente?")) {
            try { await ApiModel.eliminarCliente(cedula); alert('✅ Eliminado.'); await cargarClientes(); } 
            catch (error) { alert('❌ No se puede eliminar. Tiene historial.'); }
        }
    }

    if (target.closest('.btn-editar-cli')) {
        const cedula = target.closest('.btn-editar-cli')?.getAttribute('data-cedula')!;
        const cliente = await ApiModel.buscarCliente(cedula);
        if (cliente) {
            const inputCedula = document.getElementById('cli-cedula') as HTMLInputElement;
            inputCedula.value = cliente.cedula; inputCedula.readOnly = true; inputCedula.classList.add('bg-gray-200');
            (document.getElementById('cli-nombres') as HTMLInputElement).value = cliente.nombres;
            (document.getElementById('cli-apellidos') as HTMLInputElement).value = cliente.apellidos;
            (document.getElementById('cli-sexo') as HTMLSelectElement).value = cliente.sexo;
            (document.getElementById('cli-nacimiento') as HTMLInputElement).value = cliente.fechanacimiento;
            (document.getElementById('cli-celular') as HTMLInputElement).value = cliente.celular;

            clienteEnEdicion = cliente.cedula;
            document.getElementById('btn-cancelar-edicion')?.classList.remove('hidden');
            formCliente?.scrollIntoView({ behavior: 'smooth' });
        }
    }
});

function cancelarEdicion() {
    clienteEnEdicion = null;
    (formCliente as HTMLFormElement)?.reset();
    const inputCedula = document.getElementById('cli-cedula') as HTMLInputElement;
    if(inputCedula) { inputCedula.readOnly = false; inputCedula.classList.remove('bg-gray-200'); }
    document.getElementById('btn-cancelar-edicion')?.classList.add('hidden');
}
document.getElementById('btn-cancelar-edicion')?.addEventListener('click', cancelarEdicion);


let equiposDisponiblesMemoria: any[] = [];
let vehiculosMemoria: any[] = [];

async function prepararFormularioAlquiler() {
    try {
        const vehiculos = await ApiModel.obtenerVehiculos();
        const equipos = await ApiModel.obtenerEquipos();
        vehiculosMemoria = vehiculos;
        equiposDisponiblesMemoria = equipos.filter((e: any) => e.estado === 'Disponible');
        
        const selectVehiculo = document.getElementById('a-vehiculo');
        const contenedorEquipos = document.getElementById('contenedor-equipos-alquiler');
        
        if(selectVehiculo) {
            selectVehiculo.innerHTML = '<option value="">-- Seleccione un Vehículo --</option>';
            vehiculos.filter((v: any) => v.estado === 'Disponible').forEach((v: any) => { selectVehiculo.innerHTML += `<option value="${v.idvehiculo}">${v.placa} - Max: ${v.capacidadmaximakg}kg</option>`; });
        }

        if(contenedorEquipos) {
            contenedorEquipos.innerHTML = '';
            if (equiposDisponiblesMemoria.length === 0) contenedorEquipos.innerHTML = '<p class="text-sm text-gray-500">No hay equipos disponibles.</p>';
            else {
                equiposDisponiblesMemoria.forEach((e: any) => {
                    contenedorEquipos.innerHTML += `<label class="flex items-center gap-2 bg-white p-2 border rounded cursor-pointer hover:bg-indigo-50"><input type="checkbox" name="equipo-alquiler" value="${e.idequipo}" class="w-4 h-4 text-indigo-600"><span class="text-sm"><strong>${e.nombre}</strong> <br><span class="text-gray-500 text-xs">${e.pesokg} kg | ${e.potenciakw} KW | $${e.costoalquilerdiario}/día</span></span></label>`;
                });
            }
        }
    } catch (error) { console.error("Error al preparar formulario:", error); }
}

document.getElementById('btn-buscar-cliente')?.addEventListener('click', async () => {
    const inputCedula = document.getElementById('c-cedula') as HTMLInputElement;
    if (!inputCedula.value.trim()) return alert("Ingrese cédula.");
    const cliente = await ApiModel.buscarCliente(inputCedula.value.trim());
    if (cliente) {
        (document.getElementById('c-nombres') as HTMLInputElement).value = cliente.nombres;
        (document.getElementById('c-apellidos') as HTMLInputElement).value = cliente.apellidos;
        (document.getElementById('c-sexo') as HTMLSelectElement).value = cliente.sexo;
        (document.getElementById('c-nacimiento') as HTMLInputElement).value = cliente.fechanacimiento;
        (document.getElementById('c-celular') as HTMLInputElement).value = cliente.celular;
    } else { alert("❌ Cliente no registrado."); }
});

document.getElementById('form-alquiler')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectVehiculo = document.getElementById('a-vehiculo') as HTMLSelectElement;
    const vehiculoSeleccionado = vehiculosMemoria.find(v => v.idvehiculo === selectVehiculo.value);
    const idsSeleccionados = Array.from(document.querySelectorAll('input[name="equipo-alquiler"]:checked')).map((cb: any) => cb.value);
    const equiposSeleccionados = equiposDisponiblesMemoria.filter(eq => idsSeleccionados.includes(eq.idequipo));

    if (equiposSeleccionados.length === 0) return alert("Seleccione un equipo.");
    if (!AlquilerController.validarPesoCamion(equiposSeleccionados, vehiculoSeleccionado)) return alert("¡Error! Peso excede capacidad.");

    const fechaInicio = (document.getElementById('a-inicio') as HTMLInputElement).value;
    const fechaFin = (document.getElementById('a-fin') as HTMLInputElement).value;
    const diasAlquiler = AlquilerController.calcularDias(fechaInicio, fechaFin);
    const totales = AlquilerController.calcularTotalesFactura(equiposSeleccionados, diasAlquiler);

    const payload = {
        cedula: (document.getElementById('c-cedula') as HTMLInputElement).value,
        nombres: (document.getElementById('c-nombres') as HTMLInputElement).value,
        apellidos: (document.getElementById('c-apellidos') as HTMLInputElement).value,
        sexo: (document.getElementById('c-sexo') as HTMLSelectElement).value,
        fechaNacimiento: (document.getElementById('c-nacimiento') as HTMLInputElement).value,
        celular: (document.getElementById('c-celular') as HTMLInputElement).value,
        ubicacion: (document.getElementById('a-ubicacion') as HTMLInputElement).value,
        fechaInicio: fechaInicio, fechaFin: fechaFin, idVehiculo: vehiculoSeleccionado.idvehiculo, equiposIds: idsSeleccionados, totalPagar: totales.totalPagar
    };

    try {
        await ApiModel.registrarAlquiler(payload);
        const facRes = document.getElementById('factura-resultado');
        
        if(facRes) {
            const idFactura = `FAC-${Date.now()}`;
            const fechaEmision = new Date().toLocaleDateString();
            
            const listaEquiposHTML = equiposSeleccionados.map((eq: any) => 
                `<li>▪ ${eq.nombre} (${eq.tipo}) - ${eq.potenciakw} KW : $${eq.costoalquilerdiario}/día</li>`
            ).join('');

            facRes.classList.remove('hidden');
            facRes.innerHTML = `
                <div class="flex justify-between items-center mb-4 border-b border-indigo-300 pb-2">
                    <h3 class="text-xl font-bold text-indigo-900">FACTURA DE ALQUILER</h3>
                    <div class="text-right">
                        <p class="text-sm font-bold text-gray-700">IdFactura: <span class="text-indigo-700">${idFactura}</span></p>
                        <p class="text-sm text-gray-500">Fecha Emisión: ${fechaEmision}</p>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                    <div class="bg-white p-3 rounded shadow-sm border border-gray-200">
                        <p class="font-bold text-gray-800 border-b pb-1 mb-2">Datos del Cliente</p>
                        <p><strong>Cédula:</strong> ${payload.cedula}</p>
                        <p><strong>Nombre:</strong> ${payload.nombres} ${payload.apellidos}</p>
                        <p><strong>Celular:</strong> ${payload.celular}</p>
                    </div>
                    <div class="bg-white p-3 rounded shadow-sm border border-gray-200">
                        <p class="font-bold text-gray-800 border-b pb-1 mb-2">Detalles del Servicio</p>
                        <p><strong>Ubicación:</strong> ${payload.ubicacion}</p>
                        <p><strong>Fechas:</strong> ${payload.fechaInicio} al ${payload.fechaFin} (<span class="font-bold text-indigo-600">${diasAlquiler} días</span>)</p>
                        <p><strong>Transporte:</strong> ${vehiculoSeleccionado.placa} (${vehiculoSeleccionado.tipovehiculo})</p>
                    </div>
                </div>

                <div class="bg-white p-3 rounded shadow-sm border border-gray-200 mb-4">
                    <p class="font-bold text-gray-800 border-b pb-1 mb-2">Equipos Alquilados (TotalEquipos: ${totales.totalEquipos})</p>
                    <ul class="text-sm text-gray-700 space-y-1">
                        ${listaEquiposHTML}
                    </ul>
                </div>

                <div class="bg-indigo-100 p-4 rounded-lg border border-indigo-200 grid grid-cols-2 text-center shadow-sm">
                    <div>
                        <p class="text-xs text-indigo-800 uppercase font-bold tracking-wide">TotalPotencia</p>
                        <p class="text-2xl font-black text-indigo-900">${totales.totalPotencia} KW</p>
                    </div>
                    <div>
                        <p class="text-xs text-green-800 uppercase font-bold tracking-wide">TotalPagar</p>
                        <p class="text-2xl font-black text-green-700">$${totales.totalPagar.toFixed(2)}</p>
                    </div>
                </div>
            `;
        }

        (document.getElementById('form-alquiler') as HTMLFormElement).reset(); 
        await cargarCatalogo(); 
        await prepararFormularioAlquiler(); 
        await cargarDevoluciones(); 
        await cargarClientes();

    } catch (error) { 
        alert("Error al registrar alquiler."); 
    }
});

let alquileresActivosMemoria: any[] = [];

async function cargarDevoluciones() {
    try {
        const alquileres = await ApiModel.obtenerAlquileresActivos();
        alquileresActivosMemoria = alquileres;
        const lista = document.getElementById('lista-alquileres-activos');
        if(!lista) return;
        lista.innerHTML = '';
        if (alquileres.length === 0) return lista.innerHTML = '<tr><td colspan="5" class="p-4 text-center text-gray-500">No hay alquileres.</td></tr>';

        alquileres.forEach(a => {
            lista.innerHTML += `<tr class="hover:bg-gray-50"><td class="p-3 border-b">${a.idalquiler}</td><td class="p-3 border-b">${a.cliente}</td><td class="p-3 border-b text-center font-bold">${a.cantidad_equipos}</td><td class="p-3 border-b text-gray-600">${a.fecha_establecida}</td><td class="p-3 border-b text-center"><button data-id="${a.idalquiler}" class="btn-ver-factura bg-blue-500 text-white px-2 py-1 rounded shadow mr-2">📄</button><button data-id="${a.idalquiler}" data-fecha="${a.fecha_establecida}" class="btn-devolver bg-green-500 text-white px-2 py-1 rounded shadow">↩️</button></td></tr>`;
        });
    } catch (error) { console.error("Error:", error); }
}

document.getElementById('lista-alquileres-activos')?.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement;
    if (target.closest('.btn-ver-factura')) {
        const idAlquiler = target.closest('.btn-ver-factura')?.getAttribute('data-id');
        if (!idAlquiler) return;
        
        try {
            const factura = await ApiModel.obtenerFacturaDetalle(idAlquiler);
            const gen = factura.generales;
            const equipos = factura.equipos;

            const totalPotencia = equipos.reduce((sum: number, eq: any) => sum + Number(eq.potenciakw), 0);
            
            const listaEquiposHTML = equipos.map((eq: any) => 
                `<li>▪ ${eq.nombre} (${eq.tipo}) - ${eq.potenciakw} KW : $${eq.costoalquilerdiario}/día</li>`
            ).join('');

            const visor = document.getElementById('visor-factura');
            const cont = document.getElementById('contenido-visor-factura');
            
            if (visor && cont) {
                visor.classList.remove('hidden');
                cont.innerHTML = `
                    <div class="flex justify-between items-center mb-4 border-b border-indigo-300 pb-2">
                        <h3 class="text-xl font-bold text-indigo-900">FACTURA DE ALQUILER</h3>
                        <div class="text-right">
                            <p class="text-sm font-bold text-gray-700">IdFactura: <span class="text-indigo-700">${gen.idalquiler}</span></p>
                            <p class="text-sm text-gray-500">Fecha Emisión: ${gen.fechaemision}</p>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                        <div class="bg-white p-3 rounded shadow-sm border border-gray-200">
                            <p class="font-bold text-gray-800 border-b pb-1 mb-2">Datos del Cliente</p>
                            <p><strong>Cédula:</strong> ${gen.cedula}</p>
                            <p><strong>Nombre:</strong> ${gen.nombres} ${gen.apellidos}</p>
                            <p><strong>Celular:</strong> ${gen.celular}</p>
                        </div>
                        <div class="bg-white p-3 rounded shadow-sm border border-gray-200">
                            <p class="font-bold text-gray-800 border-b pb-1 mb-2">Detalles del Servicio</p>
                            <p><strong>Ubicación:</strong> ${gen.ubicacionproyecto}</p>
                            <p><strong>Fechas:</strong> ${equipos[0].fechaalquiler} al ${equipos[0].fechaentregaestablecida}</p>
                            <p><strong>Transporte:</strong> ${gen.placa} (${gen.tipovehiculo})</p>
                        </div>
                    </div>

                    <div class="bg-white p-3 rounded shadow-sm border border-gray-200 mb-4">
                        <p class="font-bold text-gray-800 border-b pb-1 mb-2">Equipos Alquilados (TotalEquipos: ${equipos.length})</p>
                        <ul class="text-sm text-gray-700 space-y-1">
                            ${listaEquiposHTML}
                        </ul>
                    </div>

                    <div class="bg-indigo-100 p-4 rounded-lg border border-indigo-200 grid grid-cols-2 text-center shadow-sm">
                        <div>
                            <p class="text-xs text-indigo-800 uppercase font-bold tracking-wide">TotalPotencia</p>
                            <p class="text-2xl font-black text-indigo-900">${totalPotencia} KW</p>
                        </div>
                        <div>
                            <p class="text-xs text-green-800 uppercase font-bold tracking-wide">TotalPagar</p>
                            <p class="text-2xl font-black text-green-700">$${Number(gen.totalpagar).toFixed(2)}</p>
                        </div>
                    </div>
                `;
            }
        } catch (error) {
            alert("Error al cargar los detalles de la factura.");
        }
        return;
    }
    if (target.closest('.btn-devolver')) {
        const btn = target.closest('.btn-devolver')!;
        const dEstablecida = new Date(btn.getAttribute('data-fecha')!);
        const diffMilisegundos = new Date(new Date().toISOString().split('T')[0]).getTime() - dEstablecida.getTime();
        const diasAtraso = Math.floor(diffMilisegundos / 86400000) > 0 ? Math.floor(diffMilisegundos / 86400000) : 0;

        if (confirm(`¿Devolver alquiler?`)) {
            try {
                await ApiModel.devolverMaquinaria(btn.getAttribute('data-id')!);
                if (diasAtraso > 0) alert(`⚠️ Atraso de ${diasAtraso} día(s). Cobro: $${(diasAtraso * 50).toFixed(2)}`);
                else alert('Devolución exitosa.');
                document.getElementById('visor-factura')?.classList.add('hidden');
                await cargarDevoluciones(); await cargarCatalogo(); await prepararFormularioAlquiler();
            } catch (error) { alert('Error procesando devolución.'); }
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {
    cargarCatalogo();
    prepararFormularioAlquiler();
    cargarDevoluciones();
    cargarClientes();
});