'use client';

/**
 * Wizard Context - Global state management for the document wizard
 * 
 * Uses React Context + useReducer pattern to manage:
 * - User responses to 47 prompts
 * - Party perspective (founder/investor)
 * - Global and per-clause stance settings
 * - Progress tracking and validation state
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  WizardState,
  WizardResponses,
  Stance,
  Perspective,
  DocumentType,
  ValidationError,
} from '@/types';
import { generateSessionId } from '@/lib/utils';

// ============================================================
// Initial State
// ============================================================

const initialState: WizardState = {
  documentType: 'SHA',
  sessionId: '',
  partyPerspective: 'founder',
  globalStance: 'balanced',
  responses: {},
  stanceOverrides: {},
  currentPrompt: 1,
  completedPrompts: [],
  validationErrors: [],
  isLoading: false,
  isGenerating: false,
};

// ============================================================
// Action Types
// ============================================================

type WizardAction =
  | { type: 'INIT_SESSION' }
  | { type: 'SET_PERSPECTIVE'; payload: Perspective }
  | { type: 'SET_GLOBAL_STANCE'; payload: Stance }
  | { type: 'SET_RESPONSE'; payload: { promptId: number; value: string | number | boolean | string[] } }
  | { type: 'SET_STANCE_OVERRIDE'; payload: { promptId: number; stance: Stance } }
  | { type: 'CLEAR_STANCE_OVERRIDE'; payload: { promptId: number } }
  | { type: 'GO_TO_PROMPT'; payload: number }
  | { type: 'NEXT_PROMPT' }
  | { type: 'PREV_PROMPT' }
  | { type: 'MARK_COMPLETED'; payload: number }
  | { type: 'SET_VALIDATION_ERRORS'; payload: ValidationError[] }
  | { type: 'CLEAR_VALIDATION_ERRORS' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_GENERATING'; payload: boolean }
  | { type: 'RESET_WIZARD' };

// ============================================================
// Reducer
// ============================================================

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'INIT_SESSION':
      return {
        ...initialState,
        sessionId: generateSessionId(),
      };

    case 'SET_PERSPECTIVE':
      return {
        ...state,
        partyPerspective: action.payload,
      };

    case 'SET_GLOBAL_STANCE':
      return {
        ...state,
        globalStance: action.payload,
      };

    case 'SET_RESPONSE':
      return {
        ...state,
        responses: {
          ...state.responses,
          [action.payload.promptId]: action.payload.value,
        },
      };

    case 'SET_STANCE_OVERRIDE':
      return {
        ...state,
        stanceOverrides: {
          ...state.stanceOverrides,
          [action.payload.promptId]: action.payload.stance,
        },
      };

    case 'CLEAR_STANCE_OVERRIDE': {
      const newOverrides = { ...state.stanceOverrides };
      delete newOverrides[action.payload.promptId];
      return {
        ...state,
        stanceOverrides: newOverrides,
      };
    }

    case 'GO_TO_PROMPT':
      return {
        ...state,
        currentPrompt: action.payload,
      };

    case 'NEXT_PROMPT':
      return {
        ...state,
        currentPrompt: state.currentPrompt + 1,
      };

    case 'PREV_PROMPT':
      return {
        ...state,
        currentPrompt: Math.max(1, state.currentPrompt - 1),
      };

    case 'MARK_COMPLETED':
      if (state.completedPrompts.includes(action.payload)) {
        return state;
      }
      return {
        ...state,
        completedPrompts: [...state.completedPrompts, action.payload],
      };

    case 'SET_VALIDATION_ERRORS':
      return {
        ...state,
        validationErrors: action.payload,
      };

    case 'CLEAR_VALIDATION_ERRORS':
      return {
        ...state,
        validationErrors: [],
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_GENERATING':
      return {
        ...state,
        isGenerating: action.payload,
      };

    case 'RESET_WIZARD':
      return {
        ...initialState,
        sessionId: generateSessionId(),
      };

    default:
      return state;
  }
}

// ============================================================
// Context
// ============================================================

interface WizardContextValue {
  state: WizardState;
  dispatch: React.Dispatch<WizardAction>;
  // Convenience methods
  initSession: () => void;
  setPerspective: (perspective: Perspective) => void;
  setGlobalStance: (stance: Stance) => void;
  setResponse: (promptId: number, value: string | number | boolean | string[]) => void;
  setStanceOverride: (promptId: number, stance: Stance) => void;
  clearStanceOverride: (promptId: number) => void;
  goToPrompt: (promptId: number) => void;
  nextPrompt: () => void;
  prevPrompt: () => void;
  resetWizard: () => void;
}

const WizardContext = createContext<WizardContextValue | undefined>(undefined);

// ============================================================
// Provider
// ============================================================

interface WizardProviderProps {
  children: ReactNode;
}

export function WizardProvider({ children }: WizardProviderProps) {
  const [state, dispatch] = useReducer(wizardReducer, initialState);

  const value: WizardContextValue = {
    state,
    dispatch,
    initSession: () => dispatch({ type: 'INIT_SESSION' }),
    setPerspective: (perspective) => 
      dispatch({ type: 'SET_PERSPECTIVE', payload: perspective }),
    setGlobalStance: (stance) => 
      dispatch({ type: 'SET_GLOBAL_STANCE', payload: stance }),
    setResponse: (promptId, value) => 
      dispatch({ type: 'SET_RESPONSE', payload: { promptId, value } }),
    setStanceOverride: (promptId, stance) => 
      dispatch({ type: 'SET_STANCE_OVERRIDE', payload: { promptId, stance } }),
    clearStanceOverride: (promptId) => 
      dispatch({ type: 'CLEAR_STANCE_OVERRIDE', payload: { promptId } }),
    goToPrompt: (promptId) => 
      dispatch({ type: 'GO_TO_PROMPT', payload: promptId }),
    nextPrompt: () => dispatch({ type: 'NEXT_PROMPT' }),
    prevPrompt: () => dispatch({ type: 'PREV_PROMPT' }),
    resetWizard: () => dispatch({ type: 'RESET_WIZARD' }),
  };

  return (
    <WizardContext.Provider value={value}>
      {children}
    </WizardContext.Provider>
  );
}

// ============================================================
// Hook
// ============================================================

export function useWizard(): WizardContextValue {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizard must be used within a WizardProvider');
  }
  return context;
}

// ============================================================
// Selector Hooks (for optimized re-renders)
// ============================================================

export function useWizardState(): WizardState {
  const { state } = useWizard();
  return state;
}

export function useWizardResponses(): WizardResponses {
  const { state } = useWizard();
  return state.responses;
}

export function useCurrentPrompt(): number {
  const { state } = useWizard();
  return state.currentPrompt;
}

export function useWizardPerspective(): Perspective {
  const { state } = useWizard();
  return state.partyPerspective;
}

export function useWizardStance(): Stance {
  const { state } = useWizard();
  return state.globalStance;
}
