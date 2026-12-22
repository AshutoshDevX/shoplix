import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import session from 'express-session'
import {router as authRouter} from './routes/authRoutes.js'
import {router as productRouter} from './routes/productRoutes.js'
import {router as orderRouter } from './routes/orderRoutes.js'
import {router as paymentRouter } from './routes/paymentRoutes.js'
import {router as analyticsRouter } from './routes/analyticsRoutes.js'
dotenv.config();
import { db } from './config/db.js';

const app = express();

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}))

const PORT = process.env.PORT


app.use(session({
    name: 'shoplix.sid', 
    secret: process.env.SESSION_SECRET,
    resave:false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}))

app.get("/",(req,res)=>{
    res.send("Shoplix backend is working properly");
})

app.use('/api/auth', authRouter )
app.use('/api/products', productRouter )
app.use('/api/orders', orderRouter)
app.use('/api/payment', paymentRouter)
app.use('/api/analytics', analyticsRouter)


app.listen(PORT, ()=>{
    console.log(`server is running on PORT ${PORT}`)
})

