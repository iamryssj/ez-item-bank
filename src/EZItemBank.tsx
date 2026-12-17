import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Database,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  BookOpen,
  Building2,
  ClipboardList,
  Server,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit3,
  Eye,
  Printer,
  Download,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  RotateCcw,
  Archive,
  Menu,
  X,
  Image as ImageIcon,
  Table as TableIcon,
  Divide,
  ArrowRight,
  Users,
  ShieldCheck,
  GraduationCap,
  ChevronRight,
  Layers,
  RefreshCw,
  MessageSquare,
  Send,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type Role = 'Admin' | 'School Head' | 'Master Teacher' | 'Teacher';
type Term = 'Term 1' | 'Term 2' | 'Term 3';
type GradeLevel = 7 | 8 | 9 | 10 | 11 | 12;
type TaxonomyType = 'Blooms' | 'SOLO';
type QuestionType =
  | 'Multiple Choice'
  | 'Identification'
  | 'True or False'
  | 'Matching Type'
  | 'Problem-Solving / Computation';
type Difficulty = 'Easy' | 'Average' | 'Difficult';
type QuestionStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Returned for Revision'
  | 'Rejected'
  | 'Archived';

interface School {
  id: string;
  name: string;
  schoolId: string;
  address: string;
  division: string;
  headName: string;
  contact: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  schoolId: string;
  subjectIds?: string[]; // Assigned subject areas for Master Teachers
  active: boolean;
}

interface Subject {
  id: string;
  name: string;
}

interface Competency {
  id: string;
  gradeLevel: GradeLevel;
  subjectId: string;
  term: Term;
  description: string;
  teachingDays: number;
}

interface QuestionTable {
  headers: string[];
  rows: string[][];
}

interface RevisionEntry {
  date: string;
  user: string;
  action: string;
  comment: string;
}

interface QuestionItem {
  id: string;
  gradeLevel: GradeLevel;
  subjectId: string;
  term: Term;
  competencyId: string;
  type: QuestionType;
  taxonomy: TaxonomyType;
  cognitiveLevel: string;
  difficulty: Difficulty;
  stem: string;
  choices?: string[]; // For Multiple Choice (A-D)
  matchingPairs?: { left: string; right: string }[];
  answerKey: string; // e.g., 'A', 'True', or text
  explanation: string;
  imageDataUrl?: string;
  tableData?: QuestionTable;
  authorId: string;
  authorName: string;
  schoolId: string;
  schoolName: string;
  dateSubmitted: string;
  reviewerName?: string;
  approvalDate?: string;
  status: QuestionStatus;
  reviewComment?: string;
  revisionHistory: RevisionEntry[];
}

interface TOSCompetencyRow {
  competencyId: string;
  weekNo?: string;
  description: string;
  teachingDays: number;
  weightPercent: number;
  levelCounts: Record<string, number>;
  itemPlacement: string;
}

interface TOSRecord {
  id: string;
  title: string;
  schoolId: string;
  gradeLevel: GradeLevel;
  subjectId: string;
  term: Term;
  taxonomy: TaxonomyType;
  totalItems: number;
  levelPercentages: Record<string, number>;
  rows: TOSCompetencyRow[];
  createdBy: string;
  createdAt: string;
}

interface AssessmentItem {
  sourceQuestionId: string;
  number: number;
  type: QuestionType;
  stem: string;
  choices?: string[];
  answerKey: string;
  explanation: string;
  imageDataUrl?: string;
  tableData?: QuestionTable;
  cognitiveLevel: string;
  competencyId: string;
}

interface AssessmentVersion {
  label: 'A' | 'B' | 'C';
  items: AssessmentItem[];
}

interface AssessmentRecord {
  id: string;
  title: string;
  schoolId: string;
  gradeLevel: GradeLevel;
  section: string;
  subjectId: string;
  term: Term;
  date: string;
  instructions: string;
  versions: AssessmentVersion[];
  createdBy: string;
  createdAt: string;
}

interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: Role;
  action: string;
  details: string;
}

interface Suggestion {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  schoolName: string;
  category: string;
  message: string;
  date: string;
  status: 'New' | 'Reviewed';
}

type NavTab =
  | 'dashboard'
  | 'itembank'
  | 'verification'
  | 'tos'
  | 'assessment'
  | 'curriculum'
  | 'schools'
  | 'reports'
  | 'suggestions'
  | 'architecture';

// ============================================================================
// CONSTANTS & TAXONOMIES
// ============================================================================

const STORAGE_KEY = 'ez_item_bank_state_v1';

const GRADE_LEVELS: GradeLevel[] = [7, 8, 9, 10, 11, 12];
const TERMS: Term[] = ['Term 1', 'Term 2', 'Term 3'];

const QUESTION_TYPES: QuestionType[] = [
  'Multiple Choice',
  'Identification',
  'True or False',
  'Matching Type',
  'Problem-Solving / Computation',
];

const QUESTION_STATUSES: QuestionStatus[] = [
  'Pending',
  'Under Review',
  'Approved',
  'Returned for Revision',
  'Rejected',
  'Archived',
];

const BLOOMS_LEVELS = [
  'Remembering',
  'Understanding',
  'Applying',
  'Analyzing',
  'Evaluating',
  'Creating',
];

const SOLO_LEVELS = [
  'Unistructural',
  'Multistructural',
  'Relational',
  'Extended Abstract',
];

const MATH_SYMBOLS = [
  '±', '×', '÷', '√', '²', '³', 'π', '≤', '≥', '≠', '°', '∠', '∩', '∪', '∈', '∞', '₱',
];

const BLOOMS_SHORT_LABELS: Record<string, string> = {
  Remembering: 'Remember',
  Understanding: 'Understand',
  Applying: 'Apply',
  Analyzing: 'Analyze',
  Evaluating: 'Evaluate',
  Creating: 'Create',
};

const SOLO_MAPPED_LABELS: Record<string, string> = {
  Remembering: '(Unistructural)',
  Understanding: '(Multistructural)',
  Applying: 'Relational',
  Analyzing: 'Relational',
  Evaluating: 'Extended Abstract',
  Creating: 'Extended Abstract',
};

const DEFAULT_BLOOMS_PERCENTS: Record<string, number> = {
  Remembering: 15,
  Understanding: 25,
  Applying: 25,
  Analyzing: 15,
  Evaluating: 10,
  Creating: 10,
};

const DEFAULT_SOLO_PERCENTS: Record<string, number> = {
  Unistructural: 20,
  Multistructural: 30,
  Relational: 30,
  'Extended Abstract': 20,
};

const CHART_COLORS = ['#0f294a', '#1e3a8a', '#0d9488', '#d97706', '#6366f1', '#e11d48'];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const uid = (prefix = 'ID') => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

function getLevelsForTaxonomy(taxonomy: TaxonomyType): string[] {
  return taxonomy === 'SOLO' ? SOLO_LEVELS : BLOOMS_LEVELS;
}

/**
 * Largest-remainder rounding method to ensure rounded integers sum exactly to targetTotal.
 */
function largestRemainderRound(values: number[], targetTotal: number): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  if (sum <= 0 || targetTotal <= 0) return values.map(() => 0);

  const exact = values.map((v) => (v / sum) * targetTotal);
  const floored = exact.map((e) => Math.floor(e));
  let remainder = targetTotal - floored.reduce((a, b) => a + b, 0);

  const indices = exact
    .map((e, i) => ({ i, frac: e - Math.floor(e) }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k++) {
    floored[indices[k].i] += 1;
  }
  return floored;
}

/**
 * Automatic Multiple Choice Choice Sorting:
 * - Numeric/value-based: lowest to highest
 * - Text-based: shortest to longest
 * Remaps the correct answer key (A-D) after sorting.
 */
function sortChoicesLowestShortest(
  choices: string[],
  currentAnswerKey: string
): { sortedChoices: string[]; newAnswerKey: string } {
  const letters = ['A', 'B', 'C', 'D'];
  const keyIndex = letters.indexOf(currentAnswerKey.trim().toUpperCase());
  const correctValue = keyIndex >= 0 && keyIndex < choices.length ? choices[keyIndex] : choices[0];

  const parseNumeric = (s: string): number | null => {
    const cleaned = s.replace(/[₱$,%\s°]/g, '').replace(/,/g, '');
    if (cleaned === '' || isNaN(Number(cleaned))) return null;
    return Number(cleaned);
  };

  const parsed = choices.map(parseNumeric);
  const allNumeric = parsed.every((p) => p !== null);

  const indexed = choices.map((text, idx) => ({ text, num: parsed[idx] }));

  if (allNumeric) {
    indexed.sort((a, b) => (a.num as number) - (b.num as number));
  } else {
    indexed.sort((a, b) => a.text.length - b.text.length || a.text.localeCompare(b.text));
  }

  const sortedChoices = indexed.map((item) => item.text);
  const newKeyIndex = sortedChoices.indexOf(correctValue);
  const newAnswerKey = newKeyIndex >= 0 ? letters[newKeyIndex] : 'A';

  return { sortedChoices, newAnswerKey };
}

function downloadWordDoc(filename: string, htmlContent: string) {
  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${filename}</title>
      <style>
        body { font-family: 'Bookman Old Style', Georgia, serif; font-size: 11pt; color: #111827; line-height: 1.4; }
        table { border-collapse: collapse; width: 100%; margin: 8px 0; }
        th, td { border: 1px solid #334155; padding: 5px 8px; text-align: left; font-family: 'Bookman Old Style', Georgia, serif; font-size: 10pt; }
        th { background-color: #f1f5f9; font-weight: bold; }
        img { max-width: 240px; max-height: 170px; width: auto; height: auto; object-fit: contain; display: block; margin: 6px 0; }
        .header-center { text-align: center; }
        .page-break { page-break-before: always; }
      </style>
    </head>
    <body>
      ${htmlContent}
    </body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadCSV(filename: string, headers: string[], rows: string[][]) {
  const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Gemini API Rewrite Helper (gemini-3-flash-preview with structured JSON output).
 * Falls back to a deterministic smart transformation if no API key is configured.
 */
async function rewriteQuestionWithAI(
  item: AssessmentItem,
  targetType: QuestionType,
  targetLevel?: string
): Promise<Partial<AssessmentItem>> {
  const chosenLevel = targetLevel || item.cognitiveLevel;
  const apiKey = (window as any).__GEMINI_API_KEY__ || '';
  if (apiKey) {
    try {
      const prompt = `Rewrite the following educational assessment question into the target question type "${targetType}" and target cognitive level "${chosenLevel}". Return ONLY valid JSON matching the schema. Keep the exact learning objective.\n\nOriginal Stem: ${item.stem}\nOriginal Type: ${item.type}\nOriginal Cognitive Level: ${item.cognitiveLevel}\nOriginal Choices: ${JSON.stringify(item.choices || [])}\nOriginal Answer: ${item.answerKey}\nOriginal Explanation: ${item.explanation}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: 'OBJECT',
                properties: {
                  stem: { type: 'STRING' },
                  choices: { type: 'ARRAY', items: { type: 'STRING' } },
                  answerKey: { type: 'STRING' },
                  explanation: { type: 'STRING' },
                },
                required: ['stem', 'answerKey', 'explanation'],
              },
            },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          if (targetType === 'Multiple Choice' && Array.isArray(parsed.choices) && parsed.choices.length === 4) {
            const { sortedChoices, newAnswerKey } = sortChoicesLowestShortest(parsed.choices, parsed.answerKey || 'A');
            return {
              type: targetType,
              cognitiveLevel: chosenLevel,
              stem: parsed.stem,
              choices: sortedChoices,
              answerKey: newAnswerKey,
              explanation: parsed.explanation,
            };
          }
          return {
            type: targetType,
            cognitiveLevel: chosenLevel,
            stem: parsed.stem,
            choices: targetType === 'Multiple Choice' ? parsed.choices : undefined,
            answerKey: parsed.answerKey,
            explanation: parsed.explanation,
          };
        }
      }
    } catch {
      // Fall through to deterministic rewrite
    }
  }

  // Deterministic fallback when no API key is present
  const cleanStem = item.stem
    .replace(/^(True or False:|Identify the following:|Identify the correct term or value:|Show your complete solution:|Analyze and answer:|Evaluate and justify:|Design\/Create a response for:|Explain in your own words:)\s*/i, '');
  const levelPrefix =
    chosenLevel === 'Analyzing' || chosenLevel === 'Relational'
      ? 'Analyze and answer: '
      : chosenLevel === 'Evaluating' || chosenLevel === 'Extended Abstract'
      ? 'Evaluate and justify: '
      : chosenLevel === 'Creating'
      ? 'Design/Create a response for: '
      : chosenLevel === 'Understanding' || chosenLevel === 'Multistructural'
      ? 'Explain in your own words: '
      : '';

  if (targetType === 'True or False') {
    return {
      type: targetType,
      cognitiveLevel: chosenLevel,
      stem: `True or False: ${levelPrefix}${cleanStem} (Based on the given concept, the correct answer is "${item.choices ? item.choices[['A', 'B', 'C', 'D'].indexOf(item.answerKey)] || item.answerKey : item.answerKey}").`,
      choices: undefined,
      answerKey: 'True',
      explanation: item.explanation || `Statement aligns with the validated answer key (${chosenLevel} level).`,
    };
  }
  if (targetType === 'Identification') {
    const ansText =
      item.choices && ['A', 'B', 'C', 'D'].includes(item.answerKey)
        ? item.choices[['A', 'B', 'C', 'D'].indexOf(item.answerKey)]
        : item.answerKey;
    return {
      type: targetType,
      cognitiveLevel: chosenLevel,
      stem: `Identify the correct term or value: ${levelPrefix}${cleanStem}`,
      choices: undefined,
      answerKey: ansText,
      explanation: item.explanation || `The correct identification is ${ansText} (${chosenLevel} level).`,
    };
  }
  if (targetType === 'Problem-Solving / Computation') {
    return {
      type: targetType,
      cognitiveLevel: chosenLevel,
      stem: `Show your complete solution: ${levelPrefix}${cleanStem}`,
      choices: undefined,
      answerKey: item.answerKey,
      explanation: item.explanation || `Award points for complete formula, substitution, and final answer (${chosenLevel} level).`,
    };
  }
  if (targetType === 'Multiple Choice') {
    const baseChoices = item.choices?.length === 4
      ? item.choices
      : [item.answerKey || 'Correct Answer', 'Distractor Option 1', 'Distractor Option 2', 'Distractor Option 3'];
    const { sortedChoices, newAnswerKey } = sortChoicesLowestShortest(baseChoices, item.choices ? item.answerKey : 'A');
    return {
      type: targetType,
      cognitiveLevel: chosenLevel,
      stem: `${levelPrefix}${cleanStem}`,
      choices: sortedChoices,
      answerKey: newAnswerKey,
      explanation: item.explanation,
    };
  }
  return { type: targetType, cognitiveLevel: chosenLevel, stem: `${levelPrefix}${cleanStem}` };
}

// ============================================================================
// INITIAL SEED DATA (DepEd Grades 7–12, Dapitan City & Zamboanga del Norte)
// ============================================================================

const SEED_SCHOOLS: School[] = [
  {
    id: 'SCH-001',
    name: 'Dapitan City National High School',
    schoolId: '303692',
    address: 'Brgy. Potungan, Dapitan City, Zamboanga del Norte',
    division: 'Dapitan City',
    headName: 'Dr. Maria Clara Santos',
    contact: '(065) 213-4421 | dcnhs@deped.gov.ph',
  },
  {
    id: 'SCH-002',
    name: 'Zamboanga del Norte National High School',
    schoolId: '303701',
    address: 'Turnbull St., Dipolog City, Zamboanga del Norte',
    division: 'Dipolog City',
    headName: 'Mr. Jose Rizalino Reyes',
    contact: '(065) 212-8890 | znnhs@deped.gov.ph',
  },
  {
    id: 'SCH-003',
    name: 'Jose Rizal Memorial Science High School',
    schoolId: '303715',
    address: 'Brgy. Talisay, Dapitan City, Zamboanga del Norte',
    division: 'Dapitan City',
    headName: 'Dr. Elena Mendoza',
    contact: '(065) 908-1122 | jrmshs@deped.gov.ph',
  },
  {
    id: 'SCH-004',
    name: 'Taguilon National High School',
    schoolId: '303728',
    address: 'Brgy. Taguilon, Dapitan City, Zamboanga del Norte',
    division: 'Dapitan City',
    headName: 'Mrs. Lourdes Bautista',
    contact: '(065) 908-3345 | taguilonnhs@deped.gov.ph',
  },
];

const SEED_USERS: User[] = [
  {
    id: 'USR-001',
    name: 'Engr. Marco Villanueva',
    email: 'admin.deped@ezitembank.ph',
    role: 'Admin',
    schoolId: 'SCH-001',
    active: true,
  },
  {
    id: 'USR-002',
    name: 'Dr. Maria Clara Santos',
    email: 'mc.santos@deped.gov.ph',
    role: 'School Head',
    schoolId: 'SCH-001',
    active: true,
  },
  {
    id: 'USR-003',
    name: 'Mrs. Rosario De La Cruz',
    email: 'rosario.delacruz@deped.gov.ph',
    role: 'Master Teacher',
    schoolId: 'SCH-003',
    subjectIds: ['SUB-MATH', 'SUB-SCI'],
    active: true,
  },
  {
    id: 'USR-004',
    name: 'Mr. Carlo Navarro',
    email: 'carlo.navarro@deped.gov.ph',
    role: 'Teacher',
    schoolId: 'SCH-002',
    active: true,
  },
  {
    id: 'USR-005',
    name: 'Ms. Grace Lim',
    email: 'grace.lim@deped.gov.ph',
    role: 'Teacher',
    schoolId: 'SCH-004',
    active: true,
  },
];

const SEED_SUBJECTS: Subject[] = [
  { id: 'SUB-FIL', name: 'Filipino' },
  { id: 'SUB-ENG', name: 'English' },
  { id: 'SUB-MATH', name: 'Mathematics' },
  { id: 'SUB-SCI', name: 'Science' },
  { id: 'SUB-AP', name: 'Araling Panlipunan (AP)' },
  { id: 'SUB-ESP', name: 'Edukasyon sa Pagpapakatao (EsP)' },
  { id: 'SUB-TLE', name: 'Technology and Livelihood Education (TLE)' },
  { id: 'SUB-MAPEH', name: 'MAPEH' },
  { id: 'SUB-MPEH', name: 'Music, Arts, Physical Education, and Health' },
];

const SEED_COMPETENCIES: Competency[] = [
  {
    id: 'CMP-7M-1',
    gradeLevel: 7,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    description: 'Illustrate well-defined sets, subsets, universal sets, null set, and cardinality of sets.',
    teachingDays: 5,
  },
  {
    id: 'CMP-7M-2',
    gradeLevel: 7,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    description: 'Solve problems involving sets with the use of Venn Diagrams.',
    teachingDays: 4,
  },
  {
    id: 'CMP-8S-1',
    gradeLevel: 8,
    subjectId: 'SUB-SCI',
    term: 'Term 1',
    description: 'Investigate the relationship between the amount of force applied and the mass of the object to the amount of change in the object’s motion.',
    teachingDays: 5,
  },
  {
    id: 'CMP-9M-1',
    gradeLevel: 9,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    description: 'Solve quadratic equations by factoring, completing the square, and using the quadratic formula.',
    teachingDays: 6,
  },
  {
    id: 'CMP-10E-1',
    gradeLevel: 10,
    subjectId: 'SUB-ENG',
    term: 'Term 2',
    description: 'Use information from news reports, speeches, informative talks, and panel discussions in everyday conversations.',
    teachingDays: 4,
  },
  {
    id: 'CMP-10F-1',
    gradeLevel: 10,
    subjectId: 'SUB-FIL',
    term: 'Term 2',
    description: 'Nasusuri ang mga kaisipang nakapaloob sa mitolohiya batay sa suliranin ng akda at kilos ng tauhan.',
    teachingDays: 4,
  },
  {
    id: 'CMP-11S-1',
    gradeLevel: 11,
    subjectId: 'SUB-SCI',
    term: 'Term 1',
    description: 'Explain the formation of the universe and the solar system using major scientific theories.',
    teachingDays: 5,
  },
  {
    id: 'CMP-12AP-1',
    gradeLevel: 12,
    subjectId: 'SUB-AP',
    term: 'Term 3',
    description: 'Analyze contemporary issues related to governance, civic participation, and sustainable development.',
    teachingDays: 5,
  },
];

const SEED_QUESTIONS: QuestionItem[] = [
  {
    id: 'Q-2026-001',
    gradeLevel: 7,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    competencyId: 'CMP-7M-1',
    type: 'Multiple Choice',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Understanding',
    difficulty: 'Easy',
    stem: 'If A = {2, 4, 6, 8, 10}, what is the cardinality of set A, denoted as n(A)?',
    choices: ['4', '5', '6', '10'],
    answerKey: 'B',
    explanation: 'Cardinality is the total number of distinct elements in a set. Set A has 5 elements.',
    authorId: 'USR-004',
    authorName: 'Mr. Carlo Navarro',
    schoolId: 'SCH-002',
    schoolName: 'Zamboanga del Norte National High School',
    dateSubmitted: '2026-10-02',
    reviewerName: 'Mrs. Rosario De La Cruz',
    approvalDate: '2026-10-04',
    status: 'Approved',
    revisionHistory: [
      { date: '2026-10-02', user: 'Mr. Carlo Navarro', action: 'Submitted', comment: 'Initial draft.' },
      { date: '2026-10-04', user: 'Mrs. Rosario De La Cruz', action: 'Approved', comment: 'Clear and aligned.' },
    ],
  },
  {
    id: 'Q-2026-002',
    gradeLevel: 7,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    competencyId: 'CMP-7M-2',
    type: 'Problem-Solving / Computation',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Applying',
    difficulty: 'Average',
    stem: 'In a survey of 40 Grade 7 learners at Dapitan City NHS, 25 like Mathematics, 20 like Science, and 10 like both subjects. How many learners like ONLY Mathematics?',
    answerKey: '15 learners',
    explanation: 'Learners who like only Mathematics = 25 − 10 = 15.',
    tableData: {
      headers: ['Category', 'Number of Learners'],
      rows: [
        ['Total Surveyed', '40'],
        ['Like Mathematics', '25'],
        ['Like Science', '20'],
        ['Like Both', '10'],
      ],
    },
    authorId: 'USR-005',
    authorName: 'Ms. Grace Lim',
    schoolId: 'SCH-004',
    schoolName: 'Taguilon National High School',
    dateSubmitted: '2026-10-05',
    reviewerName: 'Dr. Maria Clara Santos',
    approvalDate: '2026-10-06',
    status: 'Approved',
    revisionHistory: [
      { date: '2026-10-05', user: 'Ms. Grace Lim', action: 'Submitted', comment: 'Added summary table.' },
      { date: '2026-10-06', user: 'Dr. Maria Clara Santos', action: 'Approved', comment: 'Ready for bank.' },
    ],
  },
  {
    id: 'Q-2026-003',
    gradeLevel: 8,
    subjectId: 'SUB-SCI',
    term: 'Term 1',
    competencyId: 'CMP-8S-1',
    type: 'Multiple Choice',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Applying',
    difficulty: 'Average',
    stem: 'According to Newton’s Second Law (F = ma), what force is required to accelerate a 5 kg cart at 3 m/s²?',
    choices: ['8 N', '12 N', '15 N', '20 N'],
    answerKey: 'C',
    explanation: 'F = 5 kg × 3 m/s² = 15 N.',
    authorId: 'USR-004',
    authorName: 'Mr. Carlo Navarro',
    schoolId: 'SCH-002',
    schoolName: 'Zamboanga del Norte National High School',
    dateSubmitted: '2026-10-09',
    status: 'Pending',
    revisionHistory: [
      { date: '2026-10-09', user: 'Mr. Carlo Navarro', action: 'Submitted', comment: 'For Term 1 Science.' },
    ],
  },
  {
    id: 'Q-2026-004',
    gradeLevel: 9,
    subjectId: 'SUB-MATH',
    term: 'Term 1',
    competencyId: 'CMP-9M-1',
    type: 'Multiple Choice',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Analyzing',
    difficulty: 'Difficult',
    stem: 'What are the roots of the quadratic equation x² − 5x + 6 = 0?',
    choices: ['1 and 6', '2 and 3', '−2 and −3', '−1 and −6'],
    answerKey: 'B',
    explanation: 'Factoring gives (x − 2)(x − 3) = 0, so x = 2 or x = 3.',
    authorId: 'USR-003',
    authorName: 'Mrs. Rosario De La Cruz',
    schoolId: 'SCH-003',
    schoolName: 'Jose Rizal Memorial Science High School',
    dateSubmitted: '2026-10-10',
    reviewerName: 'Dr. Maria Clara Santos',
    approvalDate: '2026-10-11',
    status: 'Approved',
    revisionHistory: [
      { date: '2026-10-10', user: 'Mrs. Rosario De La Cruz', action: 'Submitted', comment: 'Standard Grade 9 item.' },
      { date: '2026-10-11', user: 'Dr. Maria Clara Santos', action: 'Approved', comment: 'Verified.' },
    ],
  },
  {
    id: 'Q-2026-005',
    gradeLevel: 10,
    subjectId: 'SUB-ENG',
    term: 'Term 2',
    competencyId: 'CMP-10E-1',
    type: 'True or False',
    taxonomy: 'SOLO',
    cognitiveLevel: 'Unistructural',
    difficulty: 'Easy',
    stem: 'A news report should prioritize verifiable facts over personal opinions.',
    answerKey: 'True',
    explanation: 'Journalistic standards require news reports to be objective and fact-based.',
    authorId: 'USR-005',
    authorName: 'Ms. Grace Lim',
    schoolId: 'SCH-004',
    schoolName: 'Taguilon National High School',
    dateSubmitted: '2026-10-12',
    status: 'Returned for Revision',
    reviewComment: 'Please add a short news excerpt to elevate the item to Multistructural or Relational level.',
    revisionHistory: [
      { date: '2026-10-12', user: 'Ms. Grace Lim', action: 'Submitted', comment: 'Draft item.' },
      {
        date: '2026-10-13',
        user: 'Mrs. Rosario De La Cruz',
        action: 'Returned for Revision',
        comment: 'Please add a short news excerpt to elevate the item to Multistructural or Relational level.',
      },
    ],
  },
  {
    id: 'Q-2026-006',
    gradeLevel: 11,
    subjectId: 'SUB-SCI',
    term: 'Term 1',
    competencyId: 'CMP-11S-1',
    type: 'Identification',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Remembering',
    difficulty: 'Easy',
    stem: 'What widely accepted cosmological theory explains that the universe began as an extremely hot and dense singularity about 13.8 billion years ago?',
    answerKey: 'Big Bang Theory',
    explanation: 'The Big Bang Theory is the leading explanation for the origin of the universe.',
    authorId: 'USR-003',
    authorName: 'Mrs. Rosario De La Cruz',
    schoolId: 'SCH-003',
    schoolName: 'Jose Rizal Memorial Science High School',
    dateSubmitted: '2026-10-14',
    status: 'Under Review',
    revisionHistory: [
      { date: '2026-10-14', user: 'Mrs. Rosario De La Cruz', action: 'Submitted', comment: 'Senior High Earth Science.' },
    ],
  },
];

const SEED_LOGS: AuditLog[] = [
  {
    id: 'LOG-001',
    timestamp: '2026-10-04 09:15',
    user: 'Mrs. Rosario De La Cruz',
    role: 'Master Teacher',
    action: 'Approved Question',
    details: 'Approved Q-2026-001 (Grade 7 Mathematics, Term 1).',
  },
  {
    id: 'LOG-002',
    timestamp: '2026-10-13 14:20',
    user: 'Mrs. Rosario De La Cruz',
    role: 'Master Teacher',
    action: 'Returned Question',
    details: 'Returned Q-2026-005 for revision with feedback.',
  },
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function EZItemBank() {
  // Persisted state loader
  const loadInitialState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore corrupted storage
    }
    return null;
  };

  const initial = useMemo(() => loadInitialState(), []);

  const [schools, setSchools] = useState<School[]>(initial?.schools || SEED_SCHOOLS);
  const [users, setUsers] = useState<User[]>(initial?.users || SEED_USERS);
  const [subjects, setSubjects] = useState<Subject[]>(initial?.subjects || SEED_SUBJECTS);
  const [competencies, setCompetencies] = useState<Competency[]>(initial?.competencies || SEED_COMPETENCIES);
  const [questions, setQuestions] = useState<QuestionItem[]>(initial?.questions || SEED_QUESTIONS);
  const [tosRecords, setTosRecords] = useState<TOSRecord[]>(initial?.tosRecords || []);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>(initial?.assessments || []);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initial?.auditLogs || SEED_LOGS);
  const [suggestions, setSuggestions] = useState<Suggestion[]>(initial?.suggestions || []);

  // Active Demo Role & User
  const [activeRole, setActiveRole] = useState<Role>('Admin');
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          schools,
          users,
          subjects,
          competencies,
          questions,
          tosRecords,
          assessments,
          auditLogs,
          suggestions,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [schools, users, subjects, competencies, questions, tosRecords, assessments, auditLogs, suggestions]);

  // Active user derived from activeRole
  const currentUser = useMemo(() => {
    return users.find((u) => u.role === activeRole && u.active) || users[0];
  }, [users, activeRole]);

  const currentSchool = useMemo(() => {
    return schools.find((s) => s.id === currentUser?.schoolId) || schools[0];
  }, [schools, currentUser]);

  const canVerify = activeRole === 'Admin' || activeRole === 'School Head' || activeRole === 'Master Teacher';

  // Helper: check if the current user is allowed to verify a specific question
  const canVerifyQuestion = (q: QuestionItem) => {
    if (activeRole === 'Admin' || activeRole === 'School Head') return true;
    if (activeRole === 'Master Teacher') {
      const assigned = currentUser?.subjectIds;
      // If no specific subjects are assigned yet, allow all as fallback
      if (!assigned || assigned.length === 0) return true;
      return assigned.includes(q.subjectId);
    }
    return false;
  };

  const addLog = (action: string, details: string) => {
    const entry: AuditLog = {
      id: uid('LOG'),
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      user: currentUser?.name || 'System',
      role: activeRole,
      action,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  // Helper lookups
  const getSubjectName = (id: string) => subjects.find((s) => s.id === id)?.name || id;
  const getSchoolName = (id: string) => schools.find((s) => s.id === id)?.name || id;
  const getCompetency = (id: string) => competencies.find((c) => c.id === id);

  // ============================================================================
  // SHARED ITEM BANK & QUESTION FORM STATE
  // ============================================================================

  const [filterGrade, setFilterGrade] = useState<string>('ALL');
  const [filterSubject, setFilterSubject] = useState<string>('ALL');
  const [filterTerm, setFilterTerm] = useState<string>('ALL');
  const [filterCompetency, setFilterCompetency] = useState<string>('ALL');
  const [filterTaxonomy, setFilterTaxonomy] = useState<string>('ALL');
  const [filterCogLevel, setFilterCogLevel] = useState<string>('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('ALL');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionPreviewMode, setQuestionPreviewMode] = useState(false);
  const stemInputRef = useRef<HTMLTextAreaElement | null>(null);

  const [qForm, setQForm] = useState<{
    gradeLevel: GradeLevel;
    subjectId: string;
    term: Term;
    competencyId: string;
    type: QuestionType;
    taxonomy: TaxonomyType;
    cognitiveLevel: string;
    difficulty: Difficulty;
    stem: string;
    choices: string[];
    answerKey: string;
    explanation: string;
    imageDataUrl?: string;
    tableData?: QuestionTable;
  }>({
    gradeLevel: 7,
    subjectId: subjects[2]?.id || subjects[0]?.id || '',
    term: 'Term 1',
    competencyId: '',
    type: 'Multiple Choice',
    taxonomy: 'Blooms',
    cognitiveLevel: 'Understanding',
    difficulty: 'Average',
    stem: '',
    choices: ['', '', '', ''],
    answerKey: 'A',
    explanation: '',
  });

  // Fraction Builder modal state
  const [fracOpen, setFracOpen] = useState(false);
  const [fracNum, setFracNum] = useState('');
  const [fracDen, setFracDen] = useState('');

  // Table Builder modal state
  const [tableBuilderOpen, setTableBuilderOpen] = useState(false);
  const [tblRows, setTblRows] = useState(2);
  const [tblCols, setTblCols] = useState(2);
  const [tblDraft, setTblDraft] = useState<string[][]>([
    ['Header 1', 'Header 2'],
    ['Row 1 Col 1', 'Row 1 Col 2'],
    ['Row 2 Col 1', 'Row 2 Col 2'],
  ]);

  // Strict Competency Filtering inside Add/Edit Question Modal
  const matchingCompetencies = useMemo(() => {
    return competencies.filter(
      (c) =>
        c.gradeLevel === qForm.gradeLevel &&
        c.subjectId === qForm.subjectId &&
        c.term === qForm.term
    );
  }, [competencies, qForm.gradeLevel, qForm.subjectId, qForm.term]);

  useEffect(() => {
    if (questionModalOpen) {
      if (matchingCompetencies.length > 0) {
        if (!matchingCompetencies.some((c) => c.id === qForm.competencyId)) {
          setQForm((prev) => ({ ...prev, competencyId: matchingCompetencies[0].id }));
        }
      } else {
        setQForm((prev) => ({ ...prev, competencyId: '' }));
      }
    }
  }, [matchingCompetencies, questionModalOpen]);

  const insertIntoStem = (text: string) => {
    const el = stemInputRef.current;
    if (!el) {
      setQForm((prev) => ({ ...prev, stem: prev.stem + text }));
      return;
    }
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const updated = qForm.stem.slice(0, start) + text + qForm.stem.slice(end);
    setQForm((prev) => ({ ...prev, stem: updated }));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + text.length, start + text.length);
    }, 0);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setQForm((prev) => ({ ...prev, imageDataUrl: String(reader.result) }));
    };
    reader.readAsDataURL(file);
  };

  const openAddQuestion = () => {
    setEditingQuestionId(null);
    setQuestionPreviewMode(false);
    const defaultSub = subjects[0]?.id || '';
    setQForm({
      gradeLevel: 7,
      subjectId: defaultSub,
      term: 'Term 1',
      competencyId: '',
      type: 'Multiple Choice',
      taxonomy: 'Blooms',
      cognitiveLevel: 'Understanding',
      difficulty: 'Average',
      stem: '',
      choices: ['', '', '', ''],
      answerKey: 'A',
      explanation: '',
      imageDataUrl: undefined,
      tableData: undefined,
    });
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (q: QuestionItem) => {
    setEditingQuestionId(q.id);
    setQuestionPreviewMode(false);
    setQForm({
      gradeLevel: q.gradeLevel,
      subjectId: q.subjectId,
      term: q.term,
      competencyId: q.competencyId,
      type: q.type,
      taxonomy: q.taxonomy,
      cognitiveLevel: q.cognitiveLevel,
      difficulty: q.difficulty,
      stem: q.stem,
      choices: q.choices ? [...q.choices] : ['', '', '', ''],
      answerKey: q.answerKey,
      explanation: q.explanation,
      imageDataUrl: q.imageDataUrl,
      tableData: q.tableData,
    });
    setQuestionModalOpen(true);
  };

  const saveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qForm.stem.trim()) {
      showToast('Please enter a question stem.', 'error');
      return;
    }
    if (!qForm.competencyId) {
      showToast('Please select a matching learning competency (or add one in Curriculum Management).', 'error');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);

    if (editingQuestionId) {
      setQuestions((prev) =>
        prev.map((q) => {
          if (q.id !== editingQuestionId) return q;
          const updated: QuestionItem = {
            ...q,
            ...qForm,
            choices: qForm.type === 'Multiple Choice' ? qForm.choices : undefined,
            status: q.status === 'Returned for Revision' ? 'Pending' : q.status,
            revisionHistory: [
              ...q.revisionHistory,
              {
                date: today,
                user: currentUser.name,
                action: q.status === 'Returned for Revision' ? 'Revised & Resubmitted' : 'Updated',
                comment: 'Question edited.',
              },
            ],
          };
          return updated;
        })
      );
      addLog('Updated Question', `Updated ${editingQuestionId} (${getSubjectName(qForm.subjectId)}, Grade ${qForm.gradeLevel}).`);
      showToast('Question updated successfully.');
    } else {
      const newId = `Q-${new Date().getFullYear()}-${String(questions.length + 1).padStart(3, '0')}`;
      const newItem: QuestionItem = {
        id: newId,
        ...qForm,
        choices: qForm.type === 'Multiple Choice' ? qForm.choices : undefined,
        authorId: currentUser.id,
        authorName: currentUser.name,
        schoolId: currentSchool.id,
        schoolName: currentSchool.name,
        dateSubmitted: today,
        status: canVerify && activeRole === 'Admin' ? 'Approved' : 'Pending',
        reviewerName: activeRole === 'Admin' ? currentUser.name : undefined,
        approvalDate: activeRole === 'Admin' ? today : undefined,
        revisionHistory: [
          { date: today, user: currentUser.name, action: 'Submitted', comment: 'Initial submission.' },
        ],
      };
      setQuestions((prev) => [newItem, ...prev]);
      addLog('Submitted Question', `Created ${newId} (${getSubjectName(qForm.subjectId)}, Grade ${qForm.gradeLevel}).`);
      showToast(`Question ${newId} saved to the shared item bank.`);
    }
    setQuestionModalOpen(false);
  };

  // Verification Modal State
  const [verifyTab, setVerifyTab] = useState<QuestionStatus>('Pending');
  const [verifyTarget, setVerifyTarget] = useState<QuestionItem | null>(null);
  const [verifyAction, setVerifyAction] = useState<QuestionStatus>('Approved');
  const [verifyComment, setVerifyComment] = useState('');

  const handleVerifySubmit = () => {
    if (!verifyTarget) return;
    if ((verifyAction === 'Returned for Revision' || verifyAction === 'Rejected') && !verifyComment.trim()) {
      showToast('A comment/reason is required when returning or rejecting a question.', 'error');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== verifyTarget.id) return q;
        return {
          ...q,
          status: verifyAction,
          reviewerName: currentUser.name,
          approvalDate: verifyAction === 'Approved' ? today : q.approvalDate,
          reviewComment: verifyComment.trim() || undefined,
          revisionHistory: [
            ...q.revisionHistory,
            {
              date: today,
              user: currentUser.name,
              action: verifyAction,
              comment: verifyComment.trim() || `Marked as ${verifyAction}`,
            },
          ],
        };
      })
    );
    addLog(`Verification: ${verifyAction}`, `${verifyTarget.id} marked as ${verifyAction}.`);
    showToast(`${verifyTarget.id} marked as ${verifyAction}.`);
    setVerifyTarget(null);
    setVerifyComment('');
  };

  // Filtered Questions for Item Bank
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (filterGrade !== 'ALL' && String(q.gradeLevel) !== filterGrade) return false;
      if (filterSubject !== 'ALL' && q.subjectId !== filterSubject) return false;
      if (filterTerm !== 'ALL' && q.term !== filterTerm) return false;
      if (filterCompetency !== 'ALL' && q.competencyId !== filterCompetency) return false;
      if (filterTaxonomy !== 'ALL' && q.taxonomy !== filterTaxonomy) return false;
      if (filterCogLevel !== 'ALL' && q.cognitiveLevel !== filterCogLevel) return false;
      if (filterDifficulty !== 'ALL' && q.difficulty !== filterDifficulty) return false;
      if (filterType !== 'ALL' && q.type !== filterType) return false;
      if (filterStatus !== 'ALL' && q.status !== filterStatus) return false;
      if (
        searchQuery.trim() &&
        !`${q.id} ${q.stem} ${q.authorName} ${q.schoolName}`.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [
    questions,
    filterGrade,
    filterSubject,
    filterTerm,
    filterCompetency,
    filterTaxonomy,
    filterCogLevel,
    filterDifficulty,
    filterType,
    filterStatus,
    searchQuery,
  ]);

  // ============================================================================
  // TOS GENERATOR STATE
  // ============================================================================

  const [tosTitle, setTosTitle] = useState('Term 1 Summative Examination — Table of Specifications');
  const [tosGrade, setTosGrade] = useState<GradeLevel>(7);
  const [tosSubject, setTosSubject] = useState<string>(subjects[2]?.id || subjects[0]?.id || '');
  const [tosTerm, setTosTerm] = useState<Term>('Term 1');
  const [tosTaxonomy, setTosTaxonomy] = useState<TaxonomyType>('Blooms');
  const [tosTotalItems, setTosTotalItems] = useState<number>(20);
  const [tosLevelPercents, setTosLevelPercents] = useState<Record<string, number>>({ ...DEFAULT_BLOOMS_PERCENTS });
  const [selectedCompIds, setSelectedCompIds] = useState<string[]>([]);
  const [tosDaysByCompId, setTosDaysByCompId] = useState<Record<string, number>>({});
  const [tosRows, setTosRows] = useState<TOSCompetencyRow[]>([]);

  const tosAvailableComps = useMemo(() => {
    return competencies.filter(
      (c) => c.gradeLevel === tosGrade && c.subjectId === tosSubject && c.term === tosTerm
    );
  }, [competencies, tosGrade, tosSubject, tosTerm]);

  useEffect(() => {
    setSelectedCompIds(tosAvailableComps.map((c) => c.id));
    setTosDaysByCompId((prev) => {
      const next = { ...prev };
      tosAvailableComps.forEach((c) => {
        if (next[c.id] === undefined) {
          next[c.id] = c.teachingDays;
        }
      });
      return next;
    });
  }, [tosGrade, tosSubject, tosTerm, tosAvailableComps.length]);

  const handleTaxonomySwitch = (tax: TaxonomyType) => {
    setTosTaxonomy(tax);
    setTosLevelPercents(tax === 'Blooms' ? { ...DEFAULT_BLOOMS_PERCENTS } : { ...DEFAULT_SOLO_PERCENTS });
  };

  const tosPercentSum = Object.values(tosLevelPercents).reduce((a, b) => a + Number(b || 0), 0);

  const computeTOS = () => {
    if (tosPercentSum !== 100) {
      showToast(`Cognitive level percentages must total 100% (currently ${tosPercentSum}%).`, 'error');
      return;
    }
    const chosen = tosAvailableComps.filter((c) => selectedCompIds.includes(c.id));
    if (chosen.length === 0) {
      showToast('Select at least one competency to compute the TOS.', 'error');
      return;
    }

    const levels = getLevelsForTaxonomy(tosTaxonomy);
    const daysList = chosen.map((c) => Math.max(0, Number(tosDaysByCompId[c.id] ?? c.teachingDays)));
    const totalDays = daysList.reduce((a, b) => a + b, 0);
    if (totalDays <= 0) {
      showToast('Enter at least 1 teaching day across the selected competencies.', 'error');
      return;
    }
    const rowTotals = largestRemainderRound(daysList, tosTotalItems);

    let cursor = 1;
    const generatedRows: TOSCompetencyRow[] = chosen.map((c, idx) => {
      const itemCount = rowTotals[idx];
      const compDays = daysList[idx];
      const levelTargets = levels.map((lvl) => tosLevelPercents[lvl] || 0);
      const roundedCounts = largestRemainderRound(levelTargets, itemCount);
      const levelCounts: Record<string, number> = {};
      levels.forEach((lvl, li) => {
        levelCounts[lvl] = roundedCounts[li];
      });
      const start = cursor;
      const end = cursor + itemCount - 1;
      const itemPlacement = itemCount <= 0 ? '—' : start === end ? `${start}` : `${start}–${end}`;
      cursor += itemCount;
      return {
        competencyId: c.id,
        weekNo: `Week ${idx + 1}`,
        description: c.description,
        teachingDays: compDays,
        weightPercent: Math.round((compDays / totalDays) * 1000) / 10,
        levelCounts,
        itemPlacement,
      };
    });

    setTosRows(generatedRows);
    showToast('TOS calculated using largest-remainder rounding.');
  };

  const saveTOSToHistory = () => {
    if (tosRows.length === 0) {
      showToast('Compute the TOS first before saving.', 'error');
      return;
    }
    const record: TOSRecord = {
      id: uid('TOS'),
      title: tosTitle,
      schoolId: currentSchool.id,
      gradeLevel: tosGrade,
      subjectId: tosSubject,
      term: tosTerm,
      taxonomy: tosTaxonomy,
      totalItems: tosTotalItems,
      levelPercentages: { ...tosLevelPercents },
      rows: tosRows,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setTosRecords((prev) => [record, ...prev]);
    addLog('Saved TOS', `Saved TOS "${record.title}" (${record.totalItems} items).`);
    showToast('TOS saved to history.');
  };

  const exportTOSWord = () => {
    if (tosRows.length === 0) {
      showToast('Compute the TOS before exporting.', 'error');
      return;
    }
    const levels = getLevelsForTaxonomy(tosTaxonomy);
    let itemCursor = 1;
    const headerHtml = `
      <div class="header-center">
        <p style="margin:0;font-size:10pt;">Republic of the Philippines • Department of Education</p>
        <h2 style="margin:4px 0;font-size:14pt;">${currentSchool.name}</h2>
        <p style="margin:0;font-size:9pt;">${currentSchool.address}</p>
        <h3 style="margin:10px 0 4px 0;font-size:12pt;">TABLE OF SPECIFICATIONS (TOS)</h3>
        <p style="margin:0 0 10px 0;font-size:10pt;"><b>${tosTitle}</b> | Grade ${tosGrade} — ${getSubjectName(tosSubject)} | ${tosTerm} | ${tosTaxonomy === 'Blooms' ? "Revised Bloom's Taxonomy" : 'SOLO Taxonomy'}</p>
      </div>
      <table>
        <thead>
          <tr>
            <th rowspan="2" style="text-align:center;">WEEK NO.</th>
            <th rowspan="2" style="text-align:left;">LEARNING COMPETENCY</th>
            <th rowspan="2" style="text-align:center;">NO. OF TEACHING HOURS</th>
            <th rowspan="2" style="text-align:center;">NO. OF ITEMS</th>
            <th colspan="${levels.length}" style="text-align:center;">ITEM PLACEMENT</th>
          </tr>
          <tr>
            ${levels
              .map(
                (l) =>
                  `<th style="text-align:center;">${tosTaxonomy === 'SOLO' ? l : (BLOOMS_SHORT_LABELS[l] || l)}</th>`
              )
              .join('')}
          </tr>
        </thead>
        <tbody>
          ${tosRows
            .map((r) => {
              const rowSum = levels.reduce((a, l) => a + (r.levelCounts[l] || 0), 0);
              const cellHtml = levels
                .map((l) => {
                  const cnt = r.levelCounts[l] || 0;
                  if (cnt <= 0) return `<td style="text-align:center;">—</td>`;
                  const start = itemCursor;
                  const end = itemCursor + cnt - 1;
                  itemCursor += cnt;
                  const label = start === end ? `${start}` : `${start}–${end}`;
                  return `<td style="text-align:center;"><b>${cnt}</b><br/><span style="font-size:8.5pt;color:#475569;">(${label})</span></td>`;
                })
                .join('');
              return `<tr>
                <td style="text-align:center;">${r.weekNo || '—'}</td>
                <td>${r.description}</td>
                <td style="text-align:center;">${r.teachingDays}</td>
                <td style="text-align:center;font-weight:bold;">${rowSum}</td>
                ${cellHtml}
              </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;
    downloadWordDoc(`TOS_Grade${tosGrade}_${tosTerm.replace(/\s+/g, '')}`, headerHtml);
    showToast('TOS exported to Word (.doc).');
  };

  // ============================================================================
  // ASSESSMENT & EXAMINATION GENERATOR STATE
  // ============================================================================

  const [examTitle, setExamTitle] = useState('First Term Summative Test');
  const [examGrade, setExamGrade] = useState<GradeLevel>(7);
  const [examSubject, setExamSubject] = useState<string>(subjects[2]?.id || subjects[0]?.id || '');
  const [examTerm, setExamTerm] = useState<Term>('Term 1');
  const [examDate, setExamDate] = useState(new Date().toISOString().slice(0, 10));
  const [examInstructions, setExamInstructions] = useState(
    'Read each item carefully. Write your answers clearly on your answer sheet. No erasures allowed.'
  );
  const [examItemCount, setExamItemCount] = useState<number>(5);
  const [examVersionsCount, setExamVersionsCount] = useState<1 | 2 | 3>(2);
  const [globalTypeMode, setGlobalTypeMode] = useState<'ORIGINAL' | QuestionType>('ORIGINAL');
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(3);
  const [rangeType, setRangeType] = useState<QuestionType>('Identification');
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentRecord | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewVersionIdx, setPreviewVersionIdx] = useState(0);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [rewritingItemNum, setRewritingItemNum] = useState<number | null>(null);
  const [editingExamItemNum, setEditingExamItemNum] = useState<number | null>(null);

  const updateExamItemField = (itemNumber: number, patch: Partial<AssessmentItem>) => {
    if (!currentAssessment) return;
    const updatedVersions = currentAssessment.versions.map((v, i) =>
      i === previewVersionIdx
        ? { ...v, items: v.items.map((it) => (it.number === itemNumber ? { ...it, ...patch } : it)) }
        : v
    );
    const updatedAssessment = { ...currentAssessment, versions: updatedVersions };
    setCurrentAssessment(updatedAssessment);
    setAssessments((prev) =>
      prev.map((a) => (a.id === updatedAssessment.id ? updatedAssessment : a))
    );
  };

  const generateExamFromTOS = () => {
    setExamTitle(tosTitle.replace('Table of Specifications', 'Examination'));
    setExamGrade(tosGrade);
    setExamSubject(tosSubject);
    setExamTerm(tosTerm);
    setExamItemCount(tosTotalItems);
    setActiveTab('assessment');
    showToast('Loaded TOS configuration into Exam Generator.');
  };

  const generateAssessment = () => {
    const approvedPool = questions.filter((q) => q.status === 'Approved');
    if (approvedPool.length === 0) {
      showToast('No approved questions available in the shared item bank.', 'error');
      return;
    }
    const matching = approvedPool.filter(
      (q) => q.gradeLevel === examGrade && q.subjectId === examSubject && q.term === examTerm
    );
    const pool = matching.length > 0 ? matching : approvedPool;
    const count = Math.min(examItemCount, pool.length);

    const buildVersion = (label: 'A' | 'B' | 'C', shift: number): AssessmentVersion => {
      const rotated = [...pool.slice(shift % pool.length), ...pool.slice(0, shift % pool.length)];
      const selected = rotated.slice(0, count);
      const items: AssessmentItem[] = selected.map((q, idx) => {
        const targetType = globalTypeMode === 'ORIGINAL' ? q.type : globalTypeMode;
        let choices = q.choices ? [...q.choices] : undefined;
        let answerKey = q.answerKey;
        if (targetType === 'Multiple Choice' && choices && choices.length > 0) {
          const sorted = sortChoicesLowestShortest(choices, answerKey);
          choices = sorted.sortedChoices;
          answerKey = sorted.newAnswerKey;
        }
        return {
          sourceQuestionId: q.id,
          number: idx + 1,
          type: targetType,
          stem: q.stem,
          choices,
          answerKey,
          explanation: q.explanation,
          imageDataUrl: q.imageDataUrl,
          tableData: q.tableData,
          cognitiveLevel: q.cognitiveLevel,
          competencyId: q.competencyId,
        };
      });
      return { label, items };
    };

    const labels: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'].slice(0, examVersionsCount) as ('A' | 'B' | 'C')[];
    const versions = labels.map((lbl, idx) => buildVersion(lbl, idx));

    const rec: AssessmentRecord = {
      id: uid('EXAM'),
      title: examTitle,
      schoolId: currentSchool.id,
      gradeLevel: examGrade,
      section: '',
      subjectId: examSubject,
      term: examTerm,
      date: examDate,
      instructions: examInstructions,
      versions,
      createdBy: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setCurrentAssessment(rec);
    setAssessments((prev) => [rec, ...prev]);
    setPreviewVersionIdx(0);
    setEditingExamItemNum(null);
    addLog('Generated Exam', `Generated "${rec.title}" (${count} items, ${versions.length} version(s)).`);
    showToast(`Generated ${versions.length} version(s) with ${count} item(s).`);
  };

  const applyRangeConversion = () => {
    if (!currentAssessment) return;
    const version = currentAssessment.versions[previewVersionIdx];
    if (!version) return;
    const updatedItems = version.items.map((it) => {
      if (it.number >= rangeStart && it.number <= rangeEnd) {
        return { ...it, type: rangeType };
      }
      return it;
    });
    const updatedVersions = currentAssessment.versions.map((v, i) =>
      i === previewVersionIdx ? { ...v, items: updatedItems } : v
    );
    const updated = { ...currentAssessment, versions: updatedVersions };
    setCurrentAssessment(updated);
    setAssessments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    showToast(`Converted items ${rangeStart}–${rangeEnd} to ${rangeType}.`);
  };

  const handlePerItemAIRewrite = async (
    itemNumber: number,
    targetType: QuestionType,
    targetLevel?: string
  ) => {
    if (!currentAssessment) return;
    const version = currentAssessment.versions[previewVersionIdx];
    const targetItem = version?.items.find((it) => it.number === itemNumber);
    if (!targetItem) return;

    setRewritingItemNum(itemNumber);
    try {
      const rewritten = await rewriteQuestionWithAI(targetItem, targetType, targetLevel);
      updateExamItemField(itemNumber, rewritten);
      showToast(`Item #${itemNumber} rewritten as ${targetType} (${rewritten.cognitiveLevel || targetItem.cognitiveLevel}).`);
    } catch {
      showToast('Failed to rewrite item.', 'error');
    } finally {
      setRewritingItemNum(null);
    }
  };

  const exportExamWord = (mode: 'student' | 'answerkey' | 'teacher') => {
    if (!currentAssessment) return;
    const version = currentAssessment.versions[previewVersionIdx];
    if (!version) return;

    const headerHtml = `
      <div class="header-center">
        <p style="margin:0;font-size:10pt;">Republic of the Philippines • Department of Education</p>
        <h2 style="margin:4px 0;font-size:14pt;">${currentSchool.name}</h2>
        <p style="margin:0;font-size:9pt;">${currentSchool.address}</p>
        <h3 style="margin:10px 0 4px 0;font-size:12pt;">${currentAssessment.title} — Version ${version.label} ${mode === 'answerkey' ? '(ANSWER KEY)' : mode === 'teacher' ? "(TEACHER'S COPY)" : ''}</h3>
        <p style="margin:0 0 8px 0;font-size:10pt;">${getSubjectName(currentAssessment.subjectId)} | Grade ${currentAssessment.gradeLevel} | ${currentAssessment.term} | ${currentAssessment.date}</p>
      </div>
    `;

    const bodyHtml = version.items
      .map((it) => {
        if (mode === 'answerkey') {
          return `<p style="margin:4px 0;"><b>${it.number}.</b> ${it.answerKey}</p>`;
        }
        const imgHtml = it.imageDataUrl
          ? `<img src="${it.imageDataUrl}" alt="Illustration" style="max-width:240px;max-height:170px;width:auto;height:auto;object-fit:contain;" />`
          : '';
        const tblHtml = it.tableData
          ? `<table><thead><tr>${it.tableData.headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${it.tableData.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`
          : '';
        const choicesHtml =
          it.type === 'Multiple Choice' && it.choices
            ? `<div style="margin-left:18px;">${it.choices.map((c, ci) => `<div>${['A', 'B', 'C', 'D'][ci]}. ${c}</div>`).join('')}</div>`
            : '';
        const teacherHtml =
          mode === 'teacher'
            ? `<p style="margin:2px 0 0 18px;color:#0f766e;font-size:9.5pt;"><b>Answer:</b> ${it.answerKey} ${it.explanation ? `— ${it.explanation}` : ''}</p>`
            : '';
        return `<div style="margin-bottom:10px;"><p style="margin:0;"><b>${it.number}.</b> ${it.stem}</p>${imgHtml}${tblHtml}${choicesHtml}${teacherHtml}</div>`;
      })
      .join('');

    downloadWordDoc(
      `${currentAssessment.title.replace(/\s+/g, '_')}_V${version.label}_${mode}`,
      headerHtml + (mode !== 'answerkey' ? `<p><b>General Instructions:</b> ${currentAssessment.instructions}</p>` : '') + bodyHtml
    );
    showToast(`Exported ${mode} copy to Word (.doc).`);
  };

  // ============================================================================
  // CURRICULUM, SCHOOLS & USERS STATE
  // ============================================================================

  const [newSubjectName, setNewSubjectName] = useState('');
  const [bulkGrade, setBulkGrade] = useState<GradeLevel>(7);
  const [bulkSubject, setBulkSubject] = useState<string>(subjects[2]?.id || subjects[0]?.id || '');
  const [bulkTerm, setBulkTerm] = useState<Term>('Term 1');
  const [bulkDays, setBulkDays] = useState<number>(4);
  const [bulkText, setBulkText] = useState('');
  const [compFilterSubject, setCompFilterSubject] = useState<string>('ALL');
  const [compFilterTerm, setCompFilterTerm] = useState<string>('ALL');
  const [confirmDeleteCompId, setConfirmDeleteCompId] = useState<string | null>(null);

  // Suggestion Box state
  const [sugCategory, setSugCategory] = useState<string>('Feature Request');
  const [sugMessage, setSugMessage] = useState<string>('');

  const handleSubmitSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sugMessage.trim()) {
      showToast('Please enter your suggestion before sending.', 'error');
      return;
    }
    const newSug: Suggestion = {
      id: uid('SUG'),
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: activeRole,
      schoolName: currentSchool.name,
      category: sugCategory,
      message: sugMessage.trim(),
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'New',
    };
    setSuggestions((prev) => [newSug, ...prev]);
    setSugMessage('');
    addLog('Sent Suggestion', `${currentUser.name} sent a suggestion (${sugCategory}) to Admin.`);
    showToast('Your suggestion has been sent to the Admin.');
  };

  const handleMarkSuggestionReviewed = (id: string) => {
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'Reviewed' } : s))
    );
    showToast('Suggestion marked as reviewed.');
  };

  const handleDeleteSuggestion = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
    showToast('Suggestion deleted.');
  };

  const handleDeleteCompetency = (comp: Competency) => {
    setCompetencies((prev) => prev.filter((c) => c.id !== comp.id));
    addLog('Deleted Competency', `Deleted competency ${comp.id} (Grade ${comp.gradeLevel}, ${comp.term}).`);
    showToast('Competency deleted.');
  };

  const handleAddSubject = () => {
    const trimmed = newSubjectName.trim();
    if (!trimmed) return;
    if (subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast('Subject already exists.', 'error');
      return;
    }
    const newSub: Subject = { id: uid('SUB'), name: trimmed };
    setSubjects((prev) => [...prev, newSub]);
    setNewSubjectName('');
    addLog('Added Subject', `Added subject "${trimmed}".`);
    showToast(`Added subject "${trimmed}".`);
  };

  const handleRemoveSubject = (id: string) => {
    const sub = subjects.find((s) => s.id === id);
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    addLog('Removed Subject', `Removed subject "${sub?.name || id}".`);
    showToast('Subject removed.');
  };

  const handleBulkAddCompetencies = () => {
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      showToast('Paste at least one learning competency (one per line).', 'error');
      return;
    }

    const existingSet = new Set(
      competencies
        .filter((c) => c.gradeLevel === bulkGrade && c.subjectId === bulkSubject && c.term === bulkTerm)
        .map((c) => c.description.trim().toLowerCase())
    );

    const uniqueNewLines: string[] = [];
    let duplicateCount = 0;

    for (const desc of lines) {
      const key = desc.toLowerCase();
      if (existingSet.has(key)) {
        duplicateCount++;
      } else {
        existingSet.add(key);
        uniqueNewLines.push(desc);
      }
    }

    if (uniqueNewLines.length === 0) {
      showToast(
        'Warning: All entered competencies already exist for this Grade Level, Subject, and Term. Nothing was saved.',
        'error'
      );
      return;
    }

    const newComps: Competency[] = uniqueNewLines.map((desc) => ({
      id: uid('CMP'),
      gradeLevel: bulkGrade,
      subjectId: bulkSubject,
      term: bulkTerm,
      description: desc,
      teachingDays: bulkDays,
    }));
    setCompetencies((prev) => [...newComps, ...prev]);
    setBulkText('');
    addLog('Bulk Added Competencies', `Added ${newComps.length} competencies for Grade ${bulkGrade} (${bulkTerm}).`);
    if (duplicateCount > 0) {
      showToast(
        `Added ${newComps.length} competency(ies). Skipped ${duplicateCount} duplicate(s).`,
        'info'
      );
    } else {
      showToast(`Added ${newComps.length} learning competencies.`);
    }
  };

  const [schoolFormOpen, setSchoolFormOpen] = useState(false);
  const [editingSchoolId, setEditingSchoolId] = useState<string | null>(null);
  const [sForm, setSForm] = useState({
    name: '',
    schoolId: '',
    address: '',
    division: 'Dapitan City',
    headName: '',
    contact: '',
  });

  const saveSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSchoolId) {
      setSchools((prev) =>
        prev.map((s) => (s.id === editingSchoolId ? { ...s, ...sForm } : s))
      );
      addLog('Updated School', `Updated school "${sForm.name}".`);
      showToast('School updated.');
    } else {
      const newSchool: School = { id: uid('SCH'), ...sForm };
      setSchools((prev) => [...prev, newSchool]);
      addLog('Registered School', `Registered school "${sForm.name}".`);
      showToast('School registered.');
    }
    setSchoolFormOpen(false);
  };

  const deleteSchool = (school: School) => {
    if (schools.length <= 1) {
      showToast('Cannot delete the last remaining school.', 'error');
      return;
    }
    setSchools((prev) => prev.filter((s) => s.id !== school.id));
    addLog('Deleted School', `Deleted school "${school.name}" (${school.schoolId}).`);
    showToast(`Deleted school "${school.name}".`);
  };

  const [userFormOpen, setUserFormOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [confirmDeleteSchoolId, setConfirmDeleteSchoolId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [uForm, setUForm] = useState<{
    name: string;
    email: string;
    role: Role;
    schoolId: string;
    subjectIds: string[];
    active: boolean;
  }>({
    name: '',
    email: '',
    role: 'Teacher',
    schoolId: schools[0]?.id || '',
    subjectIds: [],
    active: true,
  });

  const saveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      setUsers((prev) =>
        prev.map((u) => (u.id === editingUserId ? { ...u, ...uForm } : u))
      );
      addLog('Updated User', `Updated user "${uForm.name}" (${uForm.role}).`);
      showToast('User account updated.');
    } else {
      const newUser: User = { id: uid('USR'), ...uForm };
      setUsers((prev) => [...prev, newUser]);
      addLog('Created User', `Created user "${uForm.name}" (${uForm.role}).`);
      showToast('User account created.');
    }
    setUserFormOpen(false);
  };

  const deleteUser = (user: User) => {
    if (user.id === currentUser?.id) {
      showToast('You cannot delete the currently active user.', 'error');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    addLog('Deleted User', `Deleted user "${user.name}" (${user.role}).`);
    showToast(`Deleted user "${user.name}".`);
  };

  // ============================================================================
  // DASHBOARD ANALYTICS
  // ============================================================================

  const pendingCount = questions.filter(
    (q) => (q.status === 'Pending' || q.status === 'Under Review') && canVerifyQuestion(q)
  ).length;
  const approvedCount = questions.filter((q) => q.status === 'Approved').length;

  const subjectChartData = useMemo(() => {
    return subjects.map((s) => ({
      subject: s.name.length > 14 ? s.name.slice(0, 14) + '…' : s.name,
      count: questions.filter((q) => q.subjectId === s.id).length,
    }));
  }, [subjects, questions]);

  const statusData = useMemo(() => {
    return QUESTION_STATUSES.map((st) => ({
      name: st,
      value: questions.filter((q) => q.status === st).length,
    })).filter((d) => d.value > 0);
  }, [questions]);

  const schoolContribData = useMemo(() => {
    return schools.map((s) => ({
      school: s.name.length > 22 ? s.name.slice(0, 22) + '…' : s.name,
      items: questions.filter((q) => q.schoolId === s.id).length,
    }));
  }, [schools, questions]);

  const statusBadge = (status: QuestionStatus) => {
    const styles: Record<QuestionStatus, string> = {
      Pending: 'bg-amber-50 text-amber-700 border-amber-200',
      'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
      Approved: 'bg-teal-50 text-teal-700 border-teal-200',
      'Returned for Revision': 'bg-orange-50 text-orange-700 border-orange-200',
      Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
      Archived: 'bg-slate-100 text-slate-600 border-slate-300',
    };
    return (
      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${styles[status]}`}>
        {status}
      </span>
    );
  };

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ size?: number; className?: string }>; show: boolean }[] = [
    { id: 'dashboard', label: activeRole === 'Teacher' || activeRole === 'Master Teacher' ? 'Home' : 'Dashboard', icon: LayoutDashboard, show: true },
    { id: 'itembank', label: 'Shared Item Bank', icon: Database, show: true },
    { id: 'verification', label: 'Verification Queue', icon: CheckSquare, show: canVerify },
    { id: 'tos', label: 'TOS Generator', icon: FileSpreadsheet, show: true },
    { id: 'assessment', label: 'Exam Generator', icon: FileText, show: true },
    { id: 'curriculum', label: 'Curriculum', icon: BookOpen, show: activeRole === 'Admin' || activeRole === 'Master Teacher' || activeRole === 'School Head' },
    { id: 'schools', label: 'Schools & Users', icon: Building2, show: activeRole === 'Admin' || activeRole === 'School Head' },
    { id: 'reports', label: 'Reports & Logs', icon: ClipboardList, show: canVerify },
    { id: 'suggestions', label: 'Suggestions', icon: MessageSquare, show: true },
    { id: 'architecture', label: 'Architecture', icon: Server, show: activeRole === 'Admin' },
  ];

  const newSuggestionsCount = suggestions.filter((s) => s.status === 'New').length;
  // ============================================================================

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-teal-700 text-white border-teal-600'
              : toast.type === 'error'
              ? 'bg-rose-700 text-white border-rose-600'
              : 'bg-[#0f294a] text-white border-blue-800'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0f294a] text-white border-b border-blue-900 shadow-sm">
        <div className="px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg hover:bg-blue-900/60"
              aria-label="Toggle Menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center shadow">
                <GraduationCap size={20} className="text-white" />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight tracking-tight">EZ Item Bank</h1>
                <p className="text-[11px] text-blue-200 hidden sm:block">
                  Collaborative School Item Bank &amp; Assessment System (Grades 7–12)
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Demo Role Switcher */}
            <div className="flex items-center gap-2 bg-blue-950/70 border border-blue-800 rounded-lg px-2.5 py-1.5">
              <ShieldCheck size={14} className="text-amber-400 shrink-0" />
              <span className="text-[11px] text-blue-200 hidden md:inline">Demo Role:</span>
              <select
                value={activeRole}
                onChange={(e) => {
                  const r = e.target.value as Role;
                  setActiveRole(r);
                  showToast(`Switched view to ${r}`, 'info');
                }}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
              >
                <option value="Admin" className="text-slate-900">Admin</option>
                <option value="School Head" className="text-slate-900">School Head</option>
                <option value="Master Teacher" className="text-slate-900">Master Teacher</option>
                <option value="Teacher" className="text-slate-900">Teacher</option>
              </select>
            </div>

            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-xs font-semibold">{currentUser?.name}</span>
              <span className="text-[10px] text-blue-200 truncate max-w-[180px]">{currentSchool?.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 top-16 lg:top-0 z-20 w-64 bg-white border-r border-slate-200 transition-transform duration-200 flex flex-col`}
        >
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
            {navItems
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === item.id
                      ? 'bg-[#0f294a] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-blue-50 hover:text-[#1e3a8a]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={17} />
                    {item.label}
                  </span>
                  {item.id === 'verification' && pendingCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-400 text-[#0f294a]">
                      {pendingCount}
                    </span>
                  )}
                  {item.id === 'suggestions' && activeRole === 'Admin' && newSuggestionsCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-teal-500 text-white">
                      {newSuggestionsCount}
                    </span>
                  )}
                </button>
                );
              })}
          </nav>

          <div className="p-3 border-t border-slate-200 bg-slate-50">
            <div className="text-[11px] text-slate-500">
              <div className="font-semibold text-[#0f294a] mb-0.5">Academic Structure</div>
              Grades 7–12 • 3 Terms (Term 1–3)
              <div className="mt-1 text-teal-700 font-medium">All data persisted locally</div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* ===================== TEACHER & MASTER TEACHER HOME ===================== */}
          {activeTab === 'dashboard' && (activeRole === 'Teacher' || activeRole === 'Master Teacher') && (
            <div className="space-y-6 max-w-5xl mx-auto py-4">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Welcome, {currentUser?.name}</h2>
                <p className="text-sm text-slate-500">
                  Quick actions for {currentSchool?.name}. Choose a task below to get started.
                </p>
              </div>

              <div className={`grid grid-cols-1 gap-5 ${activeRole === 'Master Teacher' ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
                <button
                  onClick={openAddQuestion}
                  className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-[#1e3a8a] hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1e3a8a] flex items-center justify-center mb-4 group-hover:bg-[#1e3a8a] group-hover:text-white transition-colors">
                    <Plus size={24} />
                  </div>
                  <h3 className="text-base font-bold text-[#0f294a]">Contribute Item</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Submit a new question with math symbols, fractions, images, or data tables to the shared item bank.
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab('tos')}
                  className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-600 hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    <FileSpreadsheet size={24} />
                  </div>
                  <h3 className="text-base font-bold text-[#0f294a]">Generate TOS</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Build a Table of Specifications using Bloom&apos;s or SOLO Taxonomy and export to Word (.doc).
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab('assessment')}
                  className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-500 hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 group-hover:bg-amber-500 group-hover:text-[#0f294a] transition-colors">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-base font-bold text-[#0f294a]">Generate Exam</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Create multi-version exams (A, B, C) from approved items with automatic choice sorting and print view.
                  </p>
                </button>

                {activeRole === 'Master Teacher' && (
                  <button
                    onClick={() => setActiveTab('verification')}
                    className="text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-purple-600 hover:shadow-md transition-all group relative"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                        <CheckSquare size={24} />
                      </div>
                      {pendingCount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#0f294a] text-xs font-bold">
                          {pendingCount} pending
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#0f294a]">Verify Items</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Review and approve submitted questions in your assigned subject area(s).
                    </p>
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (activeRole === 'Admin' || activeRole === 'School Head') && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f294a]">
                    {activeRole} Dashboard
                  </h2>
                  <p className="text-sm text-slate-500">
                    Centralized DepEd collaborative item bank overview for {currentSchool.name}.
                  </p>
                </div>
                <button
                  onClick={openAddQuestion}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium shadow-sm"
                >
                  <Plus size={16} /> Contribute Question
                </button>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Total Shared Items</span>
                    <Database size={18} className="text-[#1e3a8a]" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-[#0f294a]">{questions.length}</div>
                  <div className="mt-1 text-xs text-slate-500">Across {schools.length} participating schools</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Approved Items</span>
                    <CheckCircle2 size={18} className="text-teal-600" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-teal-700">{approvedCount}</div>
                  <div className="mt-1 text-xs text-slate-500">Ready for TOS &amp; exam generation</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Awaiting Review</span>
                    <Clock size={18} className="text-amber-500" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-amber-600">{pendingCount}</div>
                  <div className="mt-1 text-xs text-slate-500">Pending or Under Review</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase">Competencies</span>
                    <BookOpen size={18} className="text-indigo-600" />
                  </div>
                  <div className="mt-2 text-3xl font-bold text-[#0f294a]">{competencies.length}</div>
                  <div className="mt-1 text-xs text-slate-500">{subjects.length} active subjects (G7–G12)</div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-[#0f294a] mb-4">Questions by Subject</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#1e3a8a" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-[#0f294a] mb-4">Item Status Breakdown</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={3}>
                          {statusData.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-[#0f294a] mb-4">Participating School Contributions</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={schoolContribData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="school" width={190} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="items" fill="#0d9488" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ===================== SHARED ITEM BANK ===================== */}
          {activeTab === 'itembank' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f294a]">Centralized Shared Item Bank</h2>
                  <p className="text-sm text-slate-500">
                    All participating schools share this validated bank. Every item retains its author, school, and revision history.
                  </p>
                </div>
                <button
                  onClick={openAddQuestion}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium shadow-sm"
                >
                  <Plus size={16} /> Add Question
                </button>
              </div>

              {/* Filter Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by ID, stem, author, or school..."
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <select value={filterGrade} onChange={(e) => setFilterGrade(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">All Grades (7–12)</option>
                    {GRADE_LEVELS.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                  <select value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">All Subjects</option>
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select value={filterTerm} onChange={(e) => setFilterTerm(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">All Terms</option>
                    {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  <select value={filterCompetency} onChange={(e) => setFilterCompetency(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white col-span-2">
                    <option value="ALL">All Competencies</option>
                    {GRADE_LEVELS.map((g) =>
                      TERMS.map((t) => {
                        const group = competencies.filter((c) => c.gradeLevel === g && c.term === t);
                        if (group.length === 0) return null;
                        return (
                          <optgroup key={`${g}-${t}`} label={`Grade ${g} — ${t}`}>
                            {group.map((c) => (
                              <option key={c.id} value={c.id}>{c.description.slice(0, 55)}…</option>
                            ))}
                          </optgroup>
                        );
                      })
                    )}
                  </select>
                  <select value={filterTaxonomy} onChange={(e) => setFilterTaxonomy(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">All Taxonomies</option>
                    <option value="Blooms">Bloom&apos;s</option>
                    <option value="SOLO">SOLO</option>
                  </select>
                  <select value={filterCogLevel} onChange={(e) => setFilterCogLevel(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">Cognitive Level</option>
                    {[...BLOOMS_LEVELS, ...SOLO_LEVELS].map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">Question Type</option>
                    {QUESTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
                    <option value="ALL">All Statuses</option>
                    {QUESTION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-3">
                {filteredQuestions.map((q) => (
                  <div key={q.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-[260px]">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-xs font-mono font-bold text-[#0f294a] bg-slate-100 px-2 py-0.5 rounded">{q.id}</span>
                          {statusBadge(q.status)}
                          <span className="text-xs text-slate-500">Grade {q.gradeLevel} • {getSubjectName(q.subjectId)} • {q.term}</span>
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{q.type}</span>
                          <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{q.taxonomy}: {q.cognitiveLevel}</span>
                          <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded">{q.difficulty}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-800 whitespace-pre-wrap">{q.stem}</p>

                        {q.imageDataUrl && (
                          <img
                            src={q.imageDataUrl}
                            alt="Question illustration"
                            style={{ maxWidth: 240, maxHeight: 170, width: 'auto', height: 'auto', objectFit: 'contain' }}
                            className="mt-2 rounded border border-slate-200"
                          />
                        )}

                        {q.tableData && (
                          <div className="mt-2 overflow-x-auto">
                            <table className="text-xs border border-slate-300 border-collapse">
                              <thead>
                                <tr className="bg-slate-100">
                                  {q.tableData.headers.map((h, i) => (
                                    <th key={i} className="border border-slate-300 px-2 py-1 text-left">{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {q.tableData.rows.map((r, ri) => (
                                  <tr key={ri}>
                                    {r.map((c, ci) => (
                                      <td key={ci} className="border border-slate-300 px-2 py-1">{c}</td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {q.choices && q.choices.length > 0 && (
                          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-600">
                            {q.choices.map((c, ci) => {
                              const letter = ['A', 'B', 'C', 'D'][ci];
                              return (
                                <div key={ci} className={q.answerKey === letter ? 'font-bold text-teal-700' : ''}>
                                  {letter}. {c} {q.answerKey === letter ? '✓' : ''}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-2.5 text-[11px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                          <span>By: <b>{q.authorName}</b> ({q.schoolName})</span>
                          <span>Submitted: {q.dateSubmitted}</span>
                          {q.reviewerName && <span>Reviewed by: <b>{q.reviewerName}</b></span>}
                        </div>

                        {q.reviewComment && (
                          <div className="mt-2 text-xs bg-orange-50 border border-orange-200 text-orange-800 px-3 py-1.5 rounded-lg">
                            <b>Reviewer Note:</b> {q.reviewComment}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {(canVerify || q.authorId === currentUser.id) ? (
                          <button
                            onClick={() => openEditQuestion(q)}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                            title="Edit / Revise"
                          >
                            <Edit3 size={15} />
                          </button>
                        ) : (
                          <span
                            className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-500"
                            title="Only the author or a reviewer can edit this item in the Shared Item Bank. You can still edit an exam-only copy in the Exam Generator."
                          >
                            View only
                          </span>
                        )}
                        {canVerify && canVerifyQuestion(q) && (
                          <button
                            onClick={() => {
                              setVerifyTarget(q);
                              setVerifyAction('Approved');
                              setVerifyComment('');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium"
                          >
                            Verify
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {filteredQuestions.length === 0 && (
                  <div className="bg-white p-10 rounded-xl border border-dashed border-slate-300 text-center text-slate-500 text-sm">
                    No questions match your filters. Try adjusting the search or adding a new question.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== VERIFICATION QUEUE ===================== */}
          {activeTab === 'verification' && canVerify && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Verification &amp; Quality Assurance Queue</h2>
                <p className="text-sm text-slate-500">
                  {activeRole === 'Master Teacher' && currentUser?.subjectIds && currentUser.subjectIds.length > 0
                    ? `Showing questions for your assigned subject area(s): ${currentUser.subjectIds.map((id) => getSubjectName(id)).join(', ')}.`
                    : 'Review submitted items across all participating schools. Comments are required when returning or rejecting.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                {QUESTION_STATUSES.map((st) => {
                  const count = questions.filter((q) => q.status === st && canVerifyQuestion(q)).length;
                  return (
                    <button
                      key={st}
                      onClick={() => setVerifyTab(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                        verifyTab === st
                          ? 'bg-[#0f294a] text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${verifyTab === st ? 'bg-blue-800 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {questions
                  .filter((q) => q.status === verifyTab && canVerifyQuestion(q))
                  .map((q) => (
                    <div key={q.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono font-bold text-[#0f294a]">{q.id}</span>
                          {statusBadge(q.status)}
                          <span className="text-xs text-slate-500">Grade {q.gradeLevel} • {getSubjectName(q.subjectId)} • {q.term}</span>
                        </div>
                        <p className="text-sm text-slate-800 font-medium">{q.stem}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Answer: <b className="text-teal-700">{q.answerKey}</b> • Author: {q.authorName} ({q.schoolName})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setVerifyTarget(q);
                            setVerifyAction('Approved');
                            setVerifyComment('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium"
                        >
                          Review / Action
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ===================== TOS GENERATOR ===================== */}
          {activeTab === 'tos' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f294a]">Interactive Table of Specifications (TOS)</h2>
                  <p className="text-sm text-slate-500">
                    Largest-remainder rounding from teaching days, taxonomy switching, and Bookman Old Style export.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={computeTOS}
                    className="px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium"
                  >
                    Calculate TOS
                  </button>
                  <button
                    onClick={saveTOSToHistory}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium"
                  >
                    Save TOS
                  </button>
                  <button
                    onClick={exportTOSWord}
                    className="px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium inline-flex items-center gap-1.5"
                  >
                    <Download size={15} /> Export .doc
                  </button>
                  <button
                    onClick={generateExamFromTOS}
                    className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-[#0f294a] text-sm font-bold inline-flex items-center gap-1.5"
                  >
                    Generate Exam from TOS <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-slate-600">TOS Title</label>
                    <input value={tosTitle} onChange={(e) => setTosTitle(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Taxonomy</label>
                    <select
                      value={tosTaxonomy}
                      onChange={(e) => handleTaxonomySwitch(e.target.value as TaxonomyType)}
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Blooms">Revised Bloom&apos;s Taxonomy (6 columns)</option>
                      <option value="SOLO">SOLO Taxonomy (4 columns)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Grade Level</label>
                    <select value={tosGrade} onChange={(e) => setTosGrade(Number(e.target.value) as GradeLevel)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {GRADE_LEVELS.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Subject</label>
                    <select value={tosSubject} onChange={(e) => setTosSubject(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Term</label>
                    <select value={tosTerm} onChange={(e) => setTosTerm(e.target.value as Term)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                {/* Total Items & Cognitive Level Percentages */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 items-end pt-2 border-t border-slate-100">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Total Test Items</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={tosTotalItems}
                      onChange={(e) => setTosTotalItems(Math.max(1, Number(e.target.value)))}
                      className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  {getLevelsForTaxonomy(tosTaxonomy).map((lvl) => (
                    <div key={lvl}>
                      <label className="text-[11px] font-semibold text-slate-600 block truncate">
                        {tosTaxonomy === 'SOLO' ? lvl : (BLOOMS_SHORT_LABELS[lvl] || lvl)} (%)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={tosLevelPercents[lvl] ?? 0}
                        onChange={(e) =>
                          setTosLevelPercents((prev) => ({ ...prev, [lvl]: Number(e.target.value) }))
                        }
                        className="mt-1 w-full px-2.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  ))}
                  <div className={`text-xs font-bold px-3 py-2 rounded-lg text-center ${tosPercentSum === 100 ? 'bg-teal-50 text-teal-700 border border-teal-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                    Total: {tosPercentSum}%
                  </div>
                </div>

                {/* Competencies Taught Checklist */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Competencies Taught ({selectedCompIds.length}/{tosAvailableComps.length} selected)
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCompIds(tosAvailableComps.map((c) => c.id))}
                        className="text-xs text-[#1e3a8a] hover:underline font-medium"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedCompIds([])}
                        className="text-xs text-slate-500 hover:underline font-medium"
                      >
                        Deselect All
                      </button>
                    </div>
                  </div>
                  {tosAvailableComps.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {tosAvailableComps.map((c) => {
                        const checked = selectedCompIds.includes(c.id);
                        const daysValue = tosDaysByCompId[c.id] ?? c.teachingDays;
                        return (
                          <div
                            key={c.id}
                            className={`flex items-start justify-between gap-3 p-2.5 rounded-lg border text-xs ${
                              checked ? 'bg-blue-50/50 border-blue-200' : 'bg-white border-slate-200'
                            }`}
                          >
                            <label className="flex items-start gap-2 cursor-pointer flex-1">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedCompIds((prev) =>
                                    prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                                  )
                                }
                                className="mt-0.5"
                              />
                              <span className="font-medium text-slate-800">{c.description}</span>
                            </label>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                type="number"
                                min={0}
                                max={60}
                                value={daysValue}
                                disabled={!checked}
                                onChange={(e) =>
                                  setTosDaysByCompId((prev) => ({
                                    ...prev,
                                    [c.id]: Math.max(0, Number(e.target.value)),
                                  }))
                                }
                                className="w-14 px-2 py-1 text-xs border border-slate-300 rounded bg-white text-center disabled:bg-slate-100 disabled:text-slate-400"
                              />
                              <span className="text-[11px] text-slate-500">days</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
                      No competencies found for Grade {tosGrade}, {getSubjectName(tosSubject)}, {tosTerm}. Add them in Curriculum Management.
                    </div>
                  )}
                </div>
              </div>

              {/* TOS Preview Table */}
              {tosRows.length > 0 && (() => {
                const levels = getLevelsForTaxonomy(tosTaxonomy);
                let itemCursor = 1;
                return (
                  <div
                    className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-x-auto"
                    style={{ fontFamily: "'Bookman Old Style', Georgia, serif" }}
                  >
                    <div className="text-center mb-4">
                      <p className="text-xs">Republic of the Philippines • Department of Education</p>
                      <h3 className="text-base font-bold text-[#0f294a]">{currentSchool.name}</h3>
                      <p className="text-xs text-slate-600">{tosTitle} — Grade {tosGrade} {getSubjectName(tosSubject)} ({tosTerm})</p>
                    </div>
                    <table className="w-full text-xs border-collapse border border-slate-400">
                      <thead>
                        <tr className="bg-slate-100">
                          <th rowSpan={2} className="border border-slate-400 p-2 text-center">WEEK NO.</th>
                          <th rowSpan={2} className="border border-slate-400 p-2 text-left">LEARNING COMPETENCY</th>
                          <th rowSpan={2} className="border border-slate-400 p-2 text-center">NO. OF TEACHING HOURS</th>
                          <th rowSpan={2} className="border border-slate-400 p-2 text-center">NO. OF ITEMS</th>
                          <th colSpan={levels.length} className="border border-slate-400 p-2 text-center">ITEM PLACEMENT</th>
                        </tr>
                        <tr className="bg-slate-50">
                          {levels.map((lvl) => (
                            <th key={lvl} className="border border-slate-400 p-2 text-center">
                              {tosTaxonomy === 'SOLO' ? lvl : (BLOOMS_SHORT_LABELS[lvl] || lvl)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tosRows.map((r) => {
                          const rowSum = levels.reduce((a, l) => a + (r.levelCounts[l] || 0), 0);
                          return (
                            <tr key={r.competencyId}>
                              <td className="border border-slate-400 p-2 text-center">{r.weekNo || '—'}</td>
                              <td className="border border-slate-400 p-2">{r.description}</td>
                              <td className="border border-slate-400 p-2 text-center">{r.teachingDays}</td>
                              <td className="border border-slate-400 p-2 text-center font-bold">{rowSum}</td>
                              {levels.map((l) => {
                                const cnt = r.levelCounts[l] || 0;
                                if (cnt <= 0) {
                                  return <td key={l} className="border border-slate-400 p-2 text-center text-slate-400">—</td>;
                                }
                                const start = itemCursor;
                                const end = itemCursor + cnt - 1;
                                itemCursor += cnt;
                                const label = start === end ? `${start}` : `${start}–${end}`;
                                return (
                                  <td key={l} className="border border-slate-400 p-2 text-center">
                                    <div className="font-bold">{cnt}</div>
                                    <div className="text-[10px] text-slate-500">({label})</div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ===================== ASSESSMENT & EXAMINATION GENERATOR ===================== */}
          {activeTab === 'assessment' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0f294a]">Assessment &amp; Examination Generator</h2>
                  <p className="text-sm text-slate-500">
                    Generate multi-version exams (A, B, C) from approved items, edit exam-only copies, and export to Word (.doc).
                  </p>
                </div>
                <button
                  onClick={generateAssessment}
                  className="px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium inline-flex items-center gap-2 shadow-sm"
                >
                  <Sparkles size={16} /> Generate Exam
                </button>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-slate-600">Exam Title</label>
                    <input value={examTitle} onChange={(e) => setExamTitle(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Grade Level</label>
                    <select value={examGrade} onChange={(e) => setExamGrade(Number(e.target.value) as GradeLevel)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {GRADE_LEVELS.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Subject</label>
                    <select value={examSubject} onChange={(e) => setExamSubject(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Term</label>
                    <select value={examTerm} onChange={(e) => setExamTerm(e.target.value as Term)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Number of Items</label>
                    <input type="number" min={1} max={100} value={examItemCount} onChange={(e) => setExamItemCount(Math.max(1, Number(e.target.value)))} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Versions (A, B, C)</label>
                    <select value={examVersionsCount} onChange={(e) => setExamVersionsCount(Number(e.target.value) as 1 | 2 | 3)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      <option value={1}>1 Version (A)</option>
                      <option value={2}>2 Versions (A, B)</option>
                      <option value={3}>3 Versions (A, B, C)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600">Global Question Type Mode</label>
                    <select value={globalTypeMode} onChange={(e) => setGlobalTypeMode(e.target.value as any)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                      <option value="ORIGINAL">Keep Original Bank Types</option>
                      <option value="Multiple Choice">All Multiple Choice</option>
                      <option value="Identification">All Identification</option>
                      <option value="True or False">All True or False</option>
                      <option value="Problem-Solving / Computation">All Problem-Solving</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-slate-600">General Instructions</label>
                    <input value={examInstructions} onChange={(e) => setExamInstructions(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                  </div>
                </div>
              </div>

              {currentAssessment && (
                <div className="space-y-4">
                  {/* Action Bar */}
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {currentAssessment.versions.map((v, idx) => (
                        <button
                          key={v.label}
                          onClick={() => setPreviewVersionIdx(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                            previewVersionIdx === idx ? 'bg-[#0f294a] text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          Version {v.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-slate-500">Range Convert:</span>
                      <input type="number" min={1} value={rangeStart} onChange={(e) => setRangeStart(Number(e.target.value))} className="w-12 px-1.5 py-1 border rounded" />
                      <span>to</span>
                      <input type="number" min={1} value={rangeEnd} onChange={(e) => setRangeEnd(Number(e.target.value))} className="w-12 px-1.5 py-1 border rounded" />
                      <select value={rangeType} onChange={(e) => setRangeType(e.target.value as QuestionType)} className="px-2 py-1 border rounded bg-white">
                        {QUESTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <button onClick={applyRangeConversion} className="px-2.5 py-1 rounded bg-indigo-600 text-white font-medium">Apply</button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setPreviewModalOpen(true)}
                        className="px-3 py-1.5 rounded-lg bg-[#0f294a] text-white text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Eye size={14} /> Print View Preview
                      </button>
                      <button onClick={() => exportExamWord('student')} className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-medium">
                        .doc Student
                      </button>
                      <button onClick={() => exportExamWord('answerkey')} className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#0f294a] text-xs font-bold">
                        .doc Key
                      </button>
                      <button onClick={() => exportExamWord('teacher')} className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium">
                        .doc Teacher
                      </button>
                    </div>
                  </div>

                  {/* Generated Items List */}
                  <div className="space-y-3">
                    {currentAssessment.versions[previewVersionIdx]?.items.map((it) => {
                      const isEditing = editingExamItemNum === it.number;
                      const allLevels = Array.from(new Set([...BLOOMS_LEVELS, ...SOLO_LEVELS]));
                      return (
                        <div key={it.number} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
                          <div className="flex flex-wrap justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-[#0f294a] text-white text-xs font-bold flex items-center justify-center">
                                {it.number}
                              </span>
                              <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{it.type}</span>
                              <span className="text-xs font-semibold bg-teal-50 text-teal-700 px-2 py-0.5 rounded">{it.cognitiveLevel}</span>
                              <span className="text-xs text-slate-400">Source: {it.sourceQuestionId}</span>
                              <span className="text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded">
                                Exam-only copy
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <select
                                title="Question Type"
                                value={it.type}
                                onChange={(e) => updateExamItemField(it.number, { type: e.target.value as QuestionType })}
                                className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                              >
                                {QUESTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                              </select>
                              <select
                                title="Cognitive Level"
                                value={it.cognitiveLevel}
                                onChange={(e) => updateExamItemField(it.number, { cognitiveLevel: e.target.value })}
                                className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                              >
                                {allLevels.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                              </select>
                              <button
                                type="button"
                                onClick={() => setEditingExamItemNum(isEditing ? null : it.number)}
                                className={`px-2.5 py-1 rounded border text-xs font-medium inline-flex items-center gap-1 ${
                                  isEditing
                                    ? 'bg-slate-800 text-white border-slate-800'
                                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                                }`}
                              >
                                <Edit3 size={12} /> {isEditing ? 'Done' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePerItemAIRewrite(it.number, it.type, it.cognitiveLevel)}
                                disabled={rewritingItemNum === it.number}
                                className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium inline-flex items-center gap-1 disabled:opacity-60"
                              >
                                <Sparkles size={12} /> {rewritingItemNum === it.number ? 'Rewriting...' : 'AI Rewrite'}
                              </button>
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                              <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded">
                                Changes made here only apply to this generated exam (Version {currentAssessment.versions[previewVersionIdx]?.label}) and will <b>not</b> affect the original question ({it.sourceQuestionId}) in the Shared Item Bank.
                              </div>
                              <div>
                                <label className="text-[11px] font-semibold text-slate-600">Question Stem</label>
                                <textarea
                                  rows={2}
                                  value={it.stem}
                                  onChange={(e) => updateExamItemField(it.number, { stem: e.target.value })}
                                  className="mt-1 w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded bg-white"
                                />
                              </div>
                              {it.type === 'Multiple Choice' && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {['A', 'B', 'C', 'D'].map((letter, ci) => (
                                    <div key={letter} className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold w-4">{letter}.</span>
                                      <input
                                        value={it.choices?.[ci] || ''}
                                        onChange={(e) => {
                                          const next = [...(it.choices || ['', '', '', ''])];
                                          next[ci] = e.target.value;
                                          updateExamItemField(it.number, { choices: next });
                                        }}
                                        className="flex-1 px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                  <label className="text-[11px] font-semibold text-slate-600">Answer Key</label>
                                  <input
                                    value={it.answerKey}
                                    onChange={(e) => updateExamItemField(it.number, { answerKey: e.target.value })}
                                    className="mt-1 w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="text-[11px] font-semibold text-slate-600">Explanation</label>
                                  <input
                                    value={it.explanation}
                                    onChange={(e) => updateExamItemField(it.number, { explanation: e.target.value })}
                                    className="mt-1 w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="text-sm text-slate-800">{it.stem}</p>
                              {it.imageDataUrl && (
                                <img
                                  src={it.imageDataUrl}
                                  alt="Illustration"
                                  style={{ maxWidth: 240, maxHeight: 170, width: 'auto', height: 'auto', objectFit: 'contain' }}
                                  className="rounded border border-slate-200"
                                />
                              )}
                              {it.tableData && (
                                <div className="overflow-x-auto">
                                  <table className="text-xs border-collapse border border-slate-300">
                                    <thead>
                                      <tr className="bg-slate-100">
                                        {it.tableData.headers.map((h, hi) => (
                                          <th key={hi} className="border border-slate-300 px-2 py-1 text-left">{h}</th>
                                        ))}
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {it.tableData.rows.map((r, ri) => (
                                        <tr key={ri}>
                                          {r.map((c, ci) => (
                                            <td key={ci} className="border border-slate-300 px-2 py-1">{c}</td>
                                          ))}
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                              {it.type === 'Multiple Choice' && it.choices && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-700 pl-2">
                                  {it.choices.map((c, ci) => (
                                    <div key={ci} className={it.answerKey === ['A', 'B', 'C', 'D'][ci] ? 'font-bold text-teal-700' : ''}>
                                      {['A', 'B', 'C', 'D'][ci]}. {c}
                                    </div>
                                  ))}
                                </div>
                              )}
                              <div className="text-xs text-slate-500">
                                Answer: <b className="text-teal-700">{it.answerKey}</b>
                                {it.explanation && <> — {it.explanation}</>}
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== CURRICULUM MANAGEMENT ===================== */}
          {activeTab === 'curriculum' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Curriculum &amp; Competencies Management</h2>
                <p className="text-sm text-slate-500">
                  Manage subjects and learning competencies for Grades 7–12 across Term 1–3.
                </p>
              </div>

              {/* Manage Subjects */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#0f294a]">Subjects</h3>
                {activeRole !== 'Teacher' && (
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={newSubjectName}
                      onChange={(e) => setNewSubjectName(e.target.value)}
                      placeholder="New subject name..."
                      className="flex-1 min-w-[200px] px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubject}
                      className="px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium inline-flex items-center gap-1.5"
                    >
                      <Plus size={15} /> Add Subject
                    </button>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {subjects.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700"
                    >
                      {s.name}
                      {activeRole === 'Admin' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSubject(s.id)}
                          className="text-slate-400 hover:text-rose-600"
                          title={`Remove ${s.name}`}
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bulk Learning Competency Entry (Hidden from Teachers) */}
              {activeRole !== 'Teacher' && (
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#0f294a]">Bulk Learning Competency Entry</h3>
                <p className="text-xs text-slate-500">
                  Paste multiple competencies below (one per line). Internal IDs are auto-generated automatically—no competency code required.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select value={bulkGrade} onChange={(e) => setBulkGrade(Number(e.target.value) as GradeLevel)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    {GRADE_LEVELS.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                  <select value={bulkSubject} onChange={(e) => setBulkSubject(e.target.value)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  <select value={bulkTerm} onChange={(e) => setBulkTerm(e.target.value as Term)} className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={bulkDays}
                    onChange={(e) => setBulkDays(Math.max(1, Number(e.target.value)))}
                    placeholder="Default Teaching Days"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <textarea
                  rows={4}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder="Paste one learning competency per line..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button onClick={handleBulkAddCompetencies} className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium">
                  Add Competencies in Bulk
                </button>
              </div>
              )}

              {/* Competency Filter Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Filter size={14} /> Browse Competencies:
                </div>
                <select
                  value={compFilterSubject}
                  onChange={(e) => setCompFilterSubject(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="ALL">All Subjects</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <select
                  value={compFilterTerm}
                  onChange={(e) => setCompFilterTerm(e.target.value)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="ALL">All Terms</option>
                  {TERMS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              {/* Competencies Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="p-3">ID</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Subject</th>
                      <th className="p-3">Term</th>
                      <th className="p-3">Competency Description</th>
                      <th className="p-3 text-center">Days</th>
                      {activeRole === 'Admin' && <th className="p-3 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {competencies
                      .filter((c) => {
                        if (compFilterSubject !== 'ALL' && c.subjectId !== compFilterSubject) return false;
                        if (compFilterTerm !== 'ALL' && c.term !== compFilterTerm) return false;
                        return true;
                      })
                      .map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="p-3 font-mono text-slate-500">{c.id}</td>
                        <td className="p-3">Grade {c.gradeLevel}</td>
                        <td className="p-3">{getSubjectName(c.subjectId)}</td>
                        <td className="p-3">{c.term}</td>
                        <td className="p-3">{c.description}</td>
                        <td className="p-3 text-center font-semibold">{c.teachingDays}</td>
                        {activeRole === 'Admin' && (
                          <td className="p-3 text-right whitespace-nowrap">
                            {confirmDeleteCompId === c.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleDeleteCompetency(c);
                                    setConfirmDeleteCompId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteCompId(null)}
                                  className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCompId(c.id)}
                                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                                title="Delete Competency (Admin only)"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                    {competencies.filter((c) => {
                      if (compFilterSubject !== 'ALL' && c.subjectId !== compFilterSubject) return false;
                      if (compFilterTerm !== 'ALL' && c.term !== compFilterTerm) return false;
                      return true;
                    }).length === 0 && (
                      <tr>
                        <td colSpan={activeRole === 'Admin' ? 7 : 6} className="p-6 text-center text-slate-400">
                          No competencies match the selected subject and term filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===================== SCHOOLS & USERS ===================== */}
          {activeTab === 'schools' && (activeRole === 'Admin' || activeRole === 'School Head') && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Schools &amp; User Accounts</h2>
                <p className="text-sm text-slate-500">
                  {activeRole === 'Admin'
                    ? 'Full control over participating schools and user accounts across the division.'
                    : `Manage Master Teacher and Teacher accounts belonging to ${currentSchool.name}.`}
                </p>
              </div>

              {activeRole === 'Admin' && (
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#0f294a]">Participating Schools</h3>
                    <button
                      onClick={() => {
                        setEditingSchoolId(null);
                        setSForm({ name: '', schoolId: '', address: '', division: 'Dapitan City', headName: '', contact: '' });
                        setSchoolFormOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#1e3a8a] text-white text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Plus size={14} /> Register School
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {schools.map((s) => (
                      <div key={s.id} className="p-4 rounded-xl border border-slate-200 flex justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-[#0f294a]">{s.name}</div>
                          <div className="text-xs text-slate-500">School ID: {s.schoolId} • Division: {s.division}</div>
                          <div className="text-xs text-slate-600 mt-1">{s.address}</div>
                          <div className="text-xs text-slate-500 mt-0.5">Head: {s.headName} • {s.contact}</div>
                        </div>
                        <div className="flex items-start gap-1.5 shrink-0">
                          {confirmDeleteSchoolId === s.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteSchool(s);
                                  setConfirmDeleteSchoolId(null);
                                }}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSchoolId(null)}
                                className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSchoolId(s.id);
                                  setSForm({
                                    name: s.name,
                                    schoolId: s.schoolId,
                                    address: s.address,
                                    division: s.division,
                                    headName: s.headName,
                                    contact: s.contact,
                                  });
                                  setSchoolFormOpen(true);
                                }}
                                className="p-2 h-fit rounded-lg border border-slate-200 hover:bg-slate-100"
                                title="Edit School"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteSchoolId(s.id)}
                                className="p-2 h-fit rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                                title="Delete School"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Users Management */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0f294a]">User Accounts</h3>
                  <button
                    onClick={() => {
                      setEditingUserId(null);
                      setUForm({
                        name: '',
                        email: '',
                        role: 'Teacher',
                        schoolId: currentSchool.id,
                        subjectIds: [],
                        active: true,
                      });
                      setUserFormOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Plus size={14} /> Add User
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">School</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users
                        .filter((u) => activeRole === 'Admin' || (u.schoolId === currentSchool.id && (u.role === 'Master Teacher' || u.role === 'Teacher')))
                        .map((u) => (
                          <tr key={u.id}>
                            <td className="p-3 font-semibold text-slate-800">{u.name}</td>
                            <td className="p-3 text-slate-600">{u.email}</td>
                            <td className="p-3">{u.role}</td>
                            <td className="p-3">{getSchoolName(u.schoolId)}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${u.active ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-500'}`}>
                                {u.active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5 justify-end">
                                {confirmDeleteUserId === u.id ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteUser(u);
                                        setConfirmDeleteUserId(null);
                                      }}
                                      className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold"
                                    >
                                      Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(null)}
                                      className="px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-medium"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingUserId(u.id);
                                        setUForm({
                                          name: u.name,
                                          email: u.email,
                                          role: u.role,
                                          schoolId: u.schoolId,
                                          subjectIds: u.subjectIds ? [...u.subjectIds] : [],
                                          active: u.active,
                                        });
                                        setUserFormOpen(true);
                                      }}
                                      className="p-1.5 rounded border border-slate-200 hover:bg-slate-100"
                                      title="Edit User"
                                    >
                                      <Edit3 size={13} />
                                    </button>
                                    {activeRole === 'Admin' && u.id !== currentUser?.id && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUserId(u.id)}
                                        className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                                        title="Delete User"
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===================== SUGGESTIONS ===================== */}
          {activeTab === 'suggestions' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Suggestions &amp; Feedback</h2>
                <p className="text-sm text-slate-500">
                  {activeRole === 'Admin'
                    ? 'Review suggestions submitted by teachers, master teachers, and school heads.'
                    : 'Send a suggestion, competency request, or feedback directly to the Admin.'}
                </p>
              </div>

              {/* Suggestion Submission Form (available to non-Admin or anyone) */}
              <form onSubmit={handleSubmitSuggestion} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-[#0f294a]">Send a Suggestion to Admin</h3>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Category</label>
                  <select
                    value={sugCategory}
                    onChange={(e) => setSugCategory(e.target.value)}
                    className="mt-1 w-full sm:w-64 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Feature Request">Feature Request</option>
                    <option value="Competency / Curriculum Request">Competency / Curriculum Request</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="General Feedback">General Feedback</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Your Suggestion</label>
                  <textarea
                    rows={4}
                    value={sugMessage}
                    onChange={(e) => setSugMessage(e.target.value)}
                    placeholder="Write your suggestion or request here..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium shadow-sm"
                >
                  <Send size={15} /> Send to Admin
                </button>
              </form>

              {/* Suggestions List (Admin sees all; others see their own) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-[#0f294a]">
                  {activeRole === 'Admin' ? 'Submitted Suggestions Inbox' : 'Your Sent Suggestions'}
                </h3>
                {suggestions.filter((s) => activeRole === 'Admin' || s.senderId === currentUser.id).length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-lg">
                    No suggestions yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {suggestions
                      .filter((s) => activeRole === 'Admin' || s.senderId === currentUser.id)
                      .map((s) => (
                        <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-wrap justify-between gap-3">
                          <div className="space-y-1 flex-1 min-w-[220px]">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${s.status === 'New' ? 'bg-amber-100 text-amber-800' : 'bg-teal-50 text-teal-700'}`}>
                                {s.status}
                              </span>
                              <span className="text-xs font-semibold text-[#0f294a]">{s.category}</span>
                              <span className="text-[11px] text-slate-400">{s.date}</span>
                            </div>
                            <p className="text-sm text-slate-800 whitespace-pre-wrap">{s.message}</p>
                            <div className="text-[11px] text-slate-500">
                              From: <b>{s.senderName}</b> ({s.senderRole}) • {s.schoolName}
                            </div>
                          </div>
                          {activeRole === 'Admin' && (
                            <div className="flex items-start gap-1.5 shrink-0">
                              {s.status === 'New' && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkSuggestionReviewed(s.id)}
                                  className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium"
                                >
                                  Mark Reviewed
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteSuggestion(s.id)}
                                className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                                title="Delete Suggestion"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== ARCHITECTURE / SETUP ===================== */}
          {activeTab === 'architecture' && (
            <div className="space-y-5 max-w-4xl mx-auto">
              <div>
                <h2 className="text-2xl font-bold text-[#0f294a]">Free-Tier Deployment Architecture</h2>
                <p className="text-sm text-slate-500">
                  Recommended production stack for DepEd school divisions using Supabase and Cloudflare Pages at $0/month.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                  <h3 className="font-bold text-[#0f294a] flex items-center gap-2">
                    <Database size={18} className="text-teal-600" /> Supabase (Backend)
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li><b>PostgreSQL:</b> Tables for <code>schools</code>, <code>users</code>, <code>subjects</code>, <code>competencies</code>, <code>questions</code>, <code>tos_records</code>, <code>assessments</code>, and <code>audit_logs</code>.</li>
                    <li><b>Auth:</b> Email/password login with custom JWT role claims (Admin, School Head, Master Teacher, Teacher).</li>
                    <li><b>Storage:</b> Public/signed bucket for question illustrations instead of base64 data URLs.</li>
                    <li><b>Row Level Security (RLS):</b> Enforce that Teachers can only edit their own Pending/Returned items while Master Teachers/School Heads/Admins can approve.</li>
                  </ul>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2">
                  <h3 className="font-bold text-[#0f294a] flex items-center gap-2">
                    <Server size={18} className="text-[#1e3a8a]" /> Cloudflare Pages (Frontend)
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li>Connect GitHub repository containing the Vite + React + TypeScript build.</li>
                    <li>Build command: <code>npm run build</code> • Output directory: <code>dist</code>.</li>
                    <li>Configure environment variables: <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>.</li>
                    <li>Global CDN with unlimited bandwidth on the free tier.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================== ADD / EDIT QUESTION MODAL ===================== */}
      {questionModalOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={saveQuestion} className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <h3 className="font-bold text-lg text-[#0f294a]">
                {editingQuestionId ? `Edit Question ${editingQuestionId}` : 'Contribute New Question'}
              </h3>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setQuestionPreviewMode(false)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1 ${
                      !questionPreviewMode
                        ? 'bg-white text-[#0f294a] shadow-sm'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestionPreviewMode(true)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-1 ${
                      questionPreviewMode
                        ? 'bg-[#0f294a] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <Eye size={13} /> Preview
                  </button>
                </div>
                <button type="button" onClick={() => setQuestionModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>
            </div>

            {questionPreviewMode ? (
              <div className="p-5 overflow-y-auto space-y-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold bg-[#0f294a] text-white px-2.5 py-0.5 rounded-full">
                      Grade {qForm.gradeLevel}
                    </span>
                    <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                      {getSubjectName(qForm.subjectId)}
                    </span>
                    <span className="text-xs font-semibold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">
                      {qForm.term}
                    </span>
                    <span className="text-xs bg-teal-50 text-teal-700 border border-teal-200 px-2 py-0.5 rounded">
                      {qForm.type}
                    </span>
                    <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded">
                      {qForm.taxonomy}: {qForm.cognitiveLevel} • {qForm.difficulty}
                    </span>
                  </div>

                  {qForm.competencyId && (
                    <div className="text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
                      <span className="font-semibold text-[#0f294a]">Learning Competency:</span>{' '}
                      {getCompetency(qForm.competencyId)?.description || '—'}
                    </div>
                  )}

                  <div
                    className="bg-white border border-slate-300 rounded-xl p-5 shadow-sm space-y-3"
                    style={{ fontFamily: "'Bookman Old Style', Georgia, serif" }}
                  >
                    <p className="text-sm text-slate-900 whitespace-pre-wrap leading-relaxed">
                      <span className="font-bold mr-1.5">1.</span>
                      {qForm.stem.trim() || <span className="italic text-slate-400">No question stem entered yet.</span>}
                    </p>

                    {qForm.imageDataUrl && (
                      <div>
                        <img
                          src={qForm.imageDataUrl}
                          alt="Question illustration preview"
                          style={{ maxWidth: 240, maxHeight: 170, width: 'auto', height: 'auto', objectFit: 'contain' }}
                          className="rounded border border-slate-200"
                        />
                      </div>
                    )}

                    {qForm.tableData && (
                      <div className="overflow-x-auto">
                        <table className="text-xs border-collapse border border-slate-400">
                          <thead>
                            <tr className="bg-slate-100">
                              {qForm.tableData.headers.map((h, hi) => (
                                <th key={hi} className="border border-slate-400 px-3 py-1.5 text-left font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {qForm.tableData.rows.map((r, ri) => (
                              <tr key={ri}>
                                {r.map((c, ci) => (
                                  <td key={ci} className="border border-slate-400 px-3 py-1.5">
                                    {c}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {qForm.type === 'Multiple Choice' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4 text-sm">
                        {['A', 'B', 'C', 'D'].map((letter, idx) => {
                          const isCorrect = qForm.answerKey.trim().toUpperCase() === letter;
                          return (
                            <div key={letter} className={isCorrect ? 'font-bold text-teal-700' : 'text-slate-700'}>
                              {letter}. {qForm.choices[idx] || <span className="italic text-slate-400">Empty choice</span>}{' '}
                              {isCorrect && '✓'}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {qForm.type === 'True or False' && (
                      <div className="pl-4 text-xs text-slate-600">_____ True &nbsp;&nbsp;&nbsp;&nbsp; _____ False</div>
                    )}

                    <div className="pt-3 mt-3 border-t border-slate-200 text-xs space-y-1 font-sans">
                      <div className="text-teal-700 font-semibold">
                        Answer Key: {qForm.answerKey || <span className="italic text-slate-400 font-normal">Not set</span>}
                      </div>
                      {qForm.explanation && (
                        <div className="text-slate-600">
                          <span className="font-semibold">Explanation:</span> {qForm.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
            <div className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Grade Level</label>
                  <select
                    value={qForm.gradeLevel}
                    onChange={(e) => setQForm((p) => ({ ...p, gradeLevel: Number(e.target.value) as GradeLevel }))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {GRADE_LEVELS.map((g) => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Subject</label>
                  <select
                    value={qForm.subjectId}
                    onChange={(e) => setQForm((p) => ({ ...p, subjectId: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Term</label>
                  <select
                    value={qForm.term}
                    onChange={(e) => setQForm((p) => ({ ...p, term: e.target.value as Term }))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {TERMS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Learning Competency (Strictly Filtered)</label>
                {matchingCompetencies.length > 0 ? (
                  <select
                    value={qForm.competencyId}
                    onChange={(e) => setQForm((p) => ({ ...p, competencyId: e.target.value }))}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {matchingCompetencies.map((c) => (
                      <option key={c.id} value={c.id}>{c.description}</option>
                    ))}
                  </select>
                ) : (
                  <div className="mt-1 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
                    No competencies exist yet for Grade {qForm.gradeLevel}, {getSubjectName(qForm.subjectId)}, {qForm.term}. Add them in Curriculum Management first.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Question Type</label>
                  <select value={qForm.type} onChange={(e) => setQForm((p) => ({ ...p, type: e.target.value as QuestionType }))} className="mt-1 w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                    {QUESTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Taxonomy</label>
                  <select
                    value={qForm.taxonomy}
                    onChange={(e) => {
                      const tax = e.target.value as TaxonomyType;
                      setQForm((p) => ({ ...p, taxonomy: tax, cognitiveLevel: getLevelsForTaxonomy(tax)[0] }));
                    }}
                    className="mt-1 w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="Blooms">Bloom&apos;s</option>
                    <option value="SOLO">SOLO</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Cognitive Level</label>
                  <select value={qForm.cognitiveLevel} onChange={(e) => setQForm((p) => ({ ...p, cognitiveLevel: e.target.value }))} className="mt-1 w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                    {getLevelsForTaxonomy(qForm.taxonomy).map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Difficulty</label>
                  <select value={qForm.difficulty} onChange={(e) => setQForm((p) => ({ ...p, difficulty: e.target.value as Difficulty }))} className="mt-1 w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white">
                    <option value="Easy">Easy</option>
                    <option value="Average">Average</option>
                    <option value="Difficult">Difficult</option>
                  </select>
                </div>
              </div>

              {/* Numerical & Equation Symbol Toolbar */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <label className="text-xs font-semibold text-slate-600">Question Stem</label>
                  <div className="flex flex-wrap gap-1">
                    {MATH_SYMBOLS.map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => insertIntoStem(sym)}
                        className="px-1.5 py-0.5 text-xs bg-slate-100 hover:bg-blue-100 border border-slate-200 rounded font-mono"
                      >
                        {sym}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFracOpen((v) => !v)}
                      className="px-2 py-0.5 text-xs bg-blue-50 text-blue-800 border border-blue-200 rounded font-semibold inline-flex items-center gap-1"
                    >
                      <Divide size={12} /> Fraction
                    </button>
                  </div>
                </div>

                {fracOpen && (
                  <div className="mb-2 flex items-center gap-2 bg-blue-50 p-2 rounded-lg border border-blue-200 text-xs">
                    <input value={fracNum} onChange={(e) => setFracNum(e.target.value)} placeholder="Numerator" className="w-24 px-2 py-1 border rounded bg-white" />
                    <span>/</span>
                    <input value={fracDen} onChange={(e) => setFracDen(e.target.value)} placeholder="Denominator" className="w-24 px-2 py-1 border rounded bg-white" />
                    <button
                      type="button"
                      onClick={() => {
                        if (fracNum && fracDen) {
                          insertIntoStem(`(${fracNum}/${fracDen})`);
                          setFracNum('');
                          setFracDen('');
                          setFracOpen(false);
                        }
                      }}
                      className="px-2.5 py-1 bg-[#1e3a8a] text-white rounded font-medium"
                    >
                      Insert
                    </button>
                  </div>
                )}

                <textarea
                  ref={stemInputRef}
                  rows={3}
                  value={qForm.stem}
                  onChange={(e) => setQForm((p) => ({ ...p, stem: e.target.value }))}
                  placeholder="Enter the question stem here..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {/* Image & Table Attachment Controls */}
              <div className="flex flex-wrap gap-3 items-center">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium">
                  <ImageIcon size={14} /> Upload Illustration
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setTableBuilderOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium"
                >
                  <TableIcon size={14} /> Attach Data Table
                </button>
              </div>

              {qForm.imageDataUrl && (
                <div className="relative inline-block border rounded-lg p-2 bg-slate-50">
                  <img
                    src={qForm.imageDataUrl}
                    alt="Preview"
                    style={{ maxWidth: 240, maxHeight: 170, width: 'auto', height: 'auto', objectFit: 'contain' }}
                  />
                  <button
                    type="button"
                    onClick={() => setQForm((p) => ({ ...p, imageDataUrl: undefined }))}
                    className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full p-1"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              {tableBuilderOpen && (
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span>Rows:</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={tblRows}
                      onChange={(e) => {
                        const r = Math.max(1, Math.min(6, Number(e.target.value)));
                        setTblRows(r);
                        setTblDraft(
                          Array.from({ length: r + 1 }, (_, ri) =>
                            Array.from({ length: tblCols }, (_, ci) =>
                              tblDraft[ri]?.[ci] ?? (ri === 0 ? `Header ${ci + 1}` : '')
                            )
                          )
                        );
                      }}
                      className="w-14 px-2 py-1 border rounded bg-white"
                    />
                    <span>Cols:</span>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={tblCols}
                      onChange={(e) => {
                        const c = Math.max(1, Math.min(5, Number(e.target.value)));
                        setTblCols(c);
                        setTblDraft(
                          Array.from({ length: tblRows + 1 }, (_, ri) =>
                            Array.from({ length: c }, (_, ci) =>
                              tblDraft[ri]?.[ci] ?? (ri === 0 ? `Header ${ci + 1}` : '')
                            )
                          )
                        );
                      }}
                      className="w-14 px-2 py-1 border rounded bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setQForm((p) => ({
                          ...p,
                          tableData: {
                            headers: tblDraft[0].map((h) => h),
                            rows: tblDraft.slice(1).map((row) => row.map((cell) => cell)),
                          },
                        }));
                        setTableBuilderOpen(false);
                        showToast('Data table attached.');
                      }}
                      className="px-2.5 py-1 bg-teal-600 text-white rounded font-medium"
                    >
                      Attach Table
                    </button>
                  </div>

                  {/* Editable Draft Grid */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse border border-slate-300 bg-white">
                      <thead>
                        <tr className="bg-slate-100">
                          {Array.from({ length: tblCols }).map((_, ci) => (
                            <th key={ci} className="border border-slate-300 p-1">
                              <input
                                type="text"
                                value={tblDraft[0]?.[ci] ?? ''}
                                onChange={(e) => {
                                  const next = tblDraft.map((row) => [...row]);
                                  next[0][ci] = e.target.value;
                                  setTblDraft(next);
                                }}
                                placeholder={`Header ${ci + 1}`}
                                className="w-full px-1.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded"
                              />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: tblRows }).map((_, ri) => (
                          <tr key={ri}>
                            {Array.from({ length: tblCols }).map((_, ci) => (
                              <td key={ci} className="border border-slate-300 p-1">
                                <input
                                  type="text"
                                  value={tblDraft[ri + 1]?.[ci] ?? ''}
                                  onChange={(e) => {
                                    const next = tblDraft.map((row) => [...row]);
                                    next[ri + 1][ci] = e.target.value;
                                    setTblDraft(next);
                                  }}
                                  placeholder={`R${ri + 1}C${ci + 1}`}
                                  className="w-full px-1.5 py-1 text-xs bg-white border border-slate-200 rounded"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Inline Editable Attached Data Table */}
              {qForm.tableData && (
                <div className="p-3 rounded-lg border border-blue-200 bg-blue-50/40 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0f294a]">
                      Attached Data Table (Editable)
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setQForm((p) => {
                            if (!p.tableData) return p;
                            const newRow = p.tableData.headers.map(() => '');
                            return {
                              ...p,
                              tableData: {
                                ...p.tableData,
                                rows: [...p.tableData.rows, newRow],
                              },
                            };
                          });
                        }}
                        className="px-2 py-1 text-[11px] font-medium rounded border border-slate-300 bg-white hover:bg-slate-50"
                      >
                        + Row
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setQForm((p) => {
                            if (!p.tableData) return p;
                            return {
                              ...p,
                              tableData: {
                                headers: [...p.tableData.headers, `Header ${p.tableData.headers.length + 1}`],
                                rows: p.tableData.rows.map((r) => [...r, '']),
                              },
                            };
                          });
                        }}
                        className="px-2 py-1 text-[11px] font-medium rounded border border-slate-300 bg-white hover:bg-slate-50"
                      >
                        + Col
                      </button>
                      <button
                        type="button"
                        onClick={() => setQForm((p) => ({ ...p, tableData: undefined }))}
                        className="px-2 py-1 text-[11px] font-medium rounded border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      >
                        Remove Table
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse border border-slate-300 bg-white">
                      <thead>
                        <tr className="bg-slate-100">
                          {qForm.tableData.headers.map((h, hi) => (
                            <th key={hi} className="border border-slate-300 p-1">
                              <input
                                type="text"
                                value={h}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setQForm((p) => {
                                    if (!p.tableData) return p;
                                    const headers = [...p.tableData.headers];
                                    headers[hi] = val;
                                    return { ...p, tableData: { ...p.tableData, headers } };
                                  });
                                }}
                                className="w-full px-1.5 py-1 text-xs font-semibold bg-white border border-slate-200 rounded"
                              />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {qForm.tableData.rows.map((row, ri) => (
                          <tr key={ri}>
                            {row.map((cell, ci) => (
                              <td key={ci} className="border border-slate-300 p-1">
                                <input
                                  type="text"
                                  value={cell}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setQForm((p) => {
                                      if (!p.tableData) return p;
                                      const rows = p.tableData.rows.map((r) => [...r]);
                                      rows[ri][ci] = val;
                                      return { ...p, tableData: { ...p.tableData, rows } };
                                    });
                                  }}
                                  className="w-full px-1.5 py-1 text-xs bg-white border border-slate-200 rounded"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Choices for Multiple Choice */}
              {qForm.type === 'Multiple Choice' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {['A', 'B', 'C', 'D'].map((letter, idx) => (
                    <div key={letter} className="flex items-center gap-2">
                      <span className="font-bold text-xs w-5">{letter}.</span>
                      <input
                        value={qForm.choices[idx] || ''}
                        onChange={(e) => {
                          const next = [...qForm.choices];
                          next[idx] = e.target.value;
                          setQForm((p) => ({ ...p, choices: next }));
                        }}
                        placeholder={`Option ${letter}`}
                        className="flex-1 px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Answer Key</label>
                  <input
                    value={qForm.answerKey}
                    onChange={(e) => setQForm((p) => ({ ...p, answerKey: e.target.value }))}
                    placeholder={qForm.type === 'Multiple Choice' ? 'A, B, C, or D' : 'Correct answer'}
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Explanation / Rationale</label>
                  <input
                    value={qForm.explanation}
                    onChange={(e) => setQForm((p) => ({ ...p, explanation: e.target.value }))}
                    placeholder="Brief explanation..."
                    className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
            )}

            <div className="px-5 py-3 border-t border-slate-200 flex justify-between items-center gap-2 bg-slate-50 rounded-b-2xl">
              <button
                type="button"
                onClick={() => setQuestionPreviewMode((v) => !v)}
                className="px-3 py-2 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] text-sm font-medium inline-flex items-center gap-1.5"
              >
                {questionPreviewMode ? <><Edit3 size={15} /> Back to Edit</> : <><Eye size={15} /> Preview Question</>}
              </button>
              <div className="flex gap-2">
                <button type="button" onClick={() => setQuestionModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#0f294a] text-white text-sm font-medium">
                  Save Question
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* ===================== VERIFICATION ACTION MODAL ===================== */}
      {verifyTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-5 space-y-4">
            <h3 className="font-bold text-lg text-[#0f294a]">Verify Question {verifyTarget.id}</h3>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border">{verifyTarget.stem}</p>
            <div>
              <label className="text-xs font-semibold text-slate-600">Decision</label>
              <select value={verifyAction} onChange={(e) => setVerifyAction(e.target.value as QuestionStatus)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                <option value="Approved">Approved</option>
                <option value="Under Review">Under Review</option>
                <option value="Returned for Revision">Returned for Revision</option>
                <option value="Rejected">Rejected</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Comment / Reason {(verifyAction === 'Returned for Revision' || verifyAction === 'Rejected') && <span className="text-rose-600">*</span>}</label>
              <textarea
                rows={3}
                value={verifyComment}
                onChange={(e) => setVerifyComment(e.target.value)}
                placeholder="Provide feedback or reason..."
                className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setVerifyTarget(null)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button>
              <button onClick={handleVerifySubmit} className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium">Submit Decision</button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== EXAM PRINT VIEW PREVIEW MODAL ===================== */}
      {previewModalOpen && currentAssessment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col">
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 print:hidden">
              <div className="flex items-center gap-2">
                {currentAssessment.versions.map((v, i) => (
                  <button
                    key={v.label}
                    onClick={() => setPreviewVersionIdx(i)}
                    className={`px-3 py-1 rounded text-xs font-bold ${previewVersionIdx === i ? 'bg-[#0f294a] text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    Version {v.label}
                  </button>
                ))}
                <label className="ml-3 flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                  <input type="checkbox" checked={showAnswerKey} onChange={(e) => setShowAnswerKey(e.target.checked)} />
                  Show Answer Key
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => window.print()} className="px-3 py-1.5 rounded-lg bg-[#1e3a8a] text-white text-xs font-medium inline-flex items-center gap-1">
                  <Printer size={14} /> Print
                </button>
                <button onClick={() => setPreviewModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div
              className="p-8 overflow-y-auto text-slate-900"
              style={{ fontFamily: "'Bookman Old Style', Georgia, serif" }}
            >
              <div className="text-center border-b-2 border-slate-800 pb-3 mb-4">
                <p className="text-xs">Republic of the Philippines • Department of Education</p>
                <h2 className="text-lg font-bold">{currentSchool.name}</h2>
                <p className="text-xs">{currentSchool.address}</p>
                <h3 className="text-base font-bold mt-2">
                  {currentAssessment.title} (Version {currentAssessment.versions[previewVersionIdx]?.label})
                </h3>
                <p className="text-xs mt-1">
                  {getSubjectName(currentAssessment.subjectId)} | Grade {currentAssessment.gradeLevel} | {currentAssessment.term} | {currentAssessment.date}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs mb-3 border border-slate-400 p-2">
                <div><b>Name:</b> ________________________</div>
                <div><b>Score:</b> _____________</div>
                <div><b>Version:</b> {currentAssessment.versions[previewVersionIdx]?.label}</div>
              </div>
              <p className="text-xs mb-4"><b>General Instructions:</b> {currentAssessment.instructions}</p>

              <div className="space-y-4 text-sm">
                {currentAssessment.versions[previewVersionIdx]?.items.map((it) => (
                  <div key={it.number}>
                    <p><b>{it.number}.</b> {it.stem}</p>
                    {it.imageDataUrl && (
                      <img
                        src={it.imageDataUrl}
                        alt="Question visual"
                        style={{ maxWidth: 240, maxHeight: 170, width: 'auto', height: 'auto', objectFit: 'contain' }}
                        className="my-2"
                      />
                    )}
                    {it.tableData && (
                      <table className="my-2 border-collapse border border-slate-400 text-xs w-full">
                        <thead>
                          <tr className="bg-slate-100">
                            {it.tableData.headers.map((h, hi) => <th key={hi} className="border border-slate-400 px-2 py-1 text-left">{h}</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {it.tableData.rows.map((r, ri) => (
                            <tr key={ri}>{r.map((c, ci) => <td key={ci} className="border border-slate-400 px-2 py-1">{c}</td>)}</tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                    {it.type === 'Multiple Choice' && it.choices && (
                      <div className="pl-5 mt-1 grid grid-cols-2 gap-1 text-xs">
                        {it.choices.map((c, ci) => (
                          <div key={ci}>{['A', 'B', 'C', 'D'][ci]}. {c}</div>
                        ))}
                      </div>
                    )}
                    {showAnswerKey && (
                      <p className="text-xs text-teal-700 mt-1 font-semibold">
                        Answer: {it.answerKey} {it.explanation && `— ${it.explanation}`}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== SCHOOL FORM MODAL ===================== */}
      {schoolFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={saveSchool} className="bg-white rounded-2xl shadow-xl border w-full max-w-md p-5 space-y-3">
            <h3 className="font-bold text-lg text-[#0f294a]">{editingSchoolId ? 'Edit School' : 'Register School'}</h3>
            <input value={sForm.name} onChange={(e) => setSForm((p) => ({ ...p, name: e.target.value }))} placeholder="Official School Name" className="w-full px-3 py-2 text-sm border rounded-lg" required />
            <input value={sForm.schoolId} onChange={(e) => setSForm((p) => ({ ...p, schoolId: e.target.value }))} placeholder="DepEd School ID" className="w-full px-3 py-2 text-sm border rounded-lg" required />
            <input value={sForm.address} onChange={(e) => setSForm((p) => ({ ...p, address: e.target.value }))} placeholder="Address" className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input value={sForm.division} onChange={(e) => setSForm((p) => ({ ...p, division: e.target.value }))} placeholder="Division" className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input value={sForm.headName} onChange={(e) => setSForm((p) => ({ ...p, headName: e.target.value }))} placeholder="School Head Name" className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input value={sForm.contact} onChange={(e) => setSForm((p) => ({ ...p, contact: e.target.value }))} placeholder="Contact Details" className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSchoolFormOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#1e3a8a] text-white text-sm font-medium">Save</button>
            </div>
          </form>
        </div>
      )}

      {/* ===================== USER FORM MODAL ===================== */}
      {userFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form onSubmit={saveUser} className="bg-white rounded-2xl shadow-xl border w-full max-w-md p-5 space-y-3">
            <h3 className="font-bold text-lg text-[#0f294a]">{editingUserId ? 'Edit User Account' : 'Create User Account'}</h3>
            <input value={uForm.name} onChange={(e) => setUForm((p) => ({ ...p, name: e.target.value }))} placeholder="Full Name" className="w-full px-3 py-2 text-sm border rounded-lg" required />
            <input type="email" value={uForm.email} onChange={(e) => setUForm((p) => ({ ...p, email: e.target.value }))} placeholder="Email Address" className="w-full px-3 py-2 text-sm border rounded-lg" required />
            <select value={uForm.role} onChange={(e) => setUForm((p) => ({ ...p, role: e.target.value as Role }))} className="w-full px-3 py-2 text-sm border rounded-lg bg-white">
              {activeRole === 'Admin' && <option value="School Head">School Head</option>}
              <option value="Master Teacher">Master Teacher</option>
              <option value="Teacher">Teacher</option>
            </select>
            {activeRole === 'Admin' && (
              <select value={uForm.schoolId} onChange={(e) => setUForm((p) => ({ ...p, schoolId: e.target.value }))} className="w-full px-3 py-2 text-sm border rounded-lg bg-white">
                {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
            {uForm.role === 'Master Teacher' && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600 block">
                  Assigned Subject Area(s) for Verification
                </label>
                <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-lg p-2 space-y-1 bg-slate-50">
                  {subjects.map((sub) => {
                    const checked = uForm.subjectIds.includes(sub.id);
                    return (
                      <label key={sub.id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setUForm((p) => ({
                              ...p,
                              subjectIds: checked
                                ? p.subjectIds.filter((id) => id !== sub.id)
                                : [...p.subjectIds, sub.id],
                            }))
                          }
                        />
                        <span>{sub.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={uForm.active} onChange={(e) => setUForm((p) => ({ ...p, active: e.target.checked }))} />
              Active Account
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setUserFormOpen(false)} className="px-4 py-2 rounded-lg border text-sm">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}