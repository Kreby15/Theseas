import { Project } from '../types';

export const CATEGORIES = ['All', 'IT & Computing', 'Business', 'Tourism', 'Engineering'];
export const ALL_PROGRAMS = 'All programs';
export const PROGRAMS = [
  ALL_PROGRAMS, 'Information Technology', 'Computer Science',
  'Business Administration', 'Tourism Management', 'Computer Engineering',
];
export const YEAR_MIN = 2015;
export const YEAR_MAX = 2025;
export const SUGGESTED_KEYWORDS = ['Machine learning', 'Sustainability', 'Campus systems', 'Student wellbeing'];

export const projects: Project[] = [
  {
    id: '1', title: 'A Smart Campus Research Repository for STI Students',
    authors: ['A. Dela Cruz', 'M. Santos'], adviser: 'Prof. L. Cruz', year: 2025,
    category: 'IT & Computing', program: 'Information Technology',
    keywords: ['repository', 'campus', 'students'],
    abstract: 'A centralized repository that helps students find and reference past academic projects.',
    views: 420, accessStatus: 'locked',
  },
  {
    id: '2', title: 'Campus Energy Research: Monitoring and Analytics',
    authors: ['J. Reyes', 'L. Garcia'], adviser: 'Prof. D. Garcia', year: 2025,
    category: 'IT & Computing', program: 'Computer Science',
    keywords: ['energy', 'analytics', 'campus systems'],
    abstract: 'A dashboard that monitors campus electricity use and highlights where energy can be saved.',
    views: 390, accessStatus: 'locked',
  },
  {
    id: '3', title: 'Student Services Research: An Appointment System',
    authors: ['C. Mendoza', 'R. Ramos'], adviser: 'Prof. E. Flores', year: 2025,
    category: 'IT & Computing', program: 'Information Technology',
    keywords: ['appointment', 'student services', 'scheduling'],
    abstract: 'An online appointment system that reduces queues at student service offices.',
    views: 310, accessStatus: 'locked',
  },
  {
    id: '4', title: 'Inventory and Sales Tracking for Small Retail Stores',
    authors: ['J. Villanueva', 'R. Mendoza'], adviser: 'Prof. A. Salazar', year: 2024,
    category: 'Business', program: 'Business Administration',
    keywords: ['inventory', 'sales', 'retail'],
    abstract: 'A web-based tracker for small retailers who still rely on paper records.',
    views: 289, accessStatus: 'approved',
  },
  {
    id: '5', title: 'Heritage Tour Booking Platform for Local Travel Agencies',
    authors: ['K. Aquino', 'P. Bautista'], adviser: 'Prof. M. Rivera', year: 2023,
    category: 'Tourism', program: 'Tourism Management',
    keywords: ['tourism', 'booking', 'heritage'],
    abstract: 'A booking platform that promotes heritage sites and simplifies tour reservations.',
    views: 205, accessStatus: 'pending',
  },
  {
    id: '6', title: 'IoT-Based Water Quality Monitoring for Local Aquaculture',
    authors: ['K. Ramos', 'P. Aquino'], adviser: 'Engr. S. Torres', year: 2024,
    category: 'Engineering', program: 'Computer Engineering',
    keywords: ['IoT', 'sensors', 'sustainability'],
    abstract: 'Low-cost sensors monitor water conditions and alert fish farmers in real time.',
    views: 410, accessStatus: 'locked',
  },
  {
    id: '7', title: 'Customer Satisfaction Analysis of Local Coffee Shops',
    authors: ['B. Tan', 'G. Ocampo'], adviser: 'Prof. A. Salazar', year: 2022,
    category: 'Business', program: 'Business Administration',
    keywords: ['customer satisfaction', 'coffee', 'survey'],
    abstract: 'A survey-based study on factors that affect customer loyalty in small coffee shops.',
    views: 121, accessStatus: 'declined',
  },
  {
    id: '8', title: 'Solar-Powered Charging Station for Public Spaces',
    authors: ['F. Cortez', 'I. Valdez'], adviser: 'Engr. R. Dizon', year: 2021,
    category: 'Engineering', program: 'Computer Engineering',
    keywords: ['solar', 'charging', 'sustainability'],
    abstract: 'Designs and tests a solar charging station for parks and school grounds.',
    views: 264, accessStatus: 'locked',
  },
  {
    id: '9', title: 'Machine Learning Model for Predicting Student Dropout Risk',
    authors: ['H. Domingo', 'N. Pascual'], adviser: 'Prof. J. Lopez', year: 2025,
    category: 'IT & Computing', program: 'Computer Science',
    keywords: ['machine learning', 'dropout', 'student wellbeing'],
    abstract: 'Predicts which students may need early support using enrollment and grade data.',
    views: 377, accessStatus: 'locked',
  },
  {
    id: '10', title: 'Sustainable Tourism Practices in Coastal Communities',
    authors: ['T. Lim', 'D. Castillo'], adviser: 'Prof. M. Rivera', year: 2020,
    category: 'Tourism', program: 'Tourism Management',
    keywords: ['sustainability', 'coastal', 'community'],
    abstract: 'Examines how coastal communities balance tourism income with environmental protection.',
    views: 143, accessStatus: 'locked',
  },
];

// Used by the upload form: the program the user picks decides the category
export const PROGRAM_TO_CATEGORY: Record<string, string> = {
  'Information Technology': 'IT & Computing',
  'Computer Science': 'IT & Computing',
  'Business Administration': 'Business',
  'Tourism Management': 'Tourism',
  'Computer Engineering': 'Engineering',
};