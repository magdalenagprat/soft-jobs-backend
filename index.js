const express = require("express")
const cors = require("cors")
const app = express()
const jwt = require("jsonwebtoken")

app.listen(3000, () => {
    console.log("Servidor encendido")
})

const { registrarUsuario, verificarCredenciales, obtenerUsuarioPorEmail, logger } = require("./consultas")


app.use(cors())
app.use(express.json())

app.use(logger)

app.post("/usuarios", async (req, res) => {
    const { email, password, rol, lenguage } = req.body
    try {
        await registrarUsuario(email, password, rol, lenguage)
        res.status(201).json({ message: "Usuario creado con éxito" })
    } catch (error) {
        res.status(500).json({ message: "Error al crear usuario" })
    }
})


app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body
        await verificarCredenciales(email, password)

        const token = jwt.sign({ email }, "llave_secreta")

        res.json({ token })
    } catch (error) {
        res.status(error.code || 500).json({
            message: error.message || "Error al hacer login"
        })
    }
})


app.get("/usuarios", async (req, res) => {
    try {
        const Authorization = req.header("Authorization")
        const token = Authorization.split("Bearer ")[1]
        jwt.verify(token, "llave_secreta")
        const { email } = jwt.decode(token)
        const usuario = await obtenerUsuarioPorEmail(email)
        res.json(usuario)

    } catch (error) {
        res.status(error.code || 401).json({
            message: error.message || "Token inválido"
        })
    }
})
