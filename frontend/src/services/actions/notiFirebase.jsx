import * as notiFirebaseTypes from '@types/notiFirebase';
export const pushNotiFireBase = (params, history) => ({
    type: notiFirebaseTypes.FETCH_GET_FIRE_BASE_ODDO,
    payload: {
        params,
    },
    history,
});

export const pushNotiFireBaseSuccess = (params) => ({
    type: notiFirebaseTypes.FETCH_GET_FIRE_BASE_ODDO_SUCCESS,
    payload: {
        data: params,
    },
});

export const pushNotiFireBaseFailed = (error) => ({
    type: notiFirebaseTypes.FETCH_GET_FIRE_BASE_ODDO_FAILED,
    payload: {
        error,
    },
});