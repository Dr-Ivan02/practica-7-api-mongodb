require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const Producto = require('./models/Producto')

const app = express()

app.use(express.json())

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch((error) => console.log('Error al conectar a MongoDB:', error.message))

// GET - Listar todos los productos (más reciente primero)
app.get('/productos', async (req, res) => {
    try {
        const productos = await Producto.find().sort({ creadoEn: -1 })
        res.json(productos)
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener los productos' })
    }
})

// GET - Obtener un producto por id
app.get('/productos/:id', async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Id de producto inválido' })
    }
})

// POST - Crear un producto
app.post('/productos', async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body

        if (!nombre || !descripcion || precio === undefined || precio === '') {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
        res.status(201).json(nuevoProducto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Datos inválidos', error: error.message })
    }
})

// PUT - Actualizar un producto
app.put('/productos/:id', async (req, res) => {
    try {
        const productoExistente = await Producto.findById(req.params.id)

        if (!productoExistente) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        const { nombre, descripcion, precio } = req.body

        if (!nombre || !descripcion || precio === undefined || precio === '') {
            return res.status(400).json({ mensaje: 'Nombre, descripcion y precio son obligatorios' })
        }

        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        res.status(200).json(productoActualizado)
    } catch (error) {
        res.status(400).json({ mensaje: 'Datos inválidos', error: error.message })
    }
})

// DELETE - Eliminar un producto
app.delete('/productos/:id', async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json({ mensaje: 'Producto eliminado', producto: productoEliminado })
    } catch (error) {
        res.status(400).json({ mensaje: 'Id de producto inválido' })
    }
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
