import React, { useState, useEffect, useContext } from "react";
import noteContext from '../context/noteContext'

import { Link, useNavigate, useLocation } from "react-router-dom";
import plogo from './static/abh-rocket.jpg';
import vec2 from './static/vec2.jpg';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import MoveToInboxRoundedIcon from '@mui/icons-material/MoveToInboxRounded';
import CrisisAlertRoundedIcon from '@mui/icons-material/CrisisAlertRounded';
import axios from 'axios'

let number=0;
export const HandleClick = (event, param) => {

  let ele=document.getElementById('sideid')
  let hb1=document.getElementById('hb1')
  let hb2=document.getElementById('hb2')
  let hb3=document.getElementById('hb3')
  if(number)
 { number=0;

ele.classList.add('collapsi')
ele.classList.add('kaguya')
hb1.classList.remove('bar-topr')
hb2.classList.remove('bar-middler')
hb3.classList.remove('bar-bottomr')
}
  else{ number =1;
    ele.classList.remove('collapsi')
    ele.classList.remove('kaguya')
    hb1.classList.add('bar-topr')
hb2.classList.add('bar-middler')
hb3.classList.add('bar-bottomr')
  }
  console.log(number)
 
};



export const Vmodalopen=(e)=>{
  const btn = document.getElementById('view_profile_button');
  const alert = document.getElementById('profilealert');
  if (btn) btn.click();
  if (alert) alert.style.display='block';
}

export const Disableli=(e)=>{
  document.getElementById('complainsli')?.classList.add('divdisable')
  document.getElementById('leavepassli')?.classList.add('divdisable')
  document.getElementById('feedbackli')?.classList.add('divdisable')
  document.getElementById('attendanceli')?.classList.add('divdisable')
}

export const NODisableli=(e)=>{
  document.getElementById('complainsli')?.classList.remove('divdisable')
  document.getElementById('leavepassli')?.classList.remove('divdisable')
  document.getElementById('feedbackli')?.classList.remove('divdisable')
  document.getElementById('attendanceli')?.classList.remove('divdisable')
}

