const express = require('express');
const multer = require('multer');
const schedule = require('node-schedule');
const User = require('../models/user');
const Attend = require('../models/attend');
const Room = require('../models/room')
const {body,validationResult} = require('express-validator');
const router = express.Router();
const fetchuser = require('../middleware/fetchuser');
const upload = require("../middleware/upload");
const attendance_upload = require("../middleware/attendance_upload");
const Grid = require("gridfs-stream");
const mongoose = require("mongoose");
const connection = require("../db");
const axios = require('axios');
const { PYTHON_SERVICE_URL, PUBLIC_BACKEND_URL, ENABLE_GEOFENCE } = require('../config');
const getPublicBaseUrl = (req) => PUBLIC_BACKEND_URL || `${req.protocol}://${req.get('host')}`;

// route 1 : to mark the attendance 
router.post('/attend', fetchuser, attendance_upload.single("file"),async (req,res)=>{
    
    if (req.file === undefined) return res.status(400).json({message:"you must select a file.",response:false});
    // again middle ware to check like attend will be elegible between the fix time
    // 7 to 8 pm
    
    const polygon = [
        {lat: 31.400734, lng: 75.535784},
        {lat: 31.398088, lng: 75.530261},
        {lat: 31.390992, lng: 75.536039},
        {lat: 31.393762, lng: 75.540772}
      ];
     
      function isPointInsidePolygon(point, polygon) {
        const vertices = polygon.length;
        let intersectCount = 0;
      
        for (let i = 0; i < vertices; i++) {
          const vertex1 = polygon[i];
          const vertex2 = polygon[(i + 1) % vertices];
      
          if (((vertex1.lng > point.lng) != (vertex2.lng > point.lng)) &&
              (point.lat < (vertex2.lat - vertex1.lat) * (point.lng - vertex1.lng) / (vertex2.lng - vertex1.lng) + vertex1.lat)) {
            intersectCount++;
          }
        }
      
        return intersectCount % 2 == 1;
      }
  
      let point = {lat: 31.398038, lng: 75.531505};
      point.lat=req.body.latitude
      point.lng=req.body.longitude
      console.log(point.lat,point.lng)
      const isInside = isPointInsidePolygon(point, polygon);
      console.log("location is ",isInside);
      if (!isInside) {
        console.log("location outside campus");
        if (ENABLE_GEOFENCE) {
          return res.status(403).json({ result: false, message: "It looks like your location is currently outside the campus.", response: false });
        }
      }
    const rfile = req.file.filename;
    const deleteTempPhoto = async () => {
      try {
        if (!gfs) return;
        const file = await gfs.files.findOne({ filename: rfile });
        if (!file) return;
        await gfs.db.collection('photos.chunks').deleteMany({ files_id: file._id });
        await gfs.files.deleteOne({ _id: file._id });
      } catch (cleanupErr) {
        console.log('Temp photo cleanup failed:', cleanupErr.message);
      }
    };

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    try {
      const Attendance = await Attend.find({
        user: req.user,
        date: { $gte: startOfDay, $lt: endOfDay }
      });

      if (Attendance.length > 0) {
        await deleteTempPhoto();
        return res.json({ result: false, message: "Already Present", rfile: rfile, response: false });
      }

      const room = await Room.find({ user: req.user });
      const usera = await User.findById(req.user);
      if (!usera || !room.length) {
        await deleteTempPhoto();
        return res.status(400).json({ result: false, message: "User or room not found", response: false });
      }
      if (!usera.photo_url) {
        await deleteTempPhoto();
        return res.status(400).json({ result: false, message: "Please upload a profile photo first.", response: false });
      }

      const baseUrl = getPublicBaseUrl(req);
      const temp_photourl = `${baseUrl}/api/a/newupload/${rfile}`;
      const user_photourl = `${baseUrl}/api/a/newupload/${usera.photo_url}`;

      const options = {
        url: `${PYTHON_SERVICE_URL}/check`,
        method: 'post',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json;charset=UTF-8'
        },
        data: {
          url1: temp_photourl,
          url2: user_photourl
        }
      };

      const pyRes = await axios(options);
      let fresult = Boolean(pyRes.data.result);
      let fmessage = pyRes.data.message || "";

      if (pyRes.data.spoof === 0) {
        fresult = false;
        fmessage = "[Image seems to be a Fake Face, Try Again]";
      } else if (fresult) {
        const newattend = new Attend({
          user: req.user,
          name: usera.name,
          room_no: room[0].room_no,
          location: `${point.lat},${point.lng}`,
          status: "Present"
        });
        await newattend.save();
      }

      await deleteTempPhoto();
      return res.json({ result: fresult, message: fmessage, rfile: rfile, response: true });
    } catch (error) {
      await deleteTempPhoto();
      console.log(error.message || error);
      return res.status(500).json({ result: false, message: 'Face verification service error. Ensure Python server is running on port 8085.', response: false });
    }

})
// router 2 : to get attendance history
router.get('/attend',fetchuser,async (req,res)=>{
    try {
        const attenhist = await Attend.find({ user: req.user })

        res.json({attenhist:attenhist,response:true,message:"Attendance History"})
    } catch (error) {
        console.log(error)
        res.status(500).json({ message:'server error',response:false})
    }
})

