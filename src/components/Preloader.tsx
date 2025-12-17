import Image from 'next/image';
import { usePengaturanUmumContext } from '@/contexts/PengaturanUmumContext';

const Preloader = () => {
  const { pengaturan } = usePengaturanUmumContext();
  const hasLogo = pengaturan?.logo;
  
  return (
    <div className="fixed inset-0 z-[99999] bg-gradient-to-b from-[#f0f5ff] to-white flex items-center justify-center">
      {/* Aurora Gradient Background */}
      <div className="absolute top-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-teal-500 via-teal-300 to-teal-200 opacity-35 rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-[40%] left-0 w-[250px] h-[250px] bg-gradient-to-tr from-teal-200 via-teal-100 to-yellow-100 opacity-15 rounded-full blur-2xl animate-pulse delay-1000" />
      <div className="absolute bottom-0 right-0 w-[280px] h-[280px] bg-gradient-to-tr from-teal-400 via-teal-300 to-teal-200 opacity-30 rounded-full blur-3xl animate-pulse delay-500" />
      <div className="absolute bottom-[20%] right-[5%] w-[200px] h-[200px] bg-gradient-to-tr from-teal-100 via-yellow-100 to-teal-200 opacity-10 rounded-full blur-2xl animate-pulse delay-700" />
      
      {/* Loading Content */}
      <div className="relative z-10 flex flex-col items-center justify-center">
        {hasLogo ? (
          /* Logo with Bounce Animation */
          <div className="relative animate-bounce-smooth">
            <Image
              src={pengaturan.logo}
              alt={pengaturan?.nama_sekolah || "Logo"}
              width={120}
              height={120}
              className="w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-lg"
              unoptimized
            />
          </div>
        ) : (
          /* Spinner */
          <div className="relative">
            <div className="w-16 h-16 border-4 border-teal-200 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
        )}
        
        {/* Loading Text */}
        <p className="mt-6 text-teal-700 font-semibold text-lg animate-pulse">
          Memuat...
        </p>
      </div>
    </div>
  );
};

export default Preloader;

// Inject CSS animation untuk smooth bounce
if (typeof document !== 'undefined') {
  const styleId = 'preloader-bounce-animation';
  if (!document.getElementById(styleId)) {
    const styleSheet = document.createElement('style');
    styleSheet.id = styleId;
    styleSheet.textContent = `
      @keyframes bounce-smooth {
        0%, 100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-20px);
        }
      }
      .animate-bounce-smooth {
        animation: bounce-smooth 1.5s ease-in-out infinite;
      }
    `;
    document.head.appendChild(styleSheet);
  }
}


