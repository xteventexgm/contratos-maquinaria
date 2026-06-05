from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from psycopg2.extras import RealDictCursor
from pydantic import BaseModel
from typing import List

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_CONFIG = {
    "dbname": "alquileres_db",
    "user": "postgres",    
    "password": "admin", 
    "host": "localhost",
    "port": "5432"
}

def get_db_connection():
    return psycopg2.connect(
        dbname=DB_CONFIG["dbname"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        host=DB_CONFIG["host"],
        port=DB_CONFIG["port"]
    )

def init_db():
    conn = get_db_connection()
    c = conn.cursor()
    
    c.execute('''CREATE TABLE IF NOT EXISTS Clientes (Cedula TEXT PRIMARY KEY, Nombres TEXT, Apellidos TEXT, Sexo TEXT, FechaNacimiento TEXT, Celular TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS Vehiculos (IdVehiculo TEXT PRIMARY KEY, Placa TEXT, CapacidadMaximaKg NUMERIC, CapacidadVolumenM3 NUMERIC, TipoVehiculo TEXT, Estado TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS Equipos (IdEquipo TEXT PRIMARY KEY, Nombre TEXT, Tipo TEXT, Pesokg NUMERIC, VolumenM3 NUMERIC, PotenciaKW NUMERIC, CostoAlquilerDiario NUMERIC, Estado TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS Alquileres (IdAlquiler TEXT PRIMARY KEY, CedulaCliente TEXT, UbicacionProyecto TEXT, IdVehiculo TEXT, FechaEmision TEXT, TotalPagar NUMERIC)''')
    c.execute('''CREATE TABLE IF NOT EXISTS Alquiler_Equipos (IdAlquiler TEXT, IdEquipo TEXT, FechaAlquiler TEXT, FechaEntregaEstablecida TEXT, Estado TEXT)''')
    
    c.execute("SELECT count(*) FROM Equipos")
    if c.fetchone()[0] == 0: # type: ignore
        equipos = [
            ("EQP-1", "Generador A", "Generador", 1200, 3.5, 80, 150, "Disponible"),
            ("EQP-2", "UPS B", "UPS", 500, 1.2, 40, 80, "Disponible")
        ]
        # Nota: Postgres usa %s en lugar de ?
        c.executemany("INSERT INTO Equipos VALUES (%s,%s,%s,%s,%s,%s,%s,%s)", equipos)
        c.execute("INSERT INTO Vehiculos VALUES ('VEH-1', 'OBA-2500', 2500, 6.0, 'Camión', 'Disponible')")
        conn.commit()
    
    c.close()
    conn.close()

init_db()


@app.get("/equipos")
def get_equipos():
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor) # Para retornar diccionarios en lugar de tuplas
    c.execute("SELECT * FROM Equipos")
    equipos = c.fetchall()
    c.close()
    conn.close()
    return equipos

@app.get("/vehiculos")
def get_vehiculos():
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor)
    c.execute("SELECT * FROM Vehiculos")
    vehiculos = c.fetchall()
    c.close()
    conn.close()
    return vehiculos


class AlquilerRequest(BaseModel):
    cedula: str
    nombres: str
    apellidos: str
    sexo: str
    fechaNacimiento: str
    celular: str
    ubicacion: str
    fechaInicio: str
    fechaFin: str
    idVehiculo: str
    equiposIds: List[str]
    totalPagar: float

