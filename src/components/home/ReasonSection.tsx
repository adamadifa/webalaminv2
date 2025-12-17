// ReasonSection.tsx
// Section Program Unggulan

import { User, BookOpen, Globe, Heart } from "react-feather";
import { useEffect, useState } from "react";
import api from "@/api/axios";
import endpoints from "@/api/endpoints";
import type { ProgramUnggulanResponse, ProgramUnggulan } from "@/api/types";
import { usePengaturanUmumContext } from "@/contexts/PengaturanUmumContext";


// Icon mapping berdasarkan urutan
const iconMap = [
  <User className="text-white w-5 h-5" />,
  <BookOpen className="text-white w-5 h-5" />,
  <Globe className="text-white w-5 h-5" />,
  <Heart className="text-white w-5 h-5" />,
];

// Skeleton Component
const SkeletonCard = () => (
  <div className="bg-white/10 rounded-lg p-4 animate-pulse">
    <div className="h-5 bg-white/20 rounded mb-2 w-3/4"></div>
    <div className="h-3 bg-white/15 rounded mb-1 w-full"></div>
    <div className="h-3 bg-white/15 rounded w-5/6"></div>
  </div>
);

const ReasonSection = () => {
  const { pengaturan } = usePengaturanUmumContext();
  const [programUnggulan, setProgramUnggulan] = useState<ProgramUnggulan[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const res = await api.get<ProgramUnggulanResponse>(endpoints.publicProgramUnggulan.getAll);
        if (isMounted && res.data?.success && res.data.data) {
          // Sort berdasarkan urutan
          const sortedData = res.data.data.sort((a, b) => a.urutan - b.urutan);
          setProgramUnggulan(sortedData);
        }
      } catch (error) {
        console.warn('API endpoint not available:', error);
        // Set empty array jika API gagal
        setProgramUnggulan([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();
    return () => { isMounted = false; };
  }, []);

  return (
    <section className="py-10 md:py-12 bg-teal-700 relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 md:px-6 lg:px-12 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-block bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-semibold mb-3">
            PROGRAM UNGGULAN
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
            Program Unggulan Pesantren
          </h2>
          <p className="text-white/90 text-sm md:text-base max-w-2xl mx-auto">
            Program-program terbaik yang kami tawarkan untuk mengembangkan potensi santri
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 items-center">
          {/* Left Side - Image */}
          <div className="relative order-2 lg:order-1">
            <div className="w-full h-72 sm:h-80 md:h-96 lg:h-[500px] xl:h-[550px] flex items-center justify-center">
              <img
                src={pengaturan?.model_3 || "/assets/images/model3.png"}
                alt="Siswa Pesantren"
                className="w-full h-full object-contain drop-shadow-2xl animate-float-smooth"
                style={{
                  animation: 'floatSmooth 3s ease-in-out infinite'
                }}
              />
            </div>
          </div>

          {/* Right Side - Content */}
          <div className="text-white order-1 lg:order-2">
            <div className="space-y-3">
              {isLoading ? (
                // Skeleton loading untuk 4 program
                Array.from({ length: 4 }).map((_, index) => (
                  <SkeletonCard key={index} />
                ))
              ) : programUnggulan.length > 0 ? (
                programUnggulan.map((program, index) => (
                  <div
                    key={program.id}
                    className="bg-white/10 backdrop-blur-sm rounded-lg p-4 hover:bg-white/15 transition-all duration-300 border border-white/10"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center">
                        {iconMap[index % iconMap.length]}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base md:text-lg font-bold text-white mb-1.5">
                          {program.nama_program}
                        </h3>
                        <p className="text-white/80 text-sm leading-relaxed">
                          {program.deskripsi}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 bg-white/10 rounded-lg">
                  <p className="text-white/80 text-sm">
                    Data program unggulan sedang tidak tersedia.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReasonSection;

// Inject CSS animation untuk smooth float
if (typeof document !== 'undefined') {
  const styleId = 'reason-section-float-animation';
  if (!document.getElementById(styleId)) {
    const styleSheet = document.createElement('style');
    styleSheet.id = styleId;
    styleSheet.textContent = `
      @keyframes floatSmooth {
        0%, 100% {
          transform: translateY(0px);
        }
        50% {
          transform: translateY(-15px);
        }
      }
      .animate-float-smooth {
        animation: floatSmooth 3s ease-in-out infinite;
      }
    `;
    document.head.appendChild(styleSheet);
  }
}
