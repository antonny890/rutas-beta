/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { BottomNav } from './components/common/BottomNav';
import { ToastContainer } from './components/common/ToastContainer';
import { RegisterDriverModal } from './components/auth/RegisterDriverModal';
import { LoginScreen } from './components/auth/LoginScreen';
import { PassengerView } from './components/passenger/PassengerView';
import { DriverView } from './components/driver/DriverView';
import { AdminView } from './components/admin/AdminView';

const MainLayout: React.FC = () => {
  const { isAuthenticated, currentRole, activeTab } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <LoginScreen />
        <ToastContainer />
        <RegisterDriverModal />
      </>
    );
  }

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-slate-50 flex flex-col antialiased text-slate-900">
      <Header />

      <main className="flex-1 min-h-0 relative w-full overflow-hidden flex flex-col">
        {currentRole === 'pasajero' && <PassengerView />}

        {currentRole === 'conductor' && (
          <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden pb-16 md:pb-0">
            {activeTab === 'map' ? (
              <PassengerView />
            ) : (
              <div className="flex-1 overflow-y-auto">
                <DriverView />
              </div>
            )}
          </div>
        )}

        {currentRole === 'admin' && (
          <div className="flex-1 min-h-0 w-full overflow-y-auto">
            <AdminView />
          </div>
        )}
      </main>

      <BottomNav />
      <ToastContainer />
      <RegisterDriverModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
