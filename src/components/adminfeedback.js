import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import noteContext from '../context/noteContext';

export const Adminfeedback = () => {
  const { state, dispatch } = useContext(noteContext);
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeedbacks = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`http://${state.backend}:${state.port}/api/f/feedback`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'auth-token': localStorage.getItem('admintoken')
        }
      });
      const json = await response.json();
      if (json.response && Array.isArray(json.feedbacks)) {
        setFeedbacks([...json.feedbacks].reverse());
      } else {
        setError(json.message || 'Unable to load feedback.');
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
      fetchFeedbacks();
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
            <p>Student Feedback ({feedbacks.length})</p>
            <div className="sbTnsdiv">
              <button
                type="button"
                className="text-black bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm p-2.5 text-center inline-flex items-center"
                onClick={fetchFeedbacks}
                title="Refresh feedback"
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
                <th scope="col" className="px-6 py-3">Student</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Subject</th>
                <th scope="col" className="px-6 py-3">Message</th>
                <th scope="col" className="px-6 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center">Loading feedback...</td>
                </tr>
              ) : feedbacks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center">No feedback submitted yet.</td>
                </tr>
              ) : (
                feedbacks.map((f) => (
                  <tr key={f._id} className="bg-white border-b">
                    <td className="px-6 py-4" style={{ fontWeight: 600, color: '#0f172a' }}>{f.name}</td>
                    <td className="px-6 py-4">{f.email}</td>
                    <td className="px-6 py-4" style={{ fontWeight: 500, color: '#334155' }}>{f.title}</td>
                    <td className="px-6 py-4">{f.message}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {f.date ? new Date(f.date).toLocaleDateString('en-IN') : '-'}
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