export const Tsidebar = () => {
  const location = useLocation();
  const activeRoute = location.pathname;
  const isact = activeRoute === '/vichla' ? 2 : activeRoute === '/temp' ? 3 : activeRoute === '/complains' ? 4 : activeRoute === '/attendance' ? 5 : 1;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const { state, dispatch } = useContext(noteContext);

  const handleGalleryUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const alertEl = document.getElementById('profilealert');
    if (file.size > 5 * 1024 * 1024) {
      if (alertEl) {
        alertEl.textContent = 'Please select an image smaller than 5 MB.';
        alertEl.style.display = 'block';
      }
      e.target.value = '';
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setUploadingPhoto(true);
    if (alertEl) {
      alertEl.textContent = 'Uploading profile photo...';
      alertEl.style.display = 'block';
    }
    try {
      const res = await axios.post(`${state.apiBase}/api/a/newupload`, formData, {
        headers: { 'auth-token': localStorage.getItem('token') }
      });
      if (alertEl) {
        alertEl.textContent = res.data.message || 'Profile photo updated!';
        alertEl.style.display = 'block';
      }
      if (res.data.response && res.data.url) {
        dispatch({ type: 'UPDATE_photo_url', payload: res.data.url });
      }
    } catch (err) {
      if (alertEl) {
        alertEl.textContent = err?.response?.data?.message || 'Photo upload failed. Please try PNG, JPG, or WebP.';
        alertEl.style.display = 'block';
      }
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [activeRoute]);

  const setact = () => {
    setMobileOpen(false);
  };

  const anotherclick = () => {
    setMobileOpen((prev) => !prev);
  };
  const navigate = useNavigate();
  const logout=async ()=>{
    localStorage.removeItem('token')
    localStorage.removeItem('room_no')
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    navigate("/signin")
 
  }

  const opencv2=async(e)=>{
    console.log("opencvinsidebar")
    document.getElementById('opencv2').disabled=true
    document.getElementById('sloader2').style.opacity=1
    const video = document.getElementById('cvideo')
    var vwidth = video.offsetWidth;
    var vheight = video.offsetHeight;
    let front=false
    function startVideo() {
        console.log("cvstarted")
        var constraints = { video: { facingMode: (front? "user" : "environment"), width: vwidth, height: vheight  } };
        navigator.mediaDevices.getUserMedia(constraints)
        .then(function(mediaStream) {
          video.srcObject = mediaStream;
          video.onloadedmetadata = function(e) {
          video.play();
          document.getElementById('sloader2').style.opacity=0
          // setrmessage("Now click on Capture button.")
          document.getElementById('stopcv2').disabled=false
      };
      })
      .catch(function(err) {
        console.log(err.name + ": " + err.message);
        document.getElementById('opencv2').disabled=false
        document.getElementById('sloader2').style.opacity=0
        const alertEl = document.getElementById('profilealert');
        if (alertEl) {
          alertEl.textContent = "Camera access denied or unavailable.";
          alertEl.style.display = 'block';
        }
      })
      
       
      }
       startVideo()
     

}
  
const stopcvfunc2=async(e)=>{
  console.log("stopcvfunxton started")
  // setrmessage("Wait...") 


  //  get photo of user
    const canvas=document.getElementById('canvas2')
    var videoEl = document.getElementById('cvideo');
    // setcwidth(videoEl.offsetWidth)
    console.log("che",canvas.height)
    canvas.getContext('2d').drawImage(videoEl, 0, 0, canvas.width, canvas.width);
   let image_data_url = canvas.toDataURL('image/jpeg');
    // data url of the image
    console.log(typeof(canvas));

    // stpping the camera
   let stream = videoEl.srcObject;
   if (stream) {
     let tracks = stream.getTracks();
     tracks.forEach(function(track) {
        track.stop();
      });
     videoEl.srcObject = null;
   }

    videoEl.style.backgroundImage=`url('${image_data_url}')`
    // document.getElementById('scanner').style.display='block'

    function base64ToBlob(base64, mime) 
{
mime = mime || '';
var sliceSize = 1024;
var byteChars = window.atob(base64);
var byteArrays = [];

for (var offset = 0, len = byteChars.length; offset < len; offset += sliceSize) {
    var slice = byteChars.slice(offset, offset + sliceSize);

    var byteNumbers = new Array(slice.length);
    for (var i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
    }

    var byteArray = new Uint8Array(byteNumbers);

    byteArrays.push(byteArray);
}

return new Blob(byteArrays, {type: mime});
}
var jpegFile64 = image_data_url.replace(/^data:image\/(png|jpeg);base64,/, "");
var jpegBlob = base64ToBlob(jpegFile64, 'image/jpeg');
console.log(typeof(jpegBlob))

const fileInput = document.getElementById('ifile2');

// Create a new File object
const myFile = new File([jpegBlob], 'myFile.jpg', {
type: 'image/jpeg',
lastModified: new Date(),
});
const dataTransfer = new DataTransfer();
dataTransfer.items.add(myFile);
fileInput.files = dataTransfer.files;
  
console.log("onselect")
const file = fileInput.files[0];
const formData = new FormData();
formData.append('file', file)


axios.post(`${state.apiBase}/api/a/newupload`, formData, {headers: {
  'auth-token': localStorage.getItem('token')
  }})
.then(res => { 
  console.log(res.data)
  const alertEl = document.getElementById('profilealert');
  if (alertEl) {
    alertEl.textContent = res.data.message || "Done";
    alertEl.style.display = 'block';
  }
  if (res.data.response && res.data.url) {
    dispatch({ type: 'UPDATE_photo_url', payload: res.data.url });
  }
  document.getElementById('opencv2').disabled=false
  document.getElementById('stopcv2').disabled=true
  console.log("ended f")
})
.catch(err => {
  console.error(err);
  const alertEl = document.getElementById('profilealert');
  if (alertEl) {
    alertEl.textContent = "Photo upload failed. Please try again.";
    alertEl.style.display = 'block';
  }
  document.getElementById('opencv2').disabled=false
  document.getElementById('stopcv2').disabled=true
})

 
     }

     const vpclicked=async(e)=>{
      setMobileOpen(false)
      document.getElementById('profilealert').style.display='none'
      document.getElementById('stopcv2').disabled=true
     }
  
  return (
   <>
    <div className={`mobile-topbar ${state.value?' ':'displaynone'}`}>
      <button id="hambutton" type="button" className="colbtn" aria-label="Toggle menu" onClick={anotherclick}>
        <div id="hb1" className={`bar-top ${mobileOpen ? 'bar-topr' : ''}`}></div>
        <div id="hb2" className={`bar-middle ${mobileOpen ? 'bar-middler' : ''}`}></div>
        <div id="hb3" className={`bar-bottom ${mobileOpen ? 'bar-bottomr' : ''}`}></div>
      </button>
      <div className="mobile-topbar-brand">
        <img src={plogo} alt="ABH Logo" />
        <span>Amarkantak Boys Hostel</span>
      </div>
    </div>

    {mobileOpen && (
      <div
        className="mobile-drawer-backdrop"
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
    )}
  
      <div id="sideid" className={`bckol ${state.value ? '' : 'displaynone'} ${mobileOpen ? 'mobile-drawer-open' : ''}`}>
        <div className="h-19.5" style={{ flexShrink: 0, width: '100%' }}>
        
          <Link 
            className="sidebar-brand-link"
            to='/home'
          >
            <img
              src={plogo}
              style={{ width: 38, height: 38, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1.5px solid rgba(45, 212, 191, 0.45)' }}
              alt="ABH Logo"
            />
            <div className="sidebar-brand-meta">
              <span className="sidebar-brand-title">ABH Hostel</span>
              <span className="sidebar-brand-sub">Student Portal</span>
            </div>
          </Link>
        </div>
        <hr />
        <div className="sidebar-nav-wrap">
          <div className="sidebar-section-label">Main Menu</div>
          <ul id="udlist">
            <li className="mt-0.5 w-full">
              <Link onClick={() => setact(1)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===1 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/home"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===1 && "bg-gradient-to-tl from-purple-700 to-pink-500"}` }>
              
                <HomeRoundedIcon className={`${isact===1?'whitess':'blackss'}`}/>

                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Dashboard
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="leavepassli">
              <Link onClick={() => setact(2)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===2 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/vichla"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===2 && "bg-gradient-to-tl from-purple-700 to-pink-500"}` }>
                <QrCodeRoundedIcon className={`${isact===2?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Leave Pass
                </span>
              </Link>
            </li>
           
            <li className="mt-0.5 w-full" id="complainsli">
              <Link onClick={() => setact(4)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===4 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/complains"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===4 && "bg-gradient-to-tl from-purple-700 to-pink-500"}` }>
                <CrisisAlertRoundedIcon className={`${isact===4?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Complains
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="attendanceli">
              <Link onClick={() => setact(5)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===5 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/attendance"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===5 && "bg-gradient-to-tl from-purple-700 to-pink-500"}` }>
                <MoveToInboxRoundedIcon className={`${isact===5?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Attendance
                </span>
              </Link>
            </li>
            <li className="mt-0.5 w-full" id="feedbackli">
              <Link onClick={() => setact(3)}
                className={`py-2.7 text-sm ease-nav-brand my-0 mx-4 flex items-center whitespace-nowrap px-4 font-semibold text-slate-700 transition-colors ${isact===3 && "shadow-soft-xl rounded-lg bg-white"}`}
                to="/temp"
              >
                <div className={`shadow-soft-2xl mr-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white bg-center stroke-0 text-center xl:p-2.5  ${isact===3 && "bg-gradient-to-tl from-purple-700 to-pink-500"}` }>
                <CalendarMonthIcon className={`${isact===3?'whitess':'blackss'}`}/>
                </div>
                <span className="ml-1 duration-300 opacity-100 pointer-events-none ease-soft">
                  Feedback
                </span>
              </Link>
            </li>
            {/* <li>
              <Link to="/about">about</Link>
            </li> */}
            
          </ul>
        </div>
        <div className="sidebar-footer">
          <div sidenav-card="">
            <div className="relative z-20 w-full p-3 text-left text-white">
              <div className="d-flex" style={{ alignItems: 'center' }}>
                <div className="vecdiv">
                  <img
                    className="vec2"
                    src={state.user_photo_url && state.user_photo_url.startsWith('http') ? state.user_photo_url : vec2}
                    alt="Profile"
                  />
                </div>
                <div className="contentdata">
                  <div className="onee onec">{state.user_name}</div>
                  <div className="tonee onec">{state.user_room && Number(state.user_room) > 0 ? `Room F-${state.user_room}` : 'Room Pending'}</div>
                </div>
              </div>
              <Link
                onClick={vpclicked}
                id="view_profile_button"
                className="inline-block w-full px-4 py-2 mb-0 font-bold text-center text-black uppercase transition-all ease-in bg-white border-0 rounded-lg leading-pro text-xs"
                data-bs-toggle="modal"
                data-bs-target="#user_profile"
                to="#"
              >
                View Profile
              </Link>
            </div>
          </div>

          <button
            type="button"
            className="inline-block w-full px-6 py-3 my-4 font-bold text-center uppercase align-middle transition-all ease-in rounded-lg select-none"
            style={{ marginBottom: 0, marginTop: 12 }}
            onClick={logout}
          >
            Sign Out
          </button>
        </div>
    </div>


                

    <div className="modal fade" id="user_profile" data-bs-backdrop="static" data-bs-keyboard="false"  tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
  <div className="modal-dialog modal-lg modal-dialog-centered">
    <div className="modal-content">
      <div className="modal-header">
        <h1 className="modal-title fs-5">Profile </h1>
        <button className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div className="modal-body">
      <div className="p-4 mb-4 text-sm text-green-800 rounded-lg bg-green-50 dark:bg-gray-800 dark:text-green-400" role="alert" id="profilealert">
      Complete your profile and upload photo.
</div>
        <div className="mbody d-flex">
         <div className="leftp">
         <div className="profile-card">
  <div className="profile-card-header">
    <img
      src={state.user_photo_url && state.user_photo_url.startsWith('http') ? state.user_photo_url : vec2}
      alt="Student avatar"
      style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.45)', marginBottom: 12, background: 'rgba(255,255,255,0.12)' }}
    />
    <h2 className="profile-card-title">{state.user_name}</h2>
    <span className="profile-card-email">{state.user_email}</span>
  </div>
  <div className="profile-card-body">
    <ul className="profile-card-details">
    <li className="profile-card-details-item">
        <span className="profile-card-details-label">Hostel :</span>
        <span className="profile-card-details-value">Amarkantak Boys Hostel</span>
      </li>
      <li className="profile-card-details-item">
        <span className="profile-card-details-label">Room :</span>
        <span className="profile-card-details-value">{state.user_room}</span>
      </li>
      <li className="profile-card-details-item">
        <span className="profile-card-details-label">Phone :</span>
        <span className="profile-card-details-value">{state.user_mobile}</span>
      </li>
    
    </ul>
  </div>
</div>
         </div>
         <div className="rightp">
         <input type="file" name="" id="ifile2" style={{display:"none"}} />
         <video id="cvideo" autoPlay muted></video>
                <div className="btnd mx-2">
                <button className='btn btn-secondary opencvbtn' id='opencv2' onClick={opencv2}>
                <div className="" style={{margin:"5px 10px"}}>
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-camera m-1" viewBox="0 0 16 16">
  <path d="M15 12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1.172a3 3 0 0 0 2.12-.879l.83-.828A1 1 0 0 1 6.827 3h2.344a1 1 0 0 1 .707.293l.828.828A3 3 0 0 0 12.828 5H14a1 1 0 0 1 1 1v6zM2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4H2z"/>
  <path d="M8 11a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5zm0 1a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0z"/>
</svg>Camera
</div>
<div className="loader" id='sloader2'></div>
            </button>
                <button id='stopcv2' className='btn btn-danger' onClick={stopcvfunc2}>Capture</button>
                </div>
                <label
                  htmlFor="student-gallery-upload"
                  style={{
                    marginTop: 12,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '9px 18px',
                    borderRadius: 10,
                    background: '#0f766e',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    cursor: uploadingPhoto ? 'not-allowed' : 'pointer',
                    opacity: uploadingPhoto ? 0.7 : 1,
                    width: '100%',
                    maxWidth: 300,
                  }}
                >
                  {uploadingPhoto ? 'Uploading...' : 'Upload from Gallery'}
                </label>
                <input
                  id="student-gallery-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={uploadingPhoto}
                  onChange={handleGalleryUpload}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 6 }}>
                  PNG, JPG, or WebP · Max 5 MB
                </div>
                <canvas id="canvas2" width="300px" height="300px" ></canvas>
         </div>
         </div>



      </div>
     
    </div>
  </div>
</div>
    </>
  );
};
