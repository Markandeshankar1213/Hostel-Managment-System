const express = require('express')
const User = require('../models/user')
const Admin = require('../models/admins')
const Room = require('../models/room')
const bcrypt = require('bcrypt');
var jwt = require('jsonwebtoken');
const {body,validationResult} = require('express-validator') //this is for the validation
const { JWT_SECRET, ADMIN_JWT_SECRET, JWT_EXPIRES_IN } = require('../config');
const router = express.Router()
const fetchuser = require('../middleware/fetchuser')

//Route : 1 create a user using : post  '/api/auth/createuser' does not require auth
router.post('/createuser',[
    body('name', 'Enter a valid name').isLength({ min: 3 }),
    body('email', 'Enter a valid email').isEmail(),
    body('mobile', 'Enter valid Mobile number').isLength({ min: 10 }),
    body('password', 'Password must be atleast 5 characters').isLength({ min: 5 })
],async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({  message: errors.array()[0].msg,response:false }); //agar empty nahi hain means error hain
    }
    const salt = await bcrypt.genSalt(10);
    const scpass = await bcrypt.hash(req.body.password, salt);
    try{
    let user=await User.findOne({email:req.body.email}); //mongo db ma search kiya hain ki waha pa phale sa user tho nahi hain
    if (user){
        res.status(400).json({message:'Sorry, User already registered.',response:false})
    }
    else{
    console.log(req.body.mobile)
    const user = await User.create({
            name: req.body.name,
            password: scpass,
            email: req.body.email,
            mobile: req.body.mobile,
          })
    const data ={
            id:user.id
    }
    const jwtData = jwt.sign(data, JWT_SECRET)
    res.json({message:`Account created Successfully`,response:true})}}
    catch(error){
        console.log(error.message)
        res.status(500).json({message:"Some error oocured",response:false})
    }
})

//Router : 2 end point for the login 
router.post('/login',[
    body('email', 'Enter a valid email').isEmail(),
    body('password', 'Password can not be blank').exists()
],async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg,response:false }); //agar empty nahi hain means error hain
    }
    else{
    const {email,password}=req.body;
    try{
        // Check admin account first for unified login
        let admin = await Admin.findOne({email});
        if (admin) {
            const adminPassOk = await bcrypt.compare(password, admin.password);
            if (adminPassOk) {
                const data = { id: admin.id };
                const jwtData = jwt.sign(data, ADMIN_JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
                res.cookie("tid", jwtData, { httpOnly: true }).status(200);
                return res.json({
                    jwtData,
                    role: "admin",
                    succes: `${admin.name} This is your jwt token for the today `,
                    message: "Success, Redirecting...",
                    response: true
                });
            }
        }

        let user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid email or password. Please try again.",response:false})
        }
        else{
            const passwordcompare = await bcrypt.compare(password,user.password)
            if (!passwordcompare){
                return res.status(400).json({message:"Invalid email or password. Please try again.",response:false})
            }
            else{
                let room_no =await Room.findOne({user:user._id});
                let profilec;
                if(user.photo_url)
                profilec=true
                else profilec=false
              
                if(!room_no){
                    const data ={
                        id:user.id,}
                    const jwtData = jwt.sign(data, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
                res.cookie("tid",jwtData,{
                    expires:new Date(Date.now()+6000),
                    httpOnly:true
                }) 
                
                
                res.json({jwtData,role:"student",succes:`${user.name} This is your jwt token for the today `,action:"room booking is pending",room_booked:false,profile:profilec,message:"Success,Redirecting...",response:true})
                }else{
                    const data ={
                        id:user.id,
                        room:room_no
                    }
                    const jwtData = jwt.sign(data, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
                    res.cookie("tid",jwtData,{
                        
                        httpOnly:true
                    }).status(200)
                    res.json({jwtData,role:"student",succes:`${user.name} This is your jwt token for the today `,action:"No Action Is Needed",room_booked:true,profile:profilec,message:"Success,Redirecting...",response:true})
                }
                
            }
        }
    }
    catch(error){
        console.log(error)
        console.log(error.message)
        res.status(500).send('Internal server error ')
    }
}
})
//Router : 3 end point for the get user details
router.get('/getuser', fetchuser,  async (req, res) => {

    try {
      let userId = req.user;
      const user = await User.findById(userId).select("-password")
      if (!user) {
        return res.status(404).json({ error: "User not found", response: false });
      }
      let room_no = await Room.findOne({ user: user._id });
      if (!room_no) {
        return res.json({ error: "Please book room ", userkaname: user.name, response: false });
      }
      res.json({ user, room_no: room_no.room_no, response: true })
    } catch (error) {
      console.error(error.message);
      res.status(500).json({error:"Internal Server Error",response:false});
    }
  })


module.exports=router