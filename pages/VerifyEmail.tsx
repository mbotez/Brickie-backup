
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface VerifyEmailProps {
  onVerify: (userId: string) => Promise<boolean>;
}

export const VerifyEmail: React.FC<VerifyEmailProps> = ({ onVerify }) => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const verificationAttempted = useRef(false);

  useEffect(() => {
    const performVerify = async () => {
      // Guard against multiple calls if userId is available and we haven't tried yet
      if (userId && !verificationAttempted.current) {
        verificationAttempted.current = true;
        const success = await onVerify(userId);
        if (success) {
          setStatus('success');
          // Navigate away after a short delay to show the success state
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 2000);
        } else {
          setStatus('error');
        }
      }
    };
    performVerify();
  }, [userId, onVerify, navigate]);

  return (
    <div className="max-w-md mx-auto py-20 text-center animate-fade-in">
      <div className="bg-white p-12 rounded-[3.5rem] border border-stone-200 shadow-brickie space-y-8">
        {status === 'verifying' && (
          <>
            <div className="w-16 h-16 border-4 border-salmon/20 border-t-salmon rounded-full animate-spin mx-auto"></div>
            <h2 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter">Verifying your email...</h2>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto">✓</div>
            <h2 className="text-3xl font-display font-black text-stone-900 uppercase tracking-tighter">Verified & Signed In</h2>
            <p className="text-stone-500 font-medium italic">Your email has been confirmed. You are now logged in automatically. Redirecting to your dashboard...</p>
            <button 
              onClick={() => navigate('/')}
              className="w-full bg-salmon text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-xl"
            >
              Go to Dashboard
            </button>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-4xl mx-auto">!</div>
            <h2 className="text-2xl font-display font-black text-stone-900 uppercase tracking-tighter">Verification Failed</h2>
            <p className="text-stone-500 font-medium italic">We couldn't verify this account. The link may have expired or is invalid.</p>
            <button 
              onClick={() => navigate('/')}
              className="w-full bg-stone-900 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs shadow-xl"
            >
              Go Home
            </button>
          </>
        )}
      </div>
    </div>
  );
};
