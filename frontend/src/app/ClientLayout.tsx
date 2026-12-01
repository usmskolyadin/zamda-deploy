'use client';

import { AuthProvider } from '@/src/features/context/auth-context';
import Header from '@/src/widgets/header';
import BottomNav from '@/src/widgets/bottom-nav';
import Footer from '@/src/widgets/footer';
import ScrollToTopButton from '../entities/scroll-top-button';
import PushProvider from '@/src/features/push-notification/PushProvider';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const isConversation = /^\/messages\/[^/]+\/?$/.test(usePathname());
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = mainRef.current;
    const viewport = window.visualViewport;
    if (!isConversation || !main || !viewport) return;

    // On iOS the keyboard resizes the visual viewport, not the layout viewport.
    const syncViewport = () => {
      main.style.setProperty('--chat-viewport-height', `${viewport.height}px`);
      main.style.setProperty('--chat-viewport-top', `${viewport.offsetTop}px`);
    };

    syncViewport();
    viewport.addEventListener('resize', syncViewport);
    viewport.addEventListener('scroll', syncViewport);
    return () => {
      viewport.removeEventListener('resize', syncViewport);
      viewport.removeEventListener('scroll', syncViewport);
      main.style.removeProperty('--chat-viewport-height');
      main.style.removeProperty('--chat-viewport-top');
    };
  }, [isConversation]);

  const chromeClass = isConversation ? 'hidden lg:contents' : 'contents';

  return (
    <AuthProvider>
      <PushProvider>
        <div className={chromeClass}><Header /></div>
        <main
          ref={mainRef}
          className={isConversation ? 'chat-viewport lg:mt-32' : 'lg:mt-32 mt-24'}
        >
          {children}
        </main>
        <div className={chromeClass}>
          <ScrollToTopButton />
          <BottomNav />
          <Footer />
        </div>
      </PushProvider>
    </AuthProvider>
  );
}