@app.post("/alquilar")
def registrar_alquiler(req: AlquilerRequest):
    import time
    try:
        conn = get_db_connection()
        c = conn.cursor()
        
        c.execute("""
            INSERT INTO Clientes (Cedula, Nombres, Apellidos, Sexo, FechaNacimiento, Celular) 
            VALUES (%s,%s,%s,%s,%s,%s) 
            ON CONFLICT (Cedula) DO NOTHING
        """, (req.cedula, req.nombres, req.apellidos, req.sexo, req.fechaNacimiento, req.celular))
        
        id_alquiler = f"ALQ-{int(time.time())}"
        
        c.execute("""
            INSERT INTO Alquileres (IdAlquiler, CedulaCliente, UbicacionProyecto, IdVehiculo, FechaEmision, TotalPagar) 
            VALUES (%s,%s,%s,%s,%s,%s)
        """, (id_alquiler, req.cedula, req.ubicacion, req.idVehiculo, req.fechaInicio, req.totalPagar))
        
        for eq_id in req.equiposIds:
            c.execute("""
                INSERT INTO Alquiler_Equipos (IdAlquiler, IdEquipo, FechaAlquiler, FechaEntregaEstablecida, Estado) 
                VALUES (%s,%s,%s,%s,%s)
            """, (id_alquiler, eq_id, req.fechaInicio, req.fechaFin, "En Uso"))
            
            c.execute("UPDATE Equipos SET Estado = 'Alquilado' WHERE IdEquipo = %s", (eq_id,))
            c.execute("UPDATE Vehiculos SET Estado = 'Alquilado' WHERE IdVehiculo = %s", (req.idVehiculo,))
        conn.commit()
        c.close()
        conn.close()
        
        return {"status": "success", "idAlquiler": id_alquiler}
        
    except Exception as e:
       
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/alquileres_activos")
def get_alquileres_activos():
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor)
    
    query = """
        SELECT 
            A.IdAlquiler as idalquiler, 
            C.Nombres || ' ' || C.Apellidos as cliente,
            COUNT(AE.IdEquipo) as cantidad_equipos,
            MIN(AE.FechaEntregaEstablecida) as fecha_establecida,
            A.TotalPagar as total_pagar,
            A.FechaEmision as fecha_emision
        FROM Alquileres A
        JOIN Clientes C ON A.CedulaCliente = C.Cedula
        JOIN Alquiler_Equipos AE ON A.IdAlquiler = AE.IdAlquiler
        WHERE AE.Estado = 'En Uso'
        GROUP BY A.IdAlquiler, C.Nombres, C.Apellidos, A.TotalPagar, A.FechaEmision
    """
    c.execute(query)
    alquileres = c.fetchall()
    
    c.close()
    conn.close()
    return alquileres

@app.post("/devolver/{id_alquiler}")
def procesar_devolucion(id_alquiler: str):
    conn = get_db_connection()
    c = conn.cursor()
    
    c.execute("SELECT IdEquipo FROM Alquiler_Equipos WHERE IdAlquiler = %s", (id_alquiler,))
    equipos = c.fetchall()
    for eq in equipos:
        c.execute("UPDATE Equipos SET Estado = 'Disponible' WHERE IdEquipo = %s", (eq[0],))
    
    c.execute("SELECT IdVehiculo FROM Alquileres WHERE IdAlquiler = %s", (id_alquiler,))
    vehiculo = c.fetchone()
    if vehiculo:
        c.execute("UPDATE Vehiculos SET Estado = 'Disponible' WHERE IdVehiculo = %s", (vehiculo[0],))
    
    c.execute("UPDATE Alquiler_Equipos SET Estado = 'Devuelto' WHERE IdAlquiler = %s", (id_alquiler,))
    
    conn.commit()
    c.close()
    conn.close()
    return {"status": "success", "mensaje": "Maquinaria devuelta. Calculando recargos..."}

@app.get("/clientes")
def get_clientes():
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor)
    c.execute("SELECT * FROM Clientes")
    clientes = c.fetchall()
    c.close()
    conn.close()
    return clientes

class ClienteRequest(BaseModel):
    cedula: str
    nombres: str
    apellidos: str
    sexo: str
    fechaNacimiento: str
    celular: str

@app.post("/clientes")
def registrar_cliente(req: ClienteRequest):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("""
            INSERT INTO Clientes (Cedula, Nombres, Apellidos, Sexo, FechaNacimiento, Celular) 
            VALUES (%s,%s,%s,%s,%s,%s)
        """, (req.cedula, req.nombres, req.apellidos, req.sexo, req.fechaNacimiento, req.celular))
        conn.commit()
        return {"status": "success", "mensaje": "Cliente registrado"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail="El cliente ya existe o hubo un error")
    finally:
        c.close()
        conn.close()

@app.get("/clientes/{cedula}")
def buscar_cliente(cedula: str):
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor)
    c.execute("SELECT * FROM Clientes WHERE Cedula = %s", (cedula,))
    cliente = c.fetchone()
    c.close()
    conn.close()
    
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return cliente

