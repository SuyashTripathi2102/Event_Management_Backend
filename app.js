require("dotenv").config();

const express = require("express");
const authRoute = require('./src/routes/authRoutes');
const eventRoute = require('./src/routes/eventRoutes');
const userRoute = require('./src/routes/userRoutes');
const dashboardRoute = require('./src/routes/dashboardRoutes');

const app = express();

app.use(express.json());

app.use('/api/users',authRoute);
app.use('/api/events', eventRoute);
app.use('/api/users', userRoute);
app.use('/api/dashboard', dashboardRoute);


PORT = process.env.PORT || 3000
app.listen(PORT,()=>{
    console.log(`SERVER IS RUNNING ON PORT-${PORT} `)
})

