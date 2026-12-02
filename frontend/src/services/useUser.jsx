import { useCallback } from 'react';
import useApi from './useApi';

export default function useUser() {
    const { getJson, postJson, patchJson, deleteJson } = useApi();

    const getUsers = useCallback((options) => getJson('/users', options), [getJson]);
    const createUser = useCallback((data) => postJson('/users', data), [postJson]);
    const updateUser = useCallback((username, data) => patchJson(`/users/${username}`, data), [patchJson]);
    const deleteUser = useCallback((username) => deleteJson(`/users/${username}`), [deleteJson]);

    return {
        getUsers,
        createUser,
        updateUser,
        deleteUser,
    };
}