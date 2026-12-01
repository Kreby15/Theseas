import { Ionicons } from '@expo/vector-icons';

export const categoryIcon: Record<string, keyof typeof Ionicons.glyphMap> = {
  'IT & Computing': 'laptop-outline',
  Business: 'briefcase-outline',
  Tourism: 'airplane-outline',
  Engineering: 'construct-outline',
};

export const defaultCategoryIcon: keyof typeof Ionicons.glyphMap = 'document-text-outline';