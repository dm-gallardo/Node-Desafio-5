import { pool } from './database/conection.js';
import format from 'pg-format';

// id        SERIAL        NOT NULL,
// email     VARCHAR(50)   NOT NULL  UNIQUE,
// password  VARCHAR(60)   NOT NULL,
// rol VARCHAR(25) NOT NULL, lenguage VARCHAR(20) 
// NOT NULL, PRIMARY KEY (id)

const getJoyas = async ({
  limits = 10,
  order_by = 'id_ASC',
  page = 0,
}) => {
  const [campo, direccion] = order_by.split('_');
  const offset = page * limits;

  const queryFormatted = format(
    'SELECT * FROM inventario ORDER BY %s %s LIMIT %s OFFSET %s',
    campo,
    direccion,
    limits,
    offset
  );

  const { rows: joyas } = await pool.query(queryFormatted);

  const results = joyas.map((j) => ({
    ...j,
    href: `http://localhost:3000/joyas/${j.id}`,
  }));

  return {
    total: joyas.length,
    limits,
    page,
    results,
  };
};



const getJoyasConFiltros = async (precio_min, precio_max, categoria, metal, limit = 10, page = 0, order_by = 'id') => {

    const [nombre, orden] = order_by.split('_');
    const offset = page * limit;

    // Inicializamos la consulta SQL base
    let queryFormatted = 'SELECT * FROM inventario WHERE 1=1';
    const values = [];

    // Filtro combinado para 'precio_min' y 'precio_max' si ambos están presentes
    // en caso de que este solo uno esta el else

    if (precio_min && precio_max) {
        queryFormatted += ' AND precio BETWEEN $' + (values.length + 1) + ' AND $' + (values.length + 2);
        values.push(precio_min, precio_max);
    } else {
        if (precio_min) {
            queryFormatted += ' AND precio >= $' + (values.length + 1);
            values.push(precio_min);
        }

        if (precio_max) {
            queryFormatted += ' AND precio <= $' + (values.length + 1);
            values.push(precio_max);
        }
    }

    // Filtro para la categoría
    if (categoria) {
        queryFormatted += ' AND categoria = $' + (values.length + 1);
        values.push(categoria);
    }

    // Filtro para el metal
    if (metal) {
        queryFormatted += ' AND metal = $' + (values.length + 1);
        values.push(metal);
    }

    queryFormatted += ` ORDER BY ${nombre} ${orden} LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;
    values.push(limit, offset);

    try {
        const { rows: inventario } = await pool.query(queryFormatted, values);
        return inventario;
    } catch (error) {
        console.error('Error al obtener joyas:', error.message);
        throw new Error('Error al obtener joyas: ' + error.message);
    }
}

// Función para eliminar una joya por nombre

const deleteJoya = async (nombre) => {
    const query = 'DELETE FROM inventario WHERE nombre = $1';
    const values = [nombre];

    try {
        await pool.query(query, values);
    } catch (error) {
        throw new Error('Error deleting joya: ' + error.message);
    }
};


// Función para agregar una joya

const addJoya = async (nombre, categoria, metal, precio, stock) => {
    const query = `INSERT INTO inventario (nombre, categoria, metal, precio, stock) VALUES ($1, $2, $3, $4, $5)`;
    const values = [nombre, categoria, metal, precio, stock];

    try {
        await pool.query(query, values);
    } catch (error) {
        throw new Error('Error adding joya: ' + error.message);
    }
};

// Función genérica para actualizar cualquier campo

const alterField = async (field, value, id) => {
    const validFields = ['nombre', 'categoria', 'metal', 'precio', 'stock'];

    if (!validFields.includes(field)) {
        throw new Error('Invalid field');
    }

    const query = `UPDATE inventario SET ${field}=$1 WHERE id=$2`;
    const values = [value, id];

    try {
        await pool.query(query, values);
    } catch (error) {
        throw new Error(`Error updating ${field}: ` + error.message);
    }
};

// Exportar funciones

export {
    getJoyas,
    deleteJoya,
    addJoya,
    alterField,
    getJoyasConFiltros
};
