import {
  Columns3,
  CreditCard,
  Heading,
  Image,
  Minus,
  MousePointerClick,
  MoveVertical,
  PanelTop,
  Square,
  Type,
  Video,
  type LucideIcon,
} from 'lucide-react';
import type { ComponentCategory, ElementType } from '../types/element';

export interface CatalogItem {
  type: ElementType;
  label: string;
  category: ComponentCategory;
  icon: LucideIcon;
}

export const CATEGORIES: ComponentCategory[] = ['Basic', 'Media', 'Layout'];

export const CATALOG: CatalogItem[] = [
  { type: 'heading', label: 'Heading', category: 'Basic', icon: Heading },
  { type: 'paragraph', label: 'Paragraph', category: 'Basic', icon: Type },
  { type: 'button', label: 'Button', category: 'Basic', icon: MousePointerClick },
  { type: 'divider', label: 'Divider', category: 'Basic', icon: Minus },
  { type: 'image', label: 'Image', category: 'Media', icon: Image },
  { type: 'video', label: 'Video', category: 'Media', icon: Video },
  { type: 'container', label: 'Container', category: 'Layout', icon: Square },
  { type: 'columns', label: 'Columns', category: 'Layout', icon: Columns3 },
  { type: 'card', label: 'Card', category: 'Layout', icon: CreditCard },
  { type: 'navbar', label: 'Navigation', category: 'Layout', icon: PanelTop },
  { type: 'spacer', label: 'Spacer', category: 'Layout', icon: MoveVertical },
];