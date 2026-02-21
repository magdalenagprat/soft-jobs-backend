const pool = require("./database/db")
const bcrypt = require('bcryptjs')

// registrar nuevos usuarios
const registrarUsuario = async (email, password, rol, lenguage) => {
    const passwordEncriptada = bcrypt.hashSync(password)
    const consulta = `
    INSERT INTO usuarios (email, password, rol, lenguage)
    VALUES ($1, $2, $3, $4)
  `
    const values = [email, passwordEncriptada, rol, lenguage]
    await pool.query(consulta, values)
}


const verificarCredenciales = async (email, password) => {
    const consulta = "SELECT * FROM usuarios WHERE email = $1"
    const values = [email]
    const result = await pool.query(consulta, values)
    if (!result.rowCount)
        throw {
            code: 404,
            message: "Usuario no encontrado"
        }

    const usuario = result.rows[0]
    const passwordEsCorrecta = bcrypt.compareSync(password, usuario.password)
    if (!passwordEsCorrecta)
        throw {
            code: 401,
            message: "Password incorrecta"
        }

    return usuario
}

// obtener usuario
const obtenerUsuarioPorEmail = async (email) => {
    const consulta = "SELECT email, rol, lenguage FROM usuarios WHERE email = $1"
    values = [email]
    const result = await pool.query(consulta, values)

    if (!result.rowCount)
        throw {
            code: 404,
            message: "Usuario no encontrado"
        }

    return result.rows
}

const logger = (req, res, next) => {
    console.log(
        `Consulta recibida: ${req.method} ${req.url}`
    )
    next()
}

module.exports = { registrarUsuario, verificarCredenciales, obtenerUsuarioPorEmail, logger }