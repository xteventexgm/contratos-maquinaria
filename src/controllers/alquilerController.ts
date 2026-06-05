import type { Equipo, Vehiculo } from '../types';

export const AlquilerController = {
    calcularDias: (fechaInicio: string, fechaFin: string): number => {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        const diffTime = fin.getTime() - inicio.getTime();
        const diffDias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDias > 0 ? diffDias : 1; 
    },

    validarPesoCamion: (equiposSeleccionados: Equipo[], vehiculo: Vehiculo): boolean => {
        const pesoTotal = equiposSeleccionados.reduce((sum, eq) => sum + eq.pesokg, 0);
        return pesoTotal <= vehiculo.capacidadmaximakg;
    },

    calcularTotalesFactura: (equiposSeleccionados: Equipo[], dias: number) => {
        const totalPotencia = equiposSeleccionados.reduce((sum, eq) => sum + eq.potenciakw, 0);
        const costoDiarioTotal = equiposSeleccionados.reduce((sum, eq) => sum + eq.costoalquilerdiario, 0);
        const totalPagar = costoDiarioTotal * dias;

        return {
            totalEquipos: equiposSeleccionados.length,
            totalPotencia,
            totalPagar,
            pesoTotal: equiposSeleccionados.reduce((sum, eq) => sum + eq.pesokg, 0)
        };
    }
};