import type { User } from '../types';

export const CATEGORIES = [
  'Ar-condicionado',
  'Iluminação',
  'Instalações elétricas',
  'Instalações hidráulicas',
  'Banheiro',
  'Chuveiro',
  'Portas e fechaduras',
  'Janelas',
  'Camas e beliches',
  'Armários',
  'Mobiliário',
  'Equipamentos e dispositivos',
  'Outros',
] as const;

export const ASSIGNEES = ['Alex Ferreira', 'Bruno Santos', 'Camila Rocha', 'Diego Martins'];

export const CURRENT_USER: User = {
  id: 'usr-001',
  name: 'Alex Ferreira',
  role: 'admin',
};

export const PAGE_SIZE = 6;
