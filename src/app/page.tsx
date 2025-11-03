'use client';

import { ArrowRight, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useServiceWorker } from '@/hooks/useServiceWorker';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  const { requestNotificationPermission, triggerNotificationCheck, isServiceWorkerActive } = useServiceWorker();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Request notification permission when landing page loads
        const hasPermission = await requestNotificationPermission();
        console.log('Notification permission:', hasPermission);
        
        // Trigger initial service worker check after a short delay
        setTimeout(() => {
          triggerNotificationCheck();
        }, 3000);
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();

    // Set up periodic notification checks (every 30 minutes)
    const interval = setInterval(() => {
      triggerNotificationCheck();
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, [requestNotificationPermission, triggerNotificationCheck]);

  const handleGetStarted = () => {
    router.push('/auth/signup');
  };

  const handleSignIn = () => {
    router.push('/auth/login');
  };

  // Listen for service worker messages
  useEffect(() => {
    const handleServiceWorkerMessage = (event: MessageEvent) => {
      const { type, payload } = event.data;
      
      switch (type) {
        case 'BACKGROUND_NOTIFICATION':
          console.log('Background notification received:', payload);
          // You could show a toast or update UI here
          break;
        
        case 'SERVICE_WORKER_READY':
          console.log('Service worker is ready');
          break;
        
        case 'UPDATE_AVAILABLE':
          console.log('App update available');
          // Optionally show update notification to user
          break;
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);
    }

    return () => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 relative overflow-hidden">

      {/* Background Animation */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-indigo-600 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-5 pattern-grid"></div>

      {/* Service Worker Status Indicator (for development) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute top-4 right-4 z-20">
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            isServiceWorkerActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-yellow-100 text-yellow-800'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              isServiceWorkerActive ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            SW: {isServiceWorkerActive ? 'Active' : 'Inactive'}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        <div className="text-center max-w-2xl mx-auto">

          {/* Logo Section */}
          <div className="mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg mb-6 shadow-blue-500/25">
              <Package className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent mb-4">
              Equiptrack
            </h1>
            <p className="text-xl md:text-2xl text-blue-800 font-light leading-relaxed">
              Precision maintenance tracking for engineering excellence
            </p>
            
            {/* PWA Features Badge */}
            <div className="mt-4 inline-flex items-center gap-2 bg-white/50 backdrop-blur-sm px-3 py-1 rounded-full border border-blue-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-blue-600 font-medium">
                PWA Ready - Works Offline
              </span>
            </div>
          </div>

          {/* Buttons Section */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <button 
              onClick={handleGetStarted}
              className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-700 rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 hover:shadow-xl hover:scale-105 active:scale-95 shadow-blue-500/25 min-w-[180px]"
            >
              <span>Get Started Free</span>
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              
              {/* Shine effect */}
              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
            </button>

            <button 
              onClick={handleSignIn}
              className="inline-flex items-center justify-center px-8 py-3 text-lg font-semibold text-blue-700 bg-white/80 backdrop-blur-sm border border-blue-200 rounded-lg shadow-sm hover:shadow-md hover:bg-white transition-all duration-300 hover:scale-105 active:scale-95 min-w-[140px]"
            >
              Sign In
            </button>
          </div>

          {/* No credit card text */}
          <div className="text-center mb-12">
            <p className="text-blue-600/70 text-base">
               Start tracking in minutes
            </p>
            <p className="text-blue-500/60 text-sm mt-1">
              Installable app • Offline support • Push notifications
            </p>
          </div>

          {/* Quote Section */}
          <div className="mt-16 max-w-lg mx-auto">
            <div className="border-l-4 border-blue-400 pl-4 py-2 bg-white/30 backdrop-blur-sm rounded-r-lg border-t border-r border-b">
              <p className="text-blue-700/80 italic text-lg font-light">
                &quot;precision in maintenance and inventory keeping&quot;
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Install Prompt (optional) */}
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-md z-20">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg border border-blue-200 p-4 hidden" id="install-prompt">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Package className="w-6 h-6 text-blue-600 mr-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Install Equiptrack</p>
                <p className="text-xs text-gray-600">Use app offline with push notifications</p>
              </div>
            </div>
            <button 
              className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
              onClick={() => {
                // This would trigger the PWA install prompt
                document.getElementById('install-prompt')?.classList.add('hidden');
              }}
            >
              Install
            </button>
          </div>
        </div>
      </div>

      {/* Styles */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .pattern-grid {
          background-image: linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
      `}</style>
    </div>
  );
}