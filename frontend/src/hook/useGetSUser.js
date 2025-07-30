import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { useEffect, useReducer, useState } from 'react';

export const useGetSUser = () => {
  const userLogin = getUserInfoAruze();

  const [dataOption, setDataOption] = useState([]);
  const [paramsFilter, setParamsFilter] = useReducer(
    (oldState, newState) => ({ ...oldState, ...newState }),
    {
      login: userLogin.login,
      params: {
        limit: 100,
        page: 1,
        partner_department_id: null,
        keyword: ''
      },
    }
  );

  useEffect(() => {
    if (paramsFilter.params.partner_department_id) {
      fetchDataSUser(paramsFilter);
    }
  }, [paramsFilter]);

  const fetchDataSUser = async (params) => {
    console.log(params,'params');
    const payload = {
      data: params,
      key: 'request.request',
      method: 'get_s_user_info',
    };

    const response = await commonApi(payload);

    const { DATA = {}, RESULT = '', MESSAGE = '' } = response?.data?.result;

    const { list_user = [], total_record = 0 } = DATA;
    if (RESULT === 'SUCCESS') {
      const data = convertDataList(list_user, true);
      setDataOption(data);
    } else {
      toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra');
    }
  };
  return {
    dataOption,
    setParamsFilter,
    paramsFilter,
  };
};
