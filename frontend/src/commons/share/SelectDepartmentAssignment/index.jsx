import React, { forwardRef, useImperativeHandle } from 'react';
import * as _ from 'lodash';
import { Checkbox, Typography } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { convertDataListDescription } from '@constants/shared';
import useStyles from './styles';
import { departmentForAssignment } from '@services/apis/department';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

const useParentStyles = makeStyles(() => ({
  label: { fontSize: 14 },
}));

const SelectDepartmentAssignment = (props, ref) => {
  const s = useParentStyles();
  const classes = useStyles();
  const {
    name,
    label,
    placeholder,
    control,
    errors,
    require,
    filter_conditions = {},
    params = {},
    setValue,
    value,
    getValues,
    clearErrors,
    handleChangeAssignDepartment,
    checkBoxDepartment,
    ...other
  } = props;
  const userInfo = getUserInfoAruze();
  const [isChecked, setIsChecked] = React.useState(false);

  // === API ===
  const getDepartmentListApi = async (apiParams = {}, userID) => {
    const payload = {
      data: {
        login: userInfo?.login,
        params: {
          ...params,
          ...apiParams,
          limit: apiParams?.limit || 20,
          page: apiParams?.page || 1,
          service_ids: apiParams?.service_ids ?? null,
          request_id: null,
        },
      },
      key: 'request.request',
      method: 'get_department_for_assignment',
    };

    try {
      const response = await commonApi(payload);
      const { data = {} } = response;
      const { result = {} } = data;
      const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

      if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
        // nếu có user_id thì set phòng ban mặc định
        if (userID && !getValues().assign_department_id && DATA?.records?.length > 0) {
          const defaultDept = DATA.records.find((val) => val.default);
          if (defaultDept) {
            const optionSelectUser = {
              id: defaultDept.id,
              value: defaultDept.id,
              label: `[${defaultDept.code}] - ${defaultDept.name}`,
              description: defaultDept.name_parent,
            };
            setValue('assign_department_id', optionSelectUser);
            handleChangeAssignDepartment(optionSelectUser, userID);
            clearErrors('assign_department_id');
          }
        }

        return {
          list_department: DATA.records || [],
          total_record: DATA.total_record || 0,
        };
      } else {
        toastFail(MESSAGE || 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
        return { list_department: [], total_record: 0 };
      }
    } catch (error) {
      console.error(error);
      toastFail('Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
      return { list_department: [], total_record: 0 };
    }
  };

  // === checkbox “Tất cả đơn vị” ===
  const handleChangeCheckBox = (e) => {
    const checked = e.target.checked;
    setIsChecked(checked);
  };

  const renderCheckBox = () => {
    if (!checkBoxDepartment) return null;
    return (
      <div className={classes.divCheckbox}>
        <Checkbox
          color="primary"
          inputProps={{ 'aria-label': 'secondary checkbox' }}
          onChange={handleChangeCheckBox}
          checked={isChecked}
        />
        <Typography>Tất cả đơn vị</Typography>
      </div>
    );
  };

  // === ref handle (giữ lại interface cũ) ===
  useImperativeHandle(
    ref,
    () => ({
      handleGetData: getDepartmentListApi,
      resetPage: () => {},
    }),
    []
  );

  return (
    <>
      {/* {renderCheckBox()} */}
      <SelectWithPagination
        name={name}
        require={require}
        error={_.get(errors, name, '')}
        control={control}
        label={label}
        value={value}
        placeholder={placeholder}
        labelMarginBottom={12}
        handleChange={(value) => handleChangeAssignDepartment?.(value, filter_conditions?.user_id)}
        params={filter_conditions}
        apiConfig={{
          customApi:departmentForAssignment,
          transformData: (response) => {
            const records = response?.data?.result?.DATA?.records || [];
            return convertDataListDescription(records);
          },
          buildParams: (page, limit, search) => ({
            login: userInfo.login,
            params:{
                limit,
                page,
                request_id: null,
                service_ids: null,
                user_id: filter_conditions?.user_id,
                ...(search ? { name: search } : {}),
            },
          }),
          errorMessage: 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban',
        }}
      />
    </>
  );
};

export default forwardRef(SelectDepartmentAssignment);
