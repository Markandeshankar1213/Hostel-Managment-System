const express = require('express')
const Admin = require('../../models/admins')
const Room = require('../../models/room')
const bcrypt = require('bcrypt');
var jwt = require('jsonwebtoken');
const {body,validationResult} = require('express-validator') //this is for the validation
const { ADMIN_JWT_SECRET: JWT_SECRET, JWT_EXPIRES_IN, PUBLIC_BACKEND_URL } = require('../../config');
const mongoose = require('mongoose');
const Grid = require('gridfs-stream');
const upload = require('../../middleware/upload');
const router = express.Router()
const fetchadmin = require('../../middleware/fetchadmin')

const getPublicBaseUrl = (req) => PUBLIC_BACKEND_URL || `${req.protocol}://${req.get('host')}`;

//Route : 1 create a user using : post  '/api/auth/createuser' does not require auth
router.post('/newadmin',[
    body('name', 'Enter a valid name').isLength({ min: 3 }),
    body('email', 'Enter a valid email').isEmail(),
    body('role', 'role is required').exists(),
    body('password', 'Password must be atleast 5 characters').isLength({ min: 5 })
] ,async (req,res)=>{
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({  message: errors.array()[0].msg,response:false }); //agar empty nahi hain means error hain
    }
    const salt = await bcrypt.genSalt(10);
    const scpass = await bcrypt.hash(req.body.password, salt);
    try{
    const existingAdminCount = await Admin.countDocuments();
    if (existingAdminCount > 0) {
        const token = req.header('auth-token');
        if (!token) {
            return res.status(401).json({ message: 'Admin authentication required to create another admin.', response: false });
        }
        let requester = null;
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            requester = await Admin.findById(decoded.id);
        } catch (err) {
            return res.status(401).json({ message: 'Invalid admin token.', response: false });
        }
        if (!requester || requester.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied.', response: false });
        }
    }
    let user=await Admin.findOne({email:req.body.email}); //mongo db ma search kiya hain ki waha pa phale sa user tho nahi hain
    if (user){
        return res.status(400).json({message:'Sorry, User already registered.',response:false})
    }
    else{
    console.log(req.body.mobile)
    const user = await Admin.create({
            name: req.body.name,
            password: scpass,
            email: req.body.email,
            role:req.body.role,
          })
    const data ={
            id:user.id
    }
    const jwtData = jwt.sign(data, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
    res.json({jwtData,message:`${req.body.name} Admin created Successfully`,response:true})}}
    catch(error){
        console.log(error.message)
        res.status(500).json({message:"Some error oocured",response:false})
    }
})

//Router : 2 end point for the login 
router.post('/adminlogin',[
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
        let user =await Admin.findOne({email});
        if(!user){
            return res.status(400).json({message:"Invalid email or password. Please try again.",response:false})
        }
        else{
            const passwordcompare = await bcrypt.compare(password,user.password)
            if (!passwordcompare){
                return res.status(400).json({message:"Invalid email or password. Please try again.",response:false})
            }
            else{
                const data ={id:user.id}
                const jwtData = jwt.sign(data, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
                res.cookie("tid",jwtData,{
                    
                    httpOnly:true
                }).status(200)
                res.json({jwtData,succes:`${user.name} This is your jwt token for the today `,message:"Success,Redirecting...",response:true})
           
                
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
router.get('/getadmin', fetchadmin,  async (req, res) => {

    try {
      let userId = req.user;
      const user = await Admin.findById(userId).select("-password")
      res.json({user,response:true})
    } catch (error) {
      console.error(error.message);
      res.status(500).json({error:"Internal Server Error",response:false});
    }
  })

// Route 4: Upload/update admin profile photo (GridFS 'photos' bucket)
router.post('/uploadphoto', fetchadmin, (req, res) => {
  upload.single('file')(req, res, async (uploadErr) => {
    if (uploadErr) {
      return res.status(400).json({ message: uploadErr.message || 'Invalid image file.', response: false });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file.', response: false });
    }
    try {
      const admin = await Admin.findById(req.user);
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found.', response: false });
      }
      if (admin.photo_url && mongoose.connection.db) {
        const gfs = Grid(mongoose.connection.db, mongoose.mongo);
        gfs.collection('photos');
        const oldFile = await gfs.files.findOne({ filename: admin.photo_url });
        if (oldFile) {
          await gfs.db.collection('photos.chunks').deleteMany({ files_id: oldFile._id });
          await gfs.files.deleteOne({ _id: oldFile._id });
        }
      }
      await Admin.updateOne({ _id: admin._id }, { $set: { photo_url: req.file.filename } });
      const imgUrl = `${getPublicBaseUrl(req)}/api/a/newupload/${req.file.filename}`;
      return res.status(200).json({
        message: 'Profile photo updated successfully!',
        url: imgUrl,
        photo_url: req.file.filename,
        response: true,
      });
    } catch (error) {
      console.error(error.message);
      return res.status(500).json({ message: 'Server error while saving photo.', response: false });
    }
  });
});


module.exports=router