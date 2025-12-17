
import React from "react";
import { X } from "react-feather";
import Link from "next/link";
import { useRouter } from "next/router";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";

function MobileSidebar({ sidebarOpen, setSidebarOpen }: { sidebarOpen: boolean; setSidebarOpen: (open: boolean) => void }) {
  const router = useRouter();
  const { pengaturan } = usePengaturanUmumContext();
  const [currentPath, setCurrentPath] = React.useState<string>('/');

  // Get current pathname from router
  React.useEffect(() => {
    if (router?.pathname) {
      setCurrentPath(router.pathname);
    } else if (typeof window !== "undefined") {
      setCurrentPath(window.location.pathname);
    }
  }, [router?.pathname]);

  // Listen for route changes using Next.js router events
  React.useEffect(() => {
    const handleRouteChange = (url: string) => {
      setCurrentPath(url);
    };

    router.events?.on('routeChangeComplete', handleRouteChange);
    
    return () => {
      router.events?.off('routeChangeComplete', handleRouteChange);
    };
  }, [router]);

  // Prevent body scroll when sidebar is open
  React.useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [sidebarOpen]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-40 z-40 transition-opacity duration-300 ${sidebarOpen ? '' : 'pointer-events-none opacity-0'}`}
        style={{
          height: '100vh',
          width: '100vw',
          top: 0,
          left: 0,
          position: 'fixed'
        }}
        onClick={() => setSidebarOpen(false)}
      />
      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-white z-50 shadow-lg transform transition-transform duration-300 md:hidden flex flex-col
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          height: '100vh',
          top: 0,
          left: 0,
          position: 'fixed'
        }}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <img
            src={pengaturan?.logo || "/assets/images/logo/alamin.png"}
            alt={pengaturan?.nama_sekolah || "Pesantren Persatuan Islam 80 Al Amin"}
            className="h-8 w-auto"
          />
          <button onClick={() => setSidebarOpen(false)} className="p-2 rounded focus:outline-none focus:ring-2 focus:ring-teal-400">
            <X size={28} />
          </button>
        </div>
        <nav className="flex flex-col mt-6 space-y-2 px-6">
          <a 
            href="#" 
            className={`py-2 px-2 rounded text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors ${currentPath === '/' ? 'bg-teal-50 text-teal-700 font-semibold border-l-4 border-teal-600' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Home
          </a>
          <Link 
            href="/tentang-pesantren" 
            className={`py-2 px-2 rounded text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors ${currentPath === '/tentang-pesantren' || currentPath === '/tentang-pesantren/' ? 'bg-teal-50 text-teal-700 font-semibold border-l-4 border-teal-600' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Tentang Pesantren
          </Link>
          <Link 
            href="/visi-misi" 
            className={`py-2 px-2 rounded text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors ${currentPath === '/visi-misi' || currentPath === '/visi-misi/' ? 'bg-teal-50 text-teal-700 font-semibold border-l-4 border-teal-600' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Visi Misi
          </Link>
          <Link 
            href="/gallery-kegiatan" 
            className={`py-2 px-2 rounded text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors ${currentPath === '/gallery-kegiatan' || currentPath === '/gallery-kegiatan/' ? 'bg-teal-50 text-teal-700 font-semibold border-l-4 border-teal-600' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Galery Kegiatan
          </Link>
          <Link 
            href="/guru-tendik" 
            className={`py-2 px-2 rounded text-gray-700 font-medium hover:bg-teal-50 hover:text-teal-700 transition-colors ${currentPath === '/guru-tendik' || currentPath === '/guru-tendik/' ? 'bg-teal-50 text-teal-700 font-semibold border-l-4 border-teal-600' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            Guru & Tendik
          </Link>
          <Link 
            href="/fintren" 
            className={`bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-teal-600 hover:to-teal-700 transition-all duration-300 shadow-md text-center ${currentPath === '/fintren' || currentPath === '/fintren/' ? 'ring-2 ring-teal-400 ring-offset-2' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            SIPREN
          </Link>
        </nav>
        <div className="mt-auto px-6 pb-8 flex flex-col gap-2">
          <Link href="/login" className="text-teal-600 font-semibold px-4 py-2 rounded-lg hover:bg-teal-50 text-center" onClick={() => setSidebarOpen(false)}>Login</Link>
          <Link href="/register" className="bg-teal-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-teal-700 text-center" onClick={() => setSidebarOpen(false)}>Daftar Sekarang</Link>
        </div>
      </aside>
    </>
  );
}

export default MobileSidebar;
