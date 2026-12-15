import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import session from 'express-session'
import {router as authRouter} from './routes/authRoutes.js'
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


app.listen(PORT, ()=>{
    console.log(`server is running on PORT ${PORT}`)
})