// // route  : to save profile photo
// router.post('/uploadphoto',fetchuser,async (req,res)=>{
    
//     try {
//         const room = await Room.find({ user: req.user })
//         const usera = await User.findById(req.user)

//         upload(req,res,(err)=>{
//             if(err){
//                 console.log(err)
//             }else{
//                 const newimage=new Profile_photo({
//                     user:req.user,
//                     image:{
//                         data:req.file.filename,
//                         contentType:"image/png",
//                     },
//                 });
//                 newimage.save().then(()=>res.json({response:true})).catch(err=>console.log(err))
//             }
//         })
      
//     } catch (error) {
//         console.log(error)
//         res.status(500).json({ errors:'server error'})
//     }
// })

// router.get("/uploadphoto",fetchuser, async(req,res)=> {
//       const something= Profile_photo.findOne({ user: req.user}, function(err,champ) {
//         console.log(typeof(champ))
//        res.set("Content-Type", champ.contentType);
//        res.send( champ );
//     });
    
// });

// new profile photo of user
router.post("/newupload", fetchuser, upload.single("file"), async (req, res) => {
    if (req.file === undefined) return res.json({message:"File not found.",response:false});
    
    try {
      const user_data = await User.findById(req.user);
      if (!user_data) {
        return res.status(404).json({ message: "User not found.", response: false });
      }
      if (user_data.photo_url && gfs) {
        const file = await gfs.files.findOne({ filename: user_data.photo_url });
        if (file) {
          await gfs.db.collection('photos.chunks').deleteMany({ files_id: file._id });
          await gfs.files.deleteOne({ _id: file._id });
        }
      }

      await User.updateOne({ _id: user_data._id }, { $set: { photo_url: req.file.filename } });
      const imgUrl = `${getPublicBaseUrl(req)}/api/a/newupload/${req.file.filename}`;
      return res.status(200).json({ message: "Photo uploaded Successfully", url: imgUrl, response: true });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Server error", response: false });
    }
});

let gfs, gridfsBucket, tempGridfsBucket;
const conn = mongoose.connection;

conn.once("open", function () {
    gridfsBucket = new mongoose.mongo.GridFSBucket(conn.db, {
        bucketName: 'photos'
    });
    tempGridfsBucket = new mongoose.mongo.GridFSBucket(conn.db, {
        bucketName: 'photos_temporary'
    });
    gfs = Grid(conn.db, mongoose.mongo);
  
    gfs.collection("photos");
});

router.get("/newupload/:filename", async (req, res) => {
  
    try {
        if (!gfs || !gridfsBucket) {
          return res.status(503).json({ error: "Storage not ready" });
        }
        const file = await gfs.files.findOne({ filename:req.params.filename });
        if (!file) {
          return res.status(404).json({ error: "File not found" });
        }
        const readStream = gridfsBucket.openDownloadStream(file._id);
        readStream.on('error', () => res.status(404).end());
        readStream.pipe(res);

    } catch (error) {
        console.log("e",error)
        res.status(500).json({error:error.message});
    }
});

router.get("/tempupload/:filename", async (req, res) => {
    try {
        if (!gfs || !tempGridfsBucket) {
          return res.status(503).json({ error: "Storage not ready" });
        }
        const file = await gfs.db.collection('photos_temporary.files').findOne({ filename: req.params.filename });
        if (!file) {
          return res.status(404).json({ error: "File not found" });
        }
        const readStream = tempGridfsBucket.openDownloadStream(file._id);
        readStream.on('error', () => res.status(404).end());
        readStream.pipe(res);

    } catch (error) {
        console.log("e",error)
        res.status(500).json({error:error.message});
    }
});


const job = schedule.scheduleJob('14 06 * * *', function(){
  console.log('Running my function at 8:30am every day');
 saveattendance()

});

const saveattendance = async () => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const absenteez = await User.aggregate([
      {
        $lookup: {
          from: 'attendance',
          localField: '_id',
          foreignField: 'user',
          as: 'attendance'
        }
      },
      {
        $lookup: {
          from: 'room',
          localField: '_id',
          foreignField: 'user',
          as: 'room'
        }
      },
      {
        $match: {
          $or: [
            { attendance: { $size: 0 } },
            { attendance: { $not: { $elemMatch: { date: { $gte: startOfDay, $lt: endOfDay } } } } }
          ]
        }
      },
      {
        $project: {
          password: 0,
        }
      }
    ]);

    const absentAttendanceRecords = [];
    for (let index = 0; index < absenteez.length; index++) {
      if (absenteez[index].room && absenteez[index].room[0]) {
        absentAttendanceRecords.push({
          user: absenteez[index]._id,
          name: absenteez[index].name,
          room_no: absenteez[index].room[0].room_no,
          location: "null",
          status: "Absent"
        });
      }
    }

    if (absentAttendanceRecords.length > 0) {
      await Attend.insertMany(absentAttendanceRecords);
    }
  } catch (err) {
    console.log(err);
  }
}


module.exports=router