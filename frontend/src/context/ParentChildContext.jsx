import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';
import { useAuth } from './AuthContext';

const ParentChildContext = createContext(null);

export function ParentChildProvider({ children: nodeChildren }) {
  const { user } = useAuth();
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildIdState] = useState('');
  const [loadingChildren, setLoadingChildren] = useState(true);
  const [childrenError, setChildrenError] = useState('');
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const storageKey = user?.id ? `schoolos_parent_child_${user.id}` : 'schoolos_parent_child';

  const loadChildren = useCallback(async () => {
    if (!user || user.role !== 'PARENT') {
      setChildren([]);
      setLoadingChildren(false);
      return;
    }
    setLoadingChildren(true);
    setChildrenError('');
    try {
      const { data } = await api.get('/students');
      const list = data.students || [];
      setChildren(list);

      const savedId = sessionStorage.getItem(storageKey);
      const validSaved = list.find((c) => c._id === savedId);
      if (validSaved) {
        setSelectedChildIdState(validSaved._id);
      } else if (list.length > 0) {
        setSelectedChildIdState(list[0]._id);
        sessionStorage.setItem(storageKey, list[0]._id);
      } else {
        setSelectedChildIdState('');
      }
    } catch (err) {
      setChildrenError(err.response?.data?.message || 'Unable to load linked children');
    } finally {
      setLoadingChildren(false);
    }
  }, [user, storageKey]);

  const refreshUnreadCount = useCallback(async () => {
    if (!user || user.role !== 'PARENT') return;
    try {
      const { data } = await api.get('/notifications?unreadOnly=true');
      setUnreadNotifications(data.unreadCount ?? (data.notifications || []).length);
    } catch {
      // Non-blocking badge refresh
    }
  }, [user]);

  useEffect(() => {
    loadChildren();
    refreshUnreadCount();
  }, [loadChildren, refreshUnreadCount]);

  const setSelectedChildId = useCallback(
    (id) => {
      setSelectedChildIdState(id);
      if (id) sessionStorage.setItem(storageKey, id);
    },
    [storageKey]
  );

  const selectedChild = children.find((c) => c._id === selectedChildId) || children[0] || null;

  return (
    <ParentChildContext.Provider
      value={{
        children,
        selectedChild,
        selectedChildId: selectedChild?._id || '',
        setSelectedChildId,
        loadingChildren,
        childrenError,
        reloadChildren: loadChildren,
        unreadNotifications,
        setUnreadNotifications,
        refreshUnreadCount,
      }}
    >
      {nodeChildren}
    </ParentChildContext.Provider>
  );
}

export function useParentChild() {
  const ctx = useContext(ParentChildContext);
  if (!ctx) {
    throw new Error('useParentChild must be used inside ParentChildProvider');
  }
  return ctx;
}
