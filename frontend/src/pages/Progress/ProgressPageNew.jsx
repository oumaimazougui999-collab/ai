import React, { useState, useEffect } from 'react';
import progressService from '../../services/progressService';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';

const ProgressPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await progressService.getDashboardData();
        setData(result);
      } catch (err) {
        console.error('Progress fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '60vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ height: '3rem', width: '3rem', border: '2px solid #4f46e5', borderBottom: '2px solid transparent', borderRadius: '50%' }} />
      </div>
    );
  }

  const docProgress = data?.documentProgress || [];
  
  return (
    <div style={{ minHeight: '100vh', padding: '2rem' }}>
      <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#0f172a', marginBottom: '1rem' }}>
        Learning Progress
      </h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem', marginTop: '2rem' }}>
        <div style={{ borderRadius: '1.5rem', border: '1px solid #e0e7ff', padding: '1.5rem', background: 'linear-gradient(to br, #f5f3ff, #eef2ff)' }}>
          <p style={{ fontSize: '2.25rem', fontWeight: '900', color: '#0f172a' }}>{docProgress.length}</p>
          <p style={{ fontSize: '0.875rem', fontWeight: '700', color: '#475569', marginTop: '0.25rem' }}>Documents Studied</p>
        </div>
      </div>

      <div style={{ marginTop: '2rem', borderRadius: '1.5rem', border: '1px solid #e0e7ff', background: 'white', padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: '#0f172a', marginBottom: '1.5rem' }}>Document Progress</h2>
        
        {docProgress.length === 0 ? (
          <div style={{ display: 'flex', minHeight: '300px', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <p style={{ fontSize: '1.25rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>No progress yet</p>
              <p style={{ color: '#64748b' }}>Start studying documents to see your progress here.</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {docProgress.map((doc, idx) => (
              <div key={doc.documentId || idx} style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderRadius: '1rem', border: '1px solid #e0e7ff', background: 'linear-gradient(to r, rgba(245,243,255,0.5), rgba(238,242,255,0.5))', padding: '1.25rem' }}>
                <div style={{ display: 'flex', height: '3rem', width: '3rem', alignItems: 'center', justifyContent: 'center', borderRadius: '0.75rem', background: 'linear-gradient(to br, #4f46e5, #4338ca)', boxShadow: '0 10px 15px -3px rgba(79,70,229,0.2)' }}>
                  <span style={{ color: 'white', fontWeight: '900' }}>D</span>
                </div>
                <div style={{ flex: '1', minWidth: '0' }}>
                  <h3 style={{ fontWeight: '700', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.documentTitle || 'Untitled Document'}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                    <div style={{ flex: '1', height: '0.5rem', borderRadius: '9999px', backgroundColor: '#e0e7ff', overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: '9999px', background: 'linear-gradient(to r, #4f46e5, #4338ca)', width: `${doc.progress || 0}%`, transition: 'width 1s' }} />
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: '900', color: '#4338ca' }}>{doc.progress || 0}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressPage;
