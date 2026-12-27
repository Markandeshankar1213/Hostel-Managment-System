import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

export const Admincomplains = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [complains, setComplains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplains = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/ad/allcomplains`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.allcomps)) {
        setComplains(json.allcomps);
      } else {
        setError(json.message || 'Unable to load complaints.');
      }
    } catch (err) {
      setError('Cannot connect to backend server (port 5000).');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    dispatch({ type: 'UPDATE_VALUE', payload: false });
    dispatch({ type: 'UPDATE_AVALUE', payload: true });
    if (localStorage.getItem('admintoken')) {
      fetchComplains();
    } else {
      navigate('/signin');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="one two fourth justify-content-center calcby">
      <div className="relative flex flex-col min-w-0 break-words bg-white shadow-soft-xl rounded-2xl bg-clip-border h100 p-4">
        <div className="relative overflow-x-auto sm:rounded-lg">
          <div className="reloadhistorydiv">
            <p>Pending Complaints ({complains.length})</p>
            <div className="sbTnsdiv">
              <button
                className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={fetchComplains}
                title="Refresh complaints"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                  <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 mb-4 text-sm text-red-800 rounded-lg bg-red-50" role="alert">
              {error}
            </div>
          )}

          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3">Room</th>
                <th scope="col" className="px-6 py-3">Student</th>
                <th scope="col" className="px-6 py-3">Category</th>
                <th scope="col" className="px-6 py-3">Description</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">Loading complaints...</td>
                </tr>
              ) : complains.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center">No pending complaints.</td>
                </tr>
              ) : (
                complains.map((c) => (
                  <tr key={c._id} className="bg-white border-b">
                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                      Room {c.room_no}
                    </th>
                    <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>{c.name}</td>
                    <td className="px-6 py-4">{c.catagory}</td>
                    <td className="px-6 py-4">{c.description}</td>
                    <td className="px-6 py-4">
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        background: '#fef3c7',
                        color: '#92400e'
                      }}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {c.date ? new Date(c.date).toLocaleDateString('en-IN') : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
