const mysql = require('../config/db');

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (Data) =>{
    const {username, email, password, profile_image} = Data;
    const [ifExist] = await mysql.query("SELECT * FROM users WHERE email=?", [email]);
    if(ifExist.length > 0){
        throw new Error("User already exist");
    }
    const hashPass = await bcrypt.hash(password, 10);
    const profileImage = profile_image || null;
    const [newUser] = await mysql.query(
        "INSERT INTO users (username, email, password, profile_image) VALUES (?, ?, ?, ?)",
        [username, email, hashPass, profileImage]
    );
    if(newUser.affectedRows == 0){
        throw new Error("New User not created in DB");
    }

    return {
        id: newUser.insertId,
        username: username,
        email: email,
        profile_image: profileImage
    }
};


exports.login = async (Data) =>{
    const {email,password} = Data;
    const [ifExist] = await mysql.query("SELECT * FROM users WHERE email=?",[email]);
    if(ifExist.length==0){
        throw new Error ("User Not Found pls register");
    }
    const user = ifExist[0];
    const isMatch = await bcrypt.compare(password,user.password);
    if(!isMatch){
        throw new Error ("Password not matched ");
    }
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "1h" });

    return {
        token: token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
        }
    }
};
