const express = require('express')
const app = express()
const cors = require('cors')


const authrouter = require('./routes/authRouter')
const transactionrouter = require('./routes/transaction.Router')

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger-output.json');

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/api/auth',authrouter)
app.use('/api/transaction',transactionrouter)

module.exports = app
