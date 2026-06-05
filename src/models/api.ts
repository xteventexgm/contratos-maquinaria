import type { Vehiculo, Equipo } from '../types';

const API_URL = 'http://127.0.0.1:8000'; 

export const ApiModel = {
    obtenerEquipos: async (): Promise<Equipo[]> => {
        const response = await fetch(`${API_URL}/equipos`);
        if (!response.ok) throw new Error('Error al obtener equipos');
        return response.json();
    },

    obtenerVehiculos: async (): Promise<Vehiculo[]> => {
        const response = await fetch(`${API_URL}/vehiculos`);
        if (!response.ok) throw new Error('Error al obtener vehículos');
        return response.json();
    },

    registrarAlquiler: async (datosAlquiler: any) => {
        const response = await fetch(`${API_URL}/alquilar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosAlquiler)
        });
        if (!response.ok) throw new Error('Error al registrar alquiler');
        return response.json();
    },
    
    devolverMaquinaria: async (idAlquiler: string) => {
        const response = await fetch(`${API_URL}/devolver/${idAlquiler}`, {
            method: 'POST'
        });
        if (!response.ok) throw new Error('Error en la devolución');
        return response.json();
    },

    obtenerAlquileresActivos: async (): Promise<any[]> => {
        const response = await fetch(`${API_URL}/alquileres_activos`);
        if (!response.ok) throw new Error('Error al obtener alquileres activos');
        return response.json();
    },

    obtenerClientes: async (): Promise<any[]> => {
        const response = await fetch(`${API_URL}/clientes`);
        if (!response.ok) throw new Error('Error al obtener clientes');
        return response.json();
    },

    buscarCliente: async (cedula: string) => {
        const response = await fetch(`${API_URL}/clientes/${cedula}`);
        if (!response.ok) return null;
        return response.json();
    },

    registrarCliente: async (datosCliente: any) => {
        const response = await fetch(`${API_URL}/clientes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosCliente)
        });
        if (!response.ok) throw new Error('Error al registrar cliente');
        return response.json();
    },

    actualizarCliente: async (cedula: string, datosCliente: any) => {
        const response = await fetch(`${API_URL}/clientes/${cedula}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosCliente)
        });
        if (!response.ok) throw new Error('Error al actualizar cliente');
        return response.json();
    },

    eliminarCliente: async (cedula: string) => {
        const response = await fetch(`${API_URL}/clientes/${cedula}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Error al eliminar cliente. Puede tener contratos activos.');
        return response.json();
    },

    obtenerFacturaDetalle: async (idAlquiler: string) => {
        const response = await fetch(`${API_URL}/factura/${idAlquiler}`);
        if (!response.ok) throw new Error('Error al obtener el detalle de la factura');
        return response.json();
    },

    registrarVehiculo: async (datos: any) => fetch(`${API_URL}/vehiculos`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(datos) }),
    actualizarVehiculo: async (id: string, datos: any) => fetch(`${API_URL}/vehiculos/${id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(datos) }),
    eliminarVehiculo: async (id: string) => fetch(`${API_URL}/vehiculos/${id}`, { method: 'DELETE' }),

    registrarEquipo: async (datos: any) => fetch(`${API_URL}/equipos`, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(datos) }),
    actualizarEquipo: async (id: string, datos: any) => fetch(`${API_URL}/equipos/${id}`, { method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(datos) }),
    eliminarEquipo: async (id: string) => fetch(`${API_URL}/equipos/${id}`, { method: 'DELETE' })
};