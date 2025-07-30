import { toastFail } from "@commons/utils";
import { getDataContactDiagramApi } from "@services/apis/dashboard";


export const getDataDiagram = (payload) => {
        return getDataContactDiagramApi(payload)
            .then((res) => {
                const { data = {} } = res;
                if (data?.result?.RESULT === 'SUCCESS') {
                    return data?.result?.DATA?.data;
                } else {
                    toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Lấy thông tin sơ đồ thất bại',);
                    return []
                }
            })
            .catch((err) => {
                const { data = {} } = err;
                const { error = {} } = data;
                toastFail(
                    error?.result.MESSAGE ? error?.result.MESSAGE : 'Đã có lỗi xảy ra khi lấy thông tin sơ đồ',
                );
                return []
            });
    };
