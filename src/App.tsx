import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { StoreProvider } from './lib/store';
import { UiProvider } from './lib/ui';
import { StudentLayout } from './components/StudentLayout';
import Home from './pages/Home';
import Explore from './pages/Explore';
import MealDetail from './pages/MealDetail';
import CampusDrop from './pages/CampusDrop';
import GroupOrder from './pages/GroupOrder';
import Profile from './pages/Profile';
import OrderStatus from './pages/OrderStatus';
import Partner from './pages/Partner';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <UiProvider>
        <HashRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<StudentLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/meal/:id" element={<MealDetail />} />
              <Route path="/campus-drop" element={<CampusDrop />} />
              <Route path="/group" element={<GroupOrder />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/orders/:id" element={<OrderStatus />} />
              <Route path="/orders" element={<Navigate to="/profile" replace />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/partner" element={<Partner />} />
          </Routes>
        </HashRouter>
      </UiProvider>
    </StoreProvider>
  );
}
