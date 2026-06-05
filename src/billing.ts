// src/billing.ts
import type { Equipo, Factura } from './types';

export function generarFactura(idContrato: string, equiposOptimizados: Equipo[], diasAlquiler: number): Factura {
    const totalPotencia = equiposOptimizados.reduce((acc, eq) => acc + eq.PotenciaKW, 0);
    
    // Calculamos el total sumando el costo diario de cada equipo por los días de contrato
    const costoDiarioTotal = equiposOptimizados.reduce((acc, eq) => acc + eq.CostoAlquilerDiario, 0);
    const totalPagar = costoDiarioTotal * diasAlquiler;

    return {
        IdFactura: `FAC-${Date.now()}`,
        IdContrato: idContrato,
        FechaEmision: new Date().toISOString(),
        TotalEquipos: equiposOptimizados.length,
        TotalPotencia: totalPotencia,
        TotalPagar: totalPagar
    };
}