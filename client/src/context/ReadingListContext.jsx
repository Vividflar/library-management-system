import { createContext, useContext, useEffect, useReducer } from 'react'
import { useAuth } from './AuthContext.jsx'

const ReadingListContext = createContext(null)

const GUEST_KEY = 'readingList:guest'
const userKey = (userId) => `readingList:user:${userId}`

// Every way the list is allowed to change, in one place.
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      // A book can only be on the list once
      return state.some((b) => b.id === action.payload.id)
        ? state
        : [...state, action.payload]
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

// Restore a saved list. Anything missing, corrupted or hand-edited falls back to [].
function loadList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter((b) => b && typeof b.id === 'number') : []
  } catch {
    return []
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // Storage can be unavailable (private mode, quota); the list still works until refresh.
  }
}

// Keeps `base` as is, then adds anything from `extra` that isn't already in it.
function mergeLists(base, extra) {
  const ids = new Set(base.map((b) => b.id))
  return [...base, ...extra.filter((b) => !ids.has(b.id))]
}

// Holds the list for ONE identity (the guest, or one particular user).
// The provider below gives it a `key`, so when the identity changes React
// throws this component away and mounts a fresh one that loads the right
// list. That avoids ever saving one person's list under another's key.
function ListStore({ storageKey, isUser, children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, null, () => {
    const saved = loadList(storageKey)
    // Stretch: a guest's list is merged into the account that logs in
    return isUser ? mergeLists(saved, loadList(GUEST_KEY)) : saved
  })

  // Persist every change
  useEffect(() => {
    saveList(storageKey, readingList)
    if (isUser) {
      // The guest books now live in the account, so drop the guest copy
      try {
        localStorage.removeItem(GUEST_KEY)
      } catch {
        // ignore
      }
    }
  }, [storageKey, isUser, readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth()
  const storageKey = user ? userKey(user.id) : GUEST_KEY

  return (
    <ListStore key={storageKey} storageKey={storageKey} isUser={Boolean(user)}>
      {children}
    </ListStore>
  )
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext)
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>')
  return ctx
}
