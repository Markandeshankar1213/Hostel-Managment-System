import React, { useState,useEffect,useContext } from 'react'
import { Link, useNavigate } from "react-router-dom";
import noteContext from '../context/noteContext'
import foodBanner from './static/food1.jpg';
import tree from './static/abh-rocket.jpg';
import photo1 from './static/cit-campus.jpg';
import photo2 from './static/cit-sports.jpg';
import photo3 from './static/cultural1.png';
import photo4 from './static/cit-plantation.jpg';
import {Vmodalopen,Disableli,NODisableli} from './tsidebar'
import PriceChangeRoundedIcon from '@mui/icons-material/PriceChangeRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import PointOfSaleRoundedIcon from '@mui/icons-material/PointOfSaleRounded';

import FoodBankRoundedIcon from '@mui/icons-material/FoodBankRounded';
export const Home = () => {
  const { state, dispatch } = useContext(noteContext);
  const [count, setCount] = useState(0);
  const [user_fname, setuser_fname] = useState("User");
  const [user_room, setuser_room] = useState(0);
  const [user_photourl, setuser_photourl] = useState(0);
  const [sroom,setsroom]=useState()
  const [sfloor,setfloor]=useState("Ground")
  const [sname,setsname]=useState()
  const [roombook_alert,setroombook_alert]=useState("displaynone")
  const [roombook_grid,setroombook_grid]=useState("displaynone")
  const [announcements, setAnnouncements] = useState([])
  const [messBill, setMessBill] = useState({ total: 0, used: 0, last: 0, left: 0, status: 'Active', activeFrom: null })

  const getMessBill = async () => {
    try {
      const response = await fetch(`${state.apiBase}/api/m/mybill`, {
        method: 'get',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('token')
        }
      });
      const json = await response.json();
      if (json.response && json.bill) {
        setMessBill(json.bill);
      }
    } catch (err) {
      console.error("Failed to fetch mess bill:", err);
    }
  };

  const formatINR = (val) => {
    const n = Number(val || 0);
    return `₹${n.toLocaleString('en-IN')}`;
  };

  const getAnnouncements = async () => {
    try {
      const response = await fetch(`${state.apiBase}/api/an/all`);
      const json = await response.json();
      if (json.response && Array.isArray(json.announcements)) {
        setAnnouncements(json.announcements);
      }
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
    }
  };

  const navigate = useNavigate();
  useEffect(() => {
  console.log("useeffect")
 
  if(localStorage.getItem('token')){
    console.log("dothis")
    dothis()
    getuserdata()
    getroomnumbers()
    getAnnouncements()
    getMessBill()
    setCount(100);
  }
  else{
    dothis()
     navigate("/signin")
  }
},[]);
 
 function dothis(){
  dispatch({ type: 'UPDATE_VALUE', payload: true });
  dispatch({ type: 'UPDATE_AVALUE', payload: false });
 }

const getuserdata = async () => {
  try {
    const response = await fetch(`${state.apiBase}/api/auth/getuser`, {
      method: 'get',
      headers: {
        'Content-Type': 'application/json',
        'auth-token': localStorage.getItem('token')
      },
    });
    let json = await response.json();
    console.log(json, json.userkaname);
    setsname(json.userkaname);
    if (json.response) {
      dispatch({ type: 'UPDATE_NAME', payload: json.user.name });
      if (json.room_no !== undefined && json.room_no !== null) {
        localStorage.setItem('room_no', json.room_no);
      }
      dispatch({ type: 'UPDATE_EMAIL', payload: json.user.email });
      dispatch({ type: 'UPDATE_MOBILE', payload: json.user.mobile });
      dispatch({ type: 'UPDATE_room', payload: json.room_no });
      if (json.user.photo_url) {
        dispatch({ type: 'UPDATE_photo_url', payload: `${state.apiBase}/api/a/newupload/${json.user.photo_url}` });
      }
      NODisableli();
    } else {
      setroombook_alert("");
      setroombook_grid("");
      Disableli();
    }

    if (json.response && !json.user.photo_url) {
      Vmodalopen(json);
    }
  } catch (err) {
    console.error("Failed to fetch user data:", err);
  }
}
const getroomnumbers = async () => {
  try {
    const response = await fetch(`${state.apiBase}/api/b/roomnumbers`, {
      method: 'get',
      headers: {
        'Content-Type': 'application/json',
        'auth-token': localStorage.getItem('token')
      },
    });
    let json = await response.json();
    console.log(json);

    if (Array.isArray(json)) {
      for (let i = 0; i < json.length; i++) {
        const roomEl = document.getElementById('r' + json[i]);
        if (roomEl) {
          roomEl.style.backgroundColor = '#04d304';
          roomEl.classList.add('divdisable');
        }
      }
    }
  } catch (err) {
    console.error("Failed to fetch room numbers:", err);
  }
}


