const app = require('./src/app')
require('dotenv').config()
require('./src/config/db.connect')()

const port = process.env.PORT || 7001


app.listen(port, () =>{
     console.log(`App listening on port =>  http://localhost:${port}`);
     console.log(`Swagger docs available at port =>  http://localhost:${port}/api-docs`);
    })