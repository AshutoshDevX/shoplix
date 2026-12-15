import bcrypt from 'bcryptjs'
import { db } from '../config/db.js';
import { sendEmail } from '../utils/sendEmail.js';
export const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await db.get('select email from users where email = ?', [normalizedEmail])

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            })
        }

        const hashedPass = await bcrypt.hash(password, 10)

        const user = await db.run('insert into users(name,email,password)values(?,?,?)', [name, normalizedEmail, hashedPass]);

        if( user ){
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            const message = `
            Welcome to Shoplix, ${name}! Thank you for registering with us. We are excited to have you as a part of our community. 
            Your OTP for Shoplix registration is : ${otp}
            `;

            await sendEmail(email, 'Welcome to Shoplix - Your OTP for Registration', message);

            req.session.userId = user.lastID
            req.session.name = name
            req.session.email = normalizedEmail
            req.session.role = "user"
        }

        res.status(201).json({
            user:{
                _id: user.lastID,
                name,
                email: normalizedEmail
            },
            message: "Registration successful. Please verify your email."
        })
    } catch (err) {
        console.error("error: ", err)
        res.status(500).json({
            error: "Internal server error",
        })
    }
}

export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await db.get(
            'SELECT * FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }


        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email first"
            });
        }

        req.session.regenerate((err) => {
            if (err) {
                return res.status(500).json({
                    message: "Session creation failed"
                });
            }

            req.session.userId = user.id
            req.session.name = user.name
            req.session.email = user.email
            req.session.role = user.role

            req.session.save((err) => {
                if (err) {
                    return res.status(500).json({
                        message: "Session save failed"
                    });
                }

                return res.status(200).json({
                    _id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    message: "Login successful"
                });
            });
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


export const getUsers = async(req, res) => {
    try{
        const users = await db.all('select id, name, email, role from users')
        res.json(users)
    }catch(err){
        console.error(err)
        res.status(500).json({
            message: "Internal server error"
        })
    }
}