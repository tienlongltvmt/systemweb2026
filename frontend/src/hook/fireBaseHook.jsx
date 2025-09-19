import React from 'react';
import firebase from '../firebase';
import { getUserInfoAruze, getNumberNoti, setNumberNoti, getListNoti, setListNoti } from '@commons/storage';
import { toastNoti } from '@commons/utils';
import { isIOS } from '@constants/shared';

export default function fireBaseHook() {
    const [number, setNumber] = React.useState(getNumberNoti() || 0);

    React.useEffect(() => {
        if (!isIOS) {
            try {
                const messaging = firebase.messaging();

                messaging.onMessage((payload) => {
                    if (payload) {
                        setNumberNoti(number + 1);
                        setNumber(number + 1);
                        const NotiTemp = {};
                        const ListTemp = getListNoti() || [];
                        NotiTemp.text = payload.notification.title;
                        NotiTemp.actions = payload.notification.body;
                        if (NotiTemp) {
                            ListTemp.push(NotiTemp);
                            setListNoti(ListTemp);
                        }
                        toastNoti(payload);
                    }
                });
            } catch (error) {
                console.error(error);
            }
        }
    });
    return;
}
