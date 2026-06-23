import type { Dispatch, ReactNode } from "react";
import { createContext, useContext, useReducer } from "react";

/******************************************
 *
 * UIContext
 * - UI state context for drawers, panels, and active tasks.
 *
 ******************************************/

export enum UIContextAction {
  OPEN_SEARCH_HISTORY = "OPEN_SEARCH_HISTORY",
  CLOSE_SEARCH_HISTORY = "CLOSE_SEARCH_HISTORY",
  OPEN_SOURCE_SELECTOR = "OPEN_SOURCE_SELECTOR",
  CLOSE_SOURCE_SELECTOR = "CLOSE_SOURCE_SELECTOR",
  OPEN_ADVANCED_SEARCH = "OPEN_ADVANCED_SEARCH",
  CLOSE_ADVANCED_SEARCH = "CLOSE_ADVANCED_SEARCH",
  OPEN_HELP = "OPEN_HELP",
  CLOSE_HELP = "CLOSE_HELP",
  DISMISS_HELP = "DISMISS_HELP",
  SET_ACTIVE_SEARCH_TASK = "SET_ACTIVE_SEARCH_TASK",
  CLEAR_ACTIVE_SEARCH_TASK = "CLEAR_ACTIVE_SEARCH_TASK",
}

interface TUIContextAction {
  type: UIContextAction;
  data?: {
    activeSearchTaskId: number | boolean;
  };
}

interface UIContextState {
  isSearchHistoryOpen: boolean;
  isSourceSelectorOpen: boolean;
  isSearchAdvancedOpen: boolean;
  isHelpOpen: boolean;
  isHelpDismissed: boolean;
  activeSearchTaskId: number | boolean;
}

const initialState: UIContextState = {
  isSearchHistoryOpen: false,
  isSourceSelectorOpen: false,
  isSearchAdvancedOpen: false,
  isHelpOpen: false,
  isHelpDismissed: false,
  activeSearchTaskId: false,
};

const UIContext = createContext<{
  state: UIContextState;
  dispatch: Dispatch<TUIContextAction>;
}>({
  state: initialState,
  dispatch: () => {
    throw new Error("Missing dispatch");
  },
});

/**
 *
 */
function UIReducer(state: UIContextState, action: TUIContextAction) {
  switch (action.type) {
    case UIContextAction.OPEN_SEARCH_HISTORY:
      return {
        ...state,
        isSearchHistoryOpen: true,
        isSourceSelectorOpen: false,
        isHelpOpen: false,
      };
    case UIContextAction.CLOSE_SEARCH_HISTORY:
      return { ...state, isSearchHistoryOpen: false };
    case UIContextAction.OPEN_SOURCE_SELECTOR:
      return {
        ...state,
        isSourceSelectorOpen: true,
        isSearchHistoryOpen: false,
        isHelpOpen: false,
      };
    case UIContextAction.CLOSE_SOURCE_SELECTOR:
      return { ...state, isSourceSelectorOpen: false };
    case UIContextAction.OPEN_HELP:
      return {
        ...state,
        isHelpOpen: true,
        isSourceSelectorOpen: false,
        isSearchHistoryOpen: false,
      };
    case UIContextAction.CLOSE_HELP:
      return { ...state, isHelpOpen: false };
    case UIContextAction.DISMISS_HELP:
      return { ...state, isHelpDismissed: true };
    case UIContextAction.OPEN_ADVANCED_SEARCH:
      return { ...state, isSearchAdvancedOpen: true };
    case UIContextAction.CLOSE_ADVANCED_SEARCH:
      return { ...state, isSearchAdvancedOpen: false };
    case UIContextAction.SET_ACTIVE_SEARCH_TASK:
      if (!action?.data?.activeSearchTaskId) throw new Error("Failed to set active search task id");
      return { ...state, activeSearchTaskId: action?.data?.activeSearchTaskId };
    case UIContextAction.CLEAR_ACTIVE_SEARCH_TASK:
      return { ...state, activeSearchTaskId: false };
    default:
      return state;
  }
}

/**
 *
 */
export const UIProvider = function ({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(UIReducer, initialState);
  return <UIContext.Provider value={{ state, dispatch }}>{children}</UIContext.Provider>;
};

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