const handle = async (e) => {
  e.preventDefault();
  const alertEl = document.getElementById('roombookingalert');
  if (!sroom) {
    if (alertEl) {
      alertEl.textContent = "Please select a room first.";
      alertEl.style.opacity = 1;
    }
    return;
  }
  const roomno = parseInt(sroom, 10);
  try {
    const response = await fetch(`${state.apiBase}/api/b/bookroom`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'auth-token': localStorage.getItem('token')
      },
      body: JSON.stringify({ room: roomno })
    });
    const json = await response.json();
    console.log(json);
    if (json.response) {
      if (alertEl) {
        alertEl.textContent = `${json.message} Wait...`;
        alertEl.style.opacity = 1;
      }
      setTimeout(function () {
        navigate("/signin");
      }, 3000);
    } else {
      if (alertEl) {
        alertEl.textContent = json.message;
        alertEl.style.opacity = 1;
      }
    }
  } catch (err) {
    if (alertEl) {
      alertEl.textContent = "Unable to connect to server.";
      alertEl.style.opacity = 1;
    }
  }
}

const handlegender = (e) => {
  const roomno = e.target.value;
  const parsed = parseInt(roomno, 10);
  if (parsed >= 100 && parsed < 200) {
    setfloor("First");
  } else if (parsed >= 200 && parsed < 300) {
    setfloor("Second");
  } else {
    setfloor("Ground");
  }
  setsroom(roomno);
}
   
const getGreeting = () => {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
};

const todayIST = new Date().toLocaleDateString('en-IN', {
  timeZone: 'Asia/Kolkata',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

const displayName = (state.user_name && state.user_name !== 'User' ? state.user_name : sname) || 'Student';
const hasRoom = Boolean(state.user_room && Number(state.user_room) > 0);
const messPct = messBill.total > 0 ? Math.min(100, Math.round((messBill.used / messBill.total) * 100)) : 0;

  return (
   <>
<div className="exec-topbar">
  <div>
    <div className="exec-topbar-eyebrow">Amarkantak Boys Hostel</div>
    <h1 className="exec-topbar-title">{getGreeting()}, {displayName}</h1>
    <p className="exec-topbar-sub">{todayIST} · Student Residence Dashboard</p>
  </div>
  <div className="exec-topbar-right">
    <span className={`exec-status-badge ${hasRoom ? '' : 'badge-pending'}`}>
      <span className="exec-status-dot"></span>
      {hasRoom ? `Room F-${state.user_room}` : 'Room Booking Pending'}
    </span>
  </div>
</div>

{hasRoom && (
  <div className="exec-quick-links">
    <Link to="/vichla" className="exec-quick-pill pill-primary">Apply Gate Pass</Link>
    <Link to="/attendance" className="exec-quick-pill">Mark Attendance</Link>
    <Link to="/complains" className="exec-quick-pill">Report Issue</Link>
    <Link to="/temp" className="exec-quick-pill">Share Feedback</Link>
  </div>
)}

<div id='roombookalert' className={`${roombook_alert} p-4 mt-5 text-sm text-yellow-800 rounded-lg bg-yellow-50 dark:bg-gray-800 dark:text-yellow-300 `} role="alert" >
  <span className="font-medium"></span> Welcome {sname}, please select and confirm your room below to unlock all hostel services.
</div>
    <div className="one two firstinhome">
      
   <div className="flex flex-wrap mt-6 -mx-3 billoone" style={{width:"100%"}} >
<div className="w-half px-3 mb-6 lg:mb-0 lg:flex-none ww50" >
<div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border" id="fb50">
<div className="flex-auto p-4">
<div className="flex flex-wrap -mx-3 twrem">
<div className="max-w-full px-3 lg:w-1/2 lg:flex-none">
<div className="flex flex-col h-full">
<span className="hero-tag">Official Residence</span>
<h5 className="font-bold">Amarkantak Boys Hostel</h5>
<p className="mb-12">Accommodation is allotted to enrolled institute residents based on availability. Manage passes, mess balances, and notices seamlessly.</p>
<div className="hero-stat-row">
  <div className="hero-mini-stat">
    <div className="hero-mini-stat-label">Block</div>
    <div className="hero-mini-stat-val">ABH Campus</div>
  </div>
  <div className="hero-mini-stat">
    <div className="hero-mini-stat-label">Allotment</div>
    <div className="hero-mini-stat-val">{hasRoom ? `Room F-${state.user_room}` : 'Pending'}</div>
  </div>
</div>
</div>
</div>
<div className="max-w-full px-3 mt-12 ml-auto text-center lg:mt-0 lg:w-5/12 lg:flex-none mbhh">
<div className="h-full rounded-xl" style={{ overflow: 'hidden', background: 'linear-gradient(155deg, #0f1d2e 0%, #0f766e 100%)' }}>
<div className="relative flex items-center justify-center h-full">
<img className="relative z-20 w-full h-full" style={{ objectFit: 'cover', display: 'block', borderRadius: 12 }} src={tree} alt="Amarkantak Boys Hostel" />
</div>
</div>
</div>
</div>
</div>
</div>
</div>
<div className="w-half px-3 lg:flex-none belo50">
<div className="border-black/12.5 shadow-soft-xl relative flex h-full min-w-0 flex-col break-words rounded-2xl border-0 border-solid bg-white bg-clip-border p-4" id='underb50'>
<div className="relative h-full overflow-hidden bg-cover rounded-xl bckk">
<span className="absolute top-0 left-0 w-full h-full bg-center bg-cover bg-gradient-to-tl from-gray-900 to-slate-800 opacity-80"></span>
<div className="relative z-10 flex flex-col flex-auto h-full">
{/* <h5 className="pt-2 mb-6 font-bold text-white">Gallery</h5> */}
<div id='announceslist' >
<div id="carouselExampleCaptions" className="carousel slide">
  <div className="carousel-indicators">
    <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="0" className="active" aria-current="true" aria-label="Slide 1"></button>
    <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="1" aria-label="Slide 2"></button>
    <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="2" aria-label="Slide 3"></button>
    <button type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide-to="3" aria-label="Slide 4"></button>
  </div>
  <div className="carousel-inner">
    <div className="carousel-item active">
      <img src={photo1} className="d-block w-100" alt="Chhattisgarh Institute of Technology" style={{ height: 260, objectFit: 'cover', objectPosition: 'center' }} />
    </div>
    <div className="carousel-item">
      <img src={photo2} className="d-block w-100" alt="CIT Annual Sports Meet" style={{ height: 260, objectFit: 'cover', objectPosition: 'center' }} />
    </div>
    <div className="carousel-item">
      <img src={photo3} className="d-block w-100" alt="Hostel gallery" style={{ height: 260, objectFit: 'cover', objectPosition: 'center' }} />
    </div>
    <div className="carousel-item">
      <img src={photo4} className="d-block w-100" alt="CIT Green Campus Plantation Drive" style={{ height: 260, objectFit: 'cover', objectPosition: 'center' }} />
    </div>
  </div>
  <button className="carousel-control-prev" type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide="prev">
    <span className="carousel-control-prev-icon" aria-hidden="true"></span>
    <span className="visually-hidden">Previous</span>
  </button>
  <button className="carousel-control-next" type="button" data-bs-target="#carouselExampleCaptions" data-bs-slide="next">
    <span className="carousel-control-next-icon" aria-hidden="true"></span>
    <span className="visually-hidden">Next</span>
  </button>
</div>
  


 

</div>

</div>





</div>
</div>
</div>
</div>
   </div>
   <div className={`one ${roombook_grid}`} id='roombookpaytm' >
   <div className="flex flex-wrap mt-6 -mx-3 billoone">
<div className="w-half px-3 mb-6 lg:mb-0 lg:flex-none ww50">
<div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border">
<div className="flex-auto p-4">
<div className="flex flex-wrap -mx-3">
<div className="max-w-full px-3 lg:w-1/2 lg:flex-none maxwphul" style={{width:"100%"}}>
<div className="">
  <div className="m0 flex slktroom">
  <p className="m0 plzslkt" style={{fontWeight: 700, fontSize: '1.05rem', color: '#0f172a'}}>Select Your Room</p>
  <div style={{display:'flex', gap:12, fontSize:'0.75rem', color:'#64748b', alignItems:'center'}}>
    <span style={{display:'inline-flex', alignItems:'center', gap:5}}><i style={{width:10,height:10,borderRadius:3,background:'#fff',border:'1.5px solid #cbd5e1',display:'inline-block'}}></i>Available</span>
    <span style={{display:'inline-flex', alignItems:'center', gap:5}}><i style={{width:10,height:10,borderRadius:3,background:'#0f766e',display:'inline-block'}}></i>Selected</span>
    <span style={{display:'inline-flex', alignItems:'center', gap:5}}><i style={{width:10,height:10,borderRadius:3,background:'#10b981',display:'inline-block'}}></i>Booked</span>
  </div>
 
  </div>
 <form action="" className='parent'>
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r1" value="01"/>
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r2" value="02"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r3" onChange={handlegender} value="03"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r4" onChange={handlegender} value="04"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r5" onChange={handlegender} value="05"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r6" onChange={handlegender} value="06"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r7" onChange={handlegender} value="07"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r8" onChange={handlegender} value="08"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r9" onChange={handlegender} value="09"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r10" onChange={handlegender} value="10"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r11" onChange={handlegender} value="11"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r12" onChange={handlegender} value="12"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r13" onChange={handlegender} value="13"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r14" onChange={handlegender} value="14"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r15" onChange={handlegender} value="15"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r16" onChange={handlegender} value="16"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r17" onChange={handlegender} value="17"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r18" onChange={handlegender} value="18"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r19" onChange={handlegender} value="19"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r20" onChange={handlegender} value="20"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r21" onChange={handlegender} value="21"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r22" onChange={handlegender} value="22"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r23" onChange={handlegender} value="23"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r24" onChange={handlegender} value="24"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r25" onChange={handlegender} value="25"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r26" onChange={handlegender} value="26"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r27" onChange={handlegender} value="27"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r28" onChange={handlegender} value="28"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r29" onChange={handlegender} value="29"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r30" onChange={handlegender} value="30"/>
  
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r101" value="101"/>
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r102" value="102"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r103" onChange={handlegender} value="103"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r104" onChange={handlegender} value="104"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r105" onChange={handlegender} value="105"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r106" onChange={handlegender} value="106"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r107" onChange={handlegender} value="107"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r108" onChange={handlegender} value="108"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r109" onChange={handlegender} value="109"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r110" onChange={handlegender} value="110"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r111" onChange={handlegender} value="111"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r112" onChange={handlegender} value="112"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r113" onChange={handlegender} value="113"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r114" onChange={handlegender} value="114"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r115" onChange={handlegender} value="115"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r116" onChange={handlegender} value="116"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r117" onChange={handlegender} value="117"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r118" onChange={handlegender} value="118"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r119" onChange={handlegender} value="119"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r120" onChange={handlegender} value="120"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r121" onChange={handlegender} value="121"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r122" onChange={handlegender} value="122"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r123" onChange={handlegender} value="123"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r124" onChange={handlegender} value="124"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r125" onChange={handlegender} value="125"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r126" onChange={handlegender} value="126"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r127" onChange={handlegender} value="127"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r128" onChange={handlegender} value="128"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r129" onChange={handlegender} value="129"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r130" onChange={handlegender} value="130"/>
 
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r201" value="201"/>
  <input type="radio" onChange={handlegender} className='roomcheckbox' name="Ground" id="r202" value="202"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r203" onChange={handlegender} value="203"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r204" onChange={handlegender} value="204"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r205" onChange={handlegender} value="205"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r206" onChange={handlegender} value="206"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r207" onChange={handlegender} value="207"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r208" onChange={handlegender} value="208"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r209" onChange={handlegender} value="209"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r210" onChange={handlegender} value="210"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r211" onChange={handlegender} value="211"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r212" onChange={handlegender} value="212"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r213" onChange={handlegender} value="213"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r214" onChange={handlegender} value="214"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r215" onChange={handlegender} value="215"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r216" onChange={handlegender} value="216"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r217" onChange={handlegender} value="217"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r218" onChange={handlegender} value="218"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r219" onChange={handlegender} value="219"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r220" onChange={handlegender} value="220"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r221" onChange={handlegender} value="221"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r222" onChange={handlegender} value="222"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r223" onChange={handlegender} value="223"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r224" onChange={handlegender} value="224"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r225" onChange={handlegender} value="225"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r226" onChange={handlegender} value="226"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r227" onChange={handlegender} value="227"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r228" onChange={handlegender} value="228"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r229" onChange={handlegender} value="229"/>
  <input type="radio" className='roomcheckbox' name="Ground" id="r230" onChange={handlegender} value="230"/>
 
 </form> 
</div>
</div>

</div>
</div>
</div>
</div>
<div className="w-half px-3 lg:flex-none belo50">
<div className="border-black/12.5 shadow-soft-xl relative flex h-full min-w-0 flex-col break-words rounded-2xl border-0 border-solid bg-white bg-clip-border p-4">
<div className="relative h-full overflow-hidden bg-cover rounded-xl thisisbgcv">
<span className="absolute top-0 left-0 w-full h-full bg-center bg-cover bg-gradient-to-tl from-gray-900 to-slate-800 opacity-80 "></span>
<div className="relative z-10 flex flex-col flex-auto h-full p-4">
<h5 className="pt-2 mb-6 font-bold text-white">Amarkantak Boys Hostel</h5>
<p className="txtw ">You have selected room number {sroom}</p>
<div>
<div className='d-flex rdetails'>
  <p className='stdd'>Name : <span className='hstdd'>{sname}</span></p>
  <p className='stdd'>Hostel : <span className='hstdd'>ABH</span></p>
</div>
<div className='d-flex rdetails'>
  <p className='stdd'>Room no : <span className='hstdd'>{sroom}</span></p>
  <p className='stdd'>Floor : <span className='hstdd'>{sfloor}</span></p>
 
</div></div>
<div id='roombookingalert' className="p-3 text-sm text-gray-800 rounded-lg bg-gray-50 dark:bg-gray-800 dark:text-gray-300" role="alert">
Hello!
</div>
<form onSubmit={handle}>
 
 
    <input type="hidden" className="form-control" id="password" value={sroom || ""} readOnly />
  
 
    <a className="mt-auto mb-0 font-semibold leading-normal text-white group text-sm" href="#" onClick={handle}>
Next
<i className="fas fa-arrow-right ease-bounce text-sm group-hover:translate-x-1.25 ml-1 leading-normal transition-all duration-200" aria-hidden="true"></i>
</a>
</form>


</div>
</div>
</div>
</div>
</div>
   </div>
   
 <div className="one third">
<div className="flex flex-wrap mt-6 -mx-3 thirdbloon">
<div className=" px-3 mt-0 mb-6 lg:mb-0 lg:flex-none panjwta">
<div className="border-black/12.5 shadow-soft-xl relative z-20 flex min-w-0 flex-col break-words rounded-2xl border-0 border-solid bg-white bg-clip-border">
<div className="flex-auto p-4">
<div className="mess-banner" style={{ backgroundImage: `url(${foodBanner})` }}>
  <div className="mess-banner-content">
    <div>
      <div className="mess-banner-eyebrow">ABH Dining Hall</div>
      <h6 className="mess-banner-title">Mess Account Ledger</h6>
      <p className="mess-banner-sub">
        {messBill.activeFrom ? `Active since ${new Date(messBill.activeFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Updated live by hostel administration'}
      </p>
    </div>
    <span style={{
      padding: '4px 11px',
      borderRadius: '999px',
      fontSize: '0.72rem',
      fontWeight: 700,
      background: messBill.status === 'Active' ? 'rgba(16, 185, 129, 0.92)' : 'rgba(245, 158, 11, 0.92)',
      color: '#ffffff',
      flexShrink: 0
    }}>
      {messBill.status}
    </span>
  </div>
</div>
<div className="px-1" style={{ marginTop: 6, marginBottom: 14 }}>
  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#475569', marginBottom: 6, fontWeight: 600 }}>
    <span>Balance Utilization</span>
    <span className="tabular-nums" style={{ color: '#0f766e' }}>{messPct}%</span>
  </div>
  <div style={{ height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
    <div style={{
      height: '100%',
      borderRadius: 999,
      width: `${messPct}%`,
      background: 'linear-gradient(135deg, #0f766e, #14b8a6)',
      transition: 'width 0.4s ease'
    }}></div>
  </div>
  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 5 }}>
    {messBill.total > 0 ? `${formatINR(messBill.used)} utilized of ${formatINR(messBill.total)} total credit` : 'Mess balance will appear once assigned by the warden.'}
  </div>
</div>
<div className="w-full px-1 mx-auto max-w-screen-2xl">
<div className="flex flex-wrap mt-0 -mx-1 flex-star">
<div className="flex-none w-1/4 max-w-full px-1 mt-0 koiv">
<div className="mess-stat-tile">
<div className="flex mb-1 wrapping" style={{ alignItems: 'center' }}>
<div className="flex items-center justify-center mr-2 text-center rounded wrem kpi-chip-teal">
<FoodBankRoundedIcon sx={{ fontSize: 16 }} />
</div>
<p className="mb-0 font-semibold leading-tight text-xs" style={{ color: '#64748b' }}>Last</p>
</div>
<h4 className="font-rs">{formatINR(messBill.last)}</h4>
</div>
</div>
<div className="flex-none w-1/4 max-w-full px-1 mt-0 koiv">
<div className="mess-stat-tile">
<div className="flex mb-1 wrapping" style={{ alignItems: 'center' }}>
<div className="flex items-center justify-center mr-2 text-center rounded wrem kpi-chip-amber">
<AccountBalanceWalletRoundedIcon sx={{ fontSize: 16 }} />
</div>
<p className="mb-0 font-semibold leading-tight text-xs" style={{ color: '#64748b' }}>Used</p>
</div>
<h4 className="font-rs">{formatINR(messBill.used)}</h4>
</div>
</div>
<div className="flex-none w-1/4 max-w-full px-1 mt-0 koiv">
<div className="mess-stat-tile">
<div className="flex mb-1 wrapping" style={{ alignItems: 'center' }}>
<div className="flex items-center justify-center mr-2 text-center rounded wrem kpi-chip-emerald">
<AccountBalanceRoundedIcon sx={{ fontSize: 16 }} />
</div>
<p className="mb-0 font-semibold leading-tight text-xs" style={{ color: '#64748b' }}>Left</p>
</div>
<h4 className="font-rs" style={{ color: '#059669' }}>{formatINR(messBill.left)}</h4>
</div>
</div>
<div className="flex-none w-1/4 max-w-full px-1 mt-0 koiv">
<div className="mess-stat-tile">
<div className="flex mb-1 wrapping" style={{ alignItems: 'center' }}>
<div className="flex items-center justify-center mr-2 text-center rounded wrem kpi-chip-danger">
<PriceChangeRoundedIcon sx={{ fontSize: 16 }} />
</div>
<p className="mb-0 font-semibold leading-tight text-xs" style={{ color: '#64748b' }}>Total</p>
</div>
<h4 className="font-rs">{formatINR(messBill.total)}</h4>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
<div className="w-full max-w-full px-3 mt-0 lg:flex-none chewta">
<div className="border-black/12.5 shadow-soft-xl relative z-20 flex min-w-0 flex-col break-words rounded-2xl border-0 border-solid bg-white bg-clip-border bdrbl">
<div className="border-black/12.5 mb-0 rounded-t-2xl border-b-0 border-solid bg-white p-6 pb-0 ann-header-bar">
<h4 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 800 }}>Hostel Notices</h4>
<span className="ann-count-pill">{announcements.length} {announcements.length === 1 ? 'Notice' : 'Notices'}</span>
</div>
<div className="flex-auto p-4 thisisannounces">
<div>
<ul className='thisisul' id='ulof'>
  {announcements.length === 0 ? (
    <li className='text-whit twl' style={{ textAlign: 'center', color: '#64748b' }}>
      No announcements posted yet.
    </li>
  ) : (
    announcements.map((a) => {
      const badgeMap = {
        Urgent: { bg: '#fee2e2', color: '#991b1b', border: '#ef4444' },
        Mess: { bg: '#fef3c7', color: '#92400e', border: '#f59e0b' },
        Event: { bg: '#eef2ff', color: '#3730a3', border: '#4f46e5' },
        Maintenance: { bg: '#e0f2fe', color: '#075985', border: '#0ea5e9' },
        General: { bg: '#f1f5f9', color: '#334155', border: '#64748b' }
      };
      const st = badgeMap[a.category] || badgeMap.General;
      return (
        <li
          key={a._id}
          className='text-whit twl'
          style={{ borderLeftColor: st.border }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
            <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>{a.title}</strong>
            <span style={{ background: st.bg, color: st.color, padding: '2px 9px', borderRadius: '999px', fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>
              {a.category}
            </span>
          </div>
          <div style={{ whiteSpace: 'pre-wrap' }}>{a.message}</div>
          {a.date && (
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 6 }}>
              {new Date(a.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
            </div>
          )}
        </li>
      );
    })
  )}
</ul>

</div>
</div>
</div>
</div>
</div>
  
</div> 
  
   </>
    
  )
}
