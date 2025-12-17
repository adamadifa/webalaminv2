import type { AppProps } from 'next/app';
import Head from 'next/head';
import '../styles/globals.css';
import '../styles/ripple.css';
import { Toaster } from 'react-hot-toast';
import { PengaturanUmumProvider, usePengaturanUmumContext } from '@/contexts/PengaturanUmumContext';
import Preloader from '@/components/Preloader';

function AppContent({ Component, pageProps }: AppProps) {
  const { loading } = usePengaturanUmumContext();

  // Tampilkan preloader saat data sedang dimuat
  if (loading) {
    return (
      <>
        <Head>
          <link rel="icon" href="/assets/images/logo/ra.png" type="image/png" />
          <link rel="shortcut icon" href="/assets/images/logo/ra.png" type="image/png" />
          <link rel="apple-touch-icon" href="/assets/images/logo/ra.png" />
        </Head>
        <Preloader />
      </>
    );
  }

  return (
    <>
      <Head>
        <link rel="icon" href="/assets/images/logo/ra.png" type="image/png" />
        <link rel="shortcut icon" href="/assets/images/logo/ra.png" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/images/logo/ra.png" />
      </Head>
      <Toaster position="top-center" />
      <Component {...pageProps} />
    </>
  );
}

export default function MyApp(props: AppProps) {
  return (
    <PengaturanUmumProvider>
      <AppContent {...props} />
    </PengaturanUmumProvider>
  );
}