@app.put("/clientes/{cedula}")
def actualizar_cliente(cedula: str, req: ClienteRequest):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("""
            UPDATE Clientes 
            SET Nombres = %s, Apellidos = %s, Sexo = %s, FechaNacimiento = %s, Celular = %s
            WHERE Cedula = %s
        """, (req.nombres, req.apellidos, req.sexo, req.fechaNacimiento, req.celular, cedula))
        conn.commit()
        return {"status": "success", "mensaje": "Cliente actualizado"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        c.close()
        conn.close()

@app.delete("/clientes/{cedula}")
def eliminar_cliente(cedula: str):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("DELETE FROM Clientes WHERE Cedula = %s", (cedula,))
        conn.commit()
        return {"status": "success", "mensaje": "Cliente eliminado"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail="No se puede eliminar. El cliente tiene alquileres registrados.")
    finally:
        c.close()
        conn.close()

class VehiculoRequest(BaseModel):
    idvehiculo: str
    placa: str
    capacidadmaximakg: float
    capacidadvolumenm3: float
    tipovehiculo: str

class EquipoRequest(BaseModel):
    idequipo: str
    nombre: str
    tipo: str
    pesokg: float
    volumenm3: float
    potenciakw: float
    costoalquilerdiario: float

# --- Vehículos ---
@app.post("/vehiculos")
def registrar_vehiculo(req: VehiculoRequest):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("INSERT INTO Vehiculos VALUES (%s,%s,%s,%s,%s,'Disponible')", 
                  (req.idvehiculo, req.placa, req.capacidadmaximakg, req.capacidadvolumenm3, req.tipovehiculo))
        conn.commit()
        return {"status": "success"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        c.close(); conn.close()

@app.put("/vehiculos/{idvehiculo}")
def act_vehiculo(idvehiculo: str, req: VehiculoRequest):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("UPDATE Vehiculos SET Placa=%s, CapacidadMaximaKg=%s, CapacidadVolumenM3=%s, TipoVehiculo=%s WHERE IdVehiculo=%s", 
              (req.placa, req.capacidadmaximakg, req.capacidadvolumenm3, req.tipovehiculo, idvehiculo))
    conn.commit(); c.close(); conn.close()
    return {"status": "success"}

@app.delete("/vehiculos/{idvehiculo}")
def elim_vehiculo(idvehiculo: str):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("DELETE FROM Vehiculos WHERE IdVehiculo=%s", (idvehiculo,))
        conn.commit()
        return {"status": "success"}
    except:
        conn.rollback()
        raise HTTPException(status_code=400, detail="No se puede eliminar. Vehículo en uso.")
    finally:
        c.close(); conn.close()

# --- Equipos ---
@app.post("/equipos")
def registrar_equipo(req: EquipoRequest):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("INSERT INTO Equipos VALUES (%s,%s,%s,%s,%s,%s,%s,'Disponible')", 
              (req.idequipo, req.nombre, req.tipo, req.pesokg, req.volumenm3, req.potenciakw, req.costoalquilerdiario))
    conn.commit(); c.close(); conn.close()
    return {"status": "success"}

@app.put("/equipos/{idequipo}")
def act_equipo(idequipo: str, req: EquipoRequest):
    conn = get_db_connection()
    c = conn.cursor()
    c.execute("UPDATE Equipos SET Nombre=%s, Tipo=%s, Pesokg=%s, VolumenM3=%s, PotenciaKW=%s, CostoAlquilerDiario=%s WHERE IdEquipo=%s", 
              (req.nombre, req.tipo, req.pesokg, req.volumenm3, req.potenciakw, req.costoalquilerdiario, idequipo))
    conn.commit(); c.close(); conn.close()
    return {"status": "success"}

@app.delete("/equipos/{idequipo}")
def elim_equipo(idequipo: str):
    conn = get_db_connection()
    c = conn.cursor()
    try:
        c.execute("DELETE FROM Equipos WHERE IdEquipo=%s", (idequipo,))
        conn.commit()
        return {"status": "success"}
    except:
        conn.rollback()
        raise HTTPException(status_code=400, detail="No se puede eliminar. Equipo en historial.")
    finally:
        c.close(); conn.close()

@app.get("/factura/{id_alquiler}")
def obtener_factura(id_alquiler: str):
    conn = get_db_connection()
    c = conn.cursor(cursor_factory=RealDictCursor)
    
    # 1. Obtener datos del cliente, alquiler y vehículo
    c.execute("""
        SELECT 
            A.IdAlquiler, A.FechaEmision, A.TotalPagar, A.UbicacionProyecto,
            C.Cedula, C.Nombres, C.Apellidos, C.Celular,
            V.Placa, V.TipoVehiculo
        FROM Alquileres A
        JOIN Clientes C ON A.CedulaCliente = C.Cedula
        JOIN Vehiculos V ON A.IdVehiculo = V.IdVehiculo
        WHERE A.IdAlquiler = %s
    """, (id_alquiler,))
    generales = c.fetchone()
    
    # 2. Obtener la lista de equipos de esa factura
    c.execute("""
        SELECT 
            E.Nombre, E.Tipo, E.PotenciaKW, E.CostoAlquilerDiario,
            AE.FechaAlquiler, AE.FechaEntregaEstablecida
        FROM Alquiler_Equipos AE
        JOIN Equipos E ON AE.IdEquipo = E.IdEquipo
        WHERE AE.IdAlquiler = %s
    """, (id_alquiler,))
    equipos = c.fetchall()
    
    c.close()
    conn.close()
    
    if not generales:
        raise HTTPException(status_code=404, detail="Factura no encontrada")
        
    return {
        "generales": generales,
        "equipos": equipos
    }