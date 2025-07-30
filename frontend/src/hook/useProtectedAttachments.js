import { toastFail, toastSuccess } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { t } from 'i18next';
import { useEffect, useState } from 'react';
import { compileAsync } from 'sass';

export const useProtectedAttachments = (id, allowPublicAttachment) => {
    const [protectedAttachments, setProtectedAttachments] = useState([]);

    useEffect(() => {
        allowPublicAttachment && getProtectRequestFiles();
    }, [allowPublicAttachment]);

    const getProtectRequestFiles = async () => {
        const payload = {
            data: {
                id: +id,
            },
            key: 'request.request',
            method: 'get_protected_request_attachments_info',
        };
        const res = await commonApi(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setProtectedAttachments(res?.data?.result?.DATA);
        } else {
            toastFail(
                res?.data?.result?.MESSAGE
                    ? res?.data?.result?.MESSAGE
                    : t('lay_danh_sach_that_bai')
            );
        }
    };

    const handleChangeProtectedFiles = (data) => {
        setProtectedAttachments((prev) => {
            return prev.map((i) => {
                if (i?.id === data) return { ...i, public: !i.public };
                return i;
            });
        });
    };
    const updateProtected = async () => {
        if(!allowPublicAttachment) return
        const payload = {
            data: {
                id: +id,
                params: {
                    attachment_vals:
                        protectedAttachments?.length > 0
                            ? protectedAttachments.map((item) => ({
                                  id: item?.id,
                                  public: item?.public,
                              }))
                            : [],
                },
            },
            key: 'request.request',
            method: 'update_protected_request_attachments',
        };

        const res = await commonApi(payload);
        if (res?.data?.result?.RESULT === 'ERROR') {
            toastFail(
                res?.data?.result?.MESSAGE
                    ? res?.data?.result?.MESSAGE
                    : t('cap_nhat_file_bao_mat_that_bai')
            );
        } else {
            return true;
        }
    };
    return {
        protectedAttachments,
        setProtectedAttachments,
        handleChangeProtectedFiles,
        updateProtected,
    };
};
