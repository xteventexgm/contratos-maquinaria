/*import type { Equipo } from './types';

export function optimizarTransporte(
    equiposDisponibles: Equipo[], 
    maxPeso: number, 
    maxVolumen: number
): Equipo[] {
    let mejorCombinacion: Equipo[] = [];
    let maxPotencia = 0;

    // Función recursiva para evaluar todas las combinaciones posibles
    function explorar(
        indice: number, 
        pesoActual: number, 
        volumenActual: number, 
        potenciaActual: number, 
        combinacionActual: Equipo[]
    ) {
        // Si encontramos una combinación con mayor potencia, la guardamos
        if (potenciaActual > maxPotencia) {
            maxPotencia = potenciaActual;
            mejorCombinacion = [...combinacionActual];
        }

        for (let i = indice; i < equiposDisponibles.length; i++) {
            const equipo = equiposDisponibles[i];
            
            // Verificamos las dos restricciones simultáneamente [cite: 48, 49]
            if (pesoActual + equipo.Pesokg <= maxPeso && volumenActual + equipo.VolumenM3 <= maxVolumen) {
                explorar(
                    i + 1,
                    pesoActual + equipo.Pesokg,
                    volumenActual + equipo.VolumenM3,
                    potenciaActual + equipo.PotenciaKW,
                    [...combinacionActual, equipo]
                );
            }
        }
    }

    // Iniciamos la búsqueda
    explorar(0, 0, 0, 0, []);
    return mejorCombinacion;
}*/