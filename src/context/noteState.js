import { useReducer } from "react";
import noteContext from "./noteContext";

const rawApiUrl = (process.env.REACT_APP_API_URL || "").trim().replace(/\/+$/, "");

const defaultHost =
    process.env.REACT_APP_BACKEND_HOST ||
    (typeof window !== "undefined" && window.location.hostname
        ? window.location.hostname
        : "localhost");

const defaultPort = process.env.REACT_APP_BACKEND_PORT || "5000";

const defaultProtocol =
    typeof window !== "undefined" && window.location.protocol === "https:"
        ? "https:"
        : "http:";

const apiBase = rawApiUrl || `${defaultProtocol}//${defaultHost}:${defaultPort}`;

const initialState = {
    value: false,
    adminsidebar: false,
    user_name:"User",
    user_room:"0",
    user_mobile:"9876543210",
    user_email:"user@example.com",
    user_photo_url:"vec2.jpg",
    admin_name:"Hostel Admin",
    admin_email:"",
    admin_role:"admin",
    admin_photo_url:"vec2.jpg",
    backend: defaultHost,
    port: defaultPort,
    apiBase
    
  };
  function reducer(state, action) {
    switch (action.type) {
      case 'UPDATE_VALUE':
        return { ...state, value: action.payload };
      case 'UPDATE_AVALUE':
        return { ...state, adminsidebar: action.payload };
      case 'UPDATE_NAME':
        return { ...state, user_name: action.payload };
      case 'UPDATE_EMAIL':
        return { ...state, user_email: action.payload };
      case 'UPDATE_MOBILE':
        return { ...state, user_mobile: action.payload };
      case 'UPDATE_room':
        return { ...state, user_room: action.payload };
      case 'UPDATE_photo_url':
        return { ...state, user_photo_url: action.payload };
      case 'UPDATE_ADMIN_PROFILE':
        return {
          ...state,
          admin_name: action.payload.name ?? state.admin_name,
          admin_email: action.payload.email ?? state.admin_email,
          admin_role: action.payload.role ?? state.admin_role,
          admin_photo_url: action.payload.photo_url ?? state.admin_photo_url,
        };
      
      default:
        return state;
    }
  }

const NoteState =(props)=>{
 
    const [state, dispatch] = useReducer(reducer, initialState);

    return (
        <noteContext.Provider value={{state,dispatch}}>
            {props.children}
        </noteContext.Provider>
    )
}

export default NoteState;

