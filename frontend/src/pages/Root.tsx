import { useCallback, useState, Suspense, type CSSProperties } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { ContributionPopup } from '@/components/ContributionPopup';
import { LoadingAnimation } from '@/components/LoadingAnimation';
import { ContributionPopupProvider } from '@/context/ContributionPopupContext';
import { Outlet, useLocation } from 'react-router-dom';

interface RootProps {
  /** Header only: no footer and no automatic contribution popup. Used by the sign-in flow. */
  bare?: boolean;
}

const Root = ({ bare = false }: RootProps) => {
  const location = useLocation();
  const [headerHeight, setHeaderHeight] = useState(0);
  const [showIntro, setShowIntro] = useState(location.pathname === '/');
  const [popupOpenRequest, setPopupOpenRequest] = useState(0);

  const openContributionPopup = useCallback(() => {
    setPopupOpenRequest((request) => request + 1);
  }, []);

  return (
    <ContributionPopupProvider onOpen={openContributionPopup}>
      <div
        className="flex flex-col min-h-screen"
        style={{ '--header-h': `${headerHeight}px` } as CSSProperties}
      >
        {showIntro && (
          <LoadingAnimation onAnimationComplete={() => setShowIntro(false)} />
        )}
        <Header setHeaderHeight={setHeaderHeight} />
        <main className="flex-grow" style={{ paddingTop: `${headerHeight}px` }}>
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <Outlet />
          </Suspense>
        </main>
        {!bare && <Footer />}
        <ContributionPopup
          ready={!bare && !showIntro}
          openRequest={popupOpenRequest}
        />
      </div>
    </ContributionPopupProvider>
  );
};

export default Root;
