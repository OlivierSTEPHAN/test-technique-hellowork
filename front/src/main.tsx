import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RecruitmentDialog } from './components/offers/RecruitmentDialog';
import { OffersPage } from './pages/OffersPage';
import './easter-eggs';
import './styles/theme.css';
import './styles/motion.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Petit soucis sur le document, je ne trouve pas le root.');
}

createRoot(root).render(
  <StrictMode>
    <OffersPage />
    <RecruitmentDialog />
  </StrictMode>,
);
