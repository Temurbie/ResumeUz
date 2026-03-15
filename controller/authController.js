import pool from '../db.js';
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'


const saltRounds = 8
const register = async (req, res )=>{
    const {username, email, password} = req.body;
    const hashedPassword = bcrypt.hash(password, saltRounds)
    try{
        const result = await pool.query(
      `INSERT INTO users (username,email,password)
       VALUES ($1,$2,$3)
       RETURNING id,username,email`,
      [username, email, password]
    );
      const user = result.rows[0]
      const token = jwt.sign(
        {id: user.id, email: user.email },
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN || '7d'}
      )
      res.status(201).json({
        message:"User ruyhatdan utdi",
        user,
        token
      })
    }catch(err){
        res.status(500).json({err:err.message})
    }
}

const login = async (req, res) => {
  try {
    const {email,password} = req.body;

    const result = await pool.query(
      `SELECT id, email, password, username
      FROM users
      WHERE email = $1
      [email]
      `
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Email yoki password xato' });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: 'Email yoki password xato' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Server error' });
  }
};

export default {register, login}