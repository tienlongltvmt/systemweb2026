import React, { forwardRef, useEffect } from 'react';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { makeStyles } from '@material-ui/core/styles';
import { userForAssignment } from '@services/apis/department';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

const useParentStyles = makeStyles(() => ({
    label: { fontSize: 14 },
}));

const SelectUserAssignment = (props, ref) => {
    const s = useParentStyles();
    const { filter_conditions = {}, control, errors, name, value, label, placeholder, require, handleChange } = props;
    const userInfo = getUserInfoAruze();

    return (
        <SelectWithPagination
            name={name}
            require={require}
            error={_.get(errors, name, '')}
            control={control}
            label={label}
            placeholder={placeholder}
            value={value}
            handleChange={handleChange}
            labelMarginBottom={12}
            params={filter_conditions}
            apiConfig={{
                customApi: userForAssignment,
                transformData: (response) => {
                    const records = response?.data?.result?.DATA?.records || [];
                    return records.map((item) => ({
                        id: item.id,
                        value: item.id,
                        label: `${item.name} (${item.work_email})`,
                        data: item,
                    }));
                },
                buildParams: (page, limit, search) => ({
                    login: userInfo.login,
                    params:{
                        limit,
                        page,
                        request_id: null,
                        service_ids: null,
                        ...(filter_conditions?.department_id ? { department_id: filter_conditions.department_id } : {}),
                        ...(search ? { name: search } : {}),
                    },
                    
                }),
                errorMessage: 'Đã có lỗi khi lấy danh sách nhân viên',
            }}
        />
    );
};

export default forwardRef(SelectUserAssignment);
