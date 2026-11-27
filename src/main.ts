import './styles.css';
import './ui/workbench.css';
import './ui/tour.css';
import { mountAmbient } from './ui/ambient';
import { currentLanguage, prepareLanguage } from './lib/locale';

mountAmbient();

const params = new URLSearchParams(location.search);
const legacySections = /^#(?:inicio|roadmap|projetos|pull-request|conquistas|laboratorios|chapter-|step-)/;
const study = params.get('study') === '1' || params.get('classic') === '1' || legacySections.test(location.hash);
document.documentElement.dataset.area = study ? 'study' : 'workbench';
void prepareLanguage(currentLanguage()).then(() => study ? import('./legacy') : import('./ui/workbench'));
