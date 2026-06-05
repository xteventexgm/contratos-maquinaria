// src/types.ts

export interface Vehiculo {
    idvehiculo: string;
    placa: string;
    capacidadmaximakg: number;
    capacidadvolumenm3: number;
    tipovehiculo: string;
    estado: string;
}

export interface Equipo {
    idequipo: string;
    nombre: string;
    tipo: string;
    pesokg: number;
    volumenm3: number;
    potenciakw: number;
    costoalquilerdiario: number;
    estado: string;
}