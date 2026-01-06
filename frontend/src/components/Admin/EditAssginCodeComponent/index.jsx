import React, { memo, useEffect } from 'react';
import {
  PageComponent,
  SelectFieldDefault,
  LoadingHelper,
} from '@helpers/index';
import { useForm } from 'react-hook-form';
import { convertDataListDescription, getModelName } from '@constants/shared';
import * as _ from 'lodash';
import useStyles from './styles';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { Box, Grid, Typography } from '@material-ui/core';
import moment from 'moment';
import { TextFieldDefault, DatePickerHelper } from '@helpers/index';
import GroupButton from '@helpers/GroupButton';
import { useHistory, useLocation } from 'react-router';
import { convertDataList } from '../../../constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';

const EditAssginCodeComponent = (props) => {
  const {
    onClickSave,
    onChangeSearch,
    handleClickSelected,
    isSearching,
    receptionDepartment,
    staff,
    isLoading,
    setIsLoading
  } = props;
  const {
    formState: { errors },
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
  } = useForm({
    resolver: yupResolver(validate),
  });
  const history = useHistory();
  const classes = useStyles();
  const location = useLocation();
  const { state } = location;
  const listStaffConvert = staff?.length > 0 ? convertDataList(staff, true) : [];
  const listDepartmentConvert =
    receptionDepartment.length > 0
      ? convertDataListDescription(receptionDepartment, true)
      : [];
  useEffect(() => {
    if (state?.item) {
      handleSetValueDefaut(state?.item);
    }
  }, [state]);
  const handleSetValueDefaut = (data) => {
    if (data.active_from) {
      setValue('active_from', data.active_from);
    }
    if (data.active_to) {
      setValue('active_to', data.active_to);
    }
    const activeDetail =
      listOptionAction.find((e) => e.value === String(data?.active)) || {};
    setValue('active', activeDetail);
    setValue('code', data.code ? data.code : '');
    const convertDataSetEmployee = {
      id: data.employee.id,
      value: data.employee.id,
      label: data.employee.name,
    };
    if (
      convertDataSetEmployee.id &&
      convertDataSetEmployee.value &&
      convertDataSetEmployee.label
    ) {
      setValue('employee_id', convertDataSetEmployee);
    }
    if (data.employee.email) {
      setValue('email', data.employee.email);
    }
    const convertDepartment = {
      id: data.department.id,
      value: data.department.id,
      label: data.department.name,
    };
    if (
      convertDepartment.id &&
      convertDepartment.value &&
      convertDepartment.label
    ) {
      setValue('department_id', convertDepartment);
    }
    setValue(
      'parent_department',
      data?.parent_department?.name ? data.parent_department.name : ''
    );

    if (data.note) {
      setValue('note', data.note);
    }
  };

  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
    },
    title: {
      color: '#ffffff',
    },
  };
  const styleCustomOutline = {
    button: {
      paddingRight: 4,
    },
  };

  const renderGroupButton = () => {
    const { ButtonOutLine, ButtonAccept } = GroupButton;

    return (
      <>
        <ButtonOutLine
          title="Hủy bỏ"
          styleCustom={styleCustomOutline}
          onClick={() => history.push({
            pathname: PATH_ROUTE.listWorkAssignCode,
            state: state.filterWork    
          })}
        />
        <ButtonAccept
          title={state ? 'Lưu' : 'Tạo Mới'}
          styleCustom={styleCustom}
          type="submit"
        />
      </>
    );
  };
  const handleClickChooseValue = (key, value) => {
    if (key === 'department_id') {
      const parentName = receptionDepartment.find(
        (item) => item?.id === value?.id
      )?.name_parent;

      setValue('employee_id', null);
      setValue('email', '');
      setValue('parent_department', parentName);
      handleClickSelected(key, value);
    }
    if (key === 'employee_id') {
      const emailStaff = staff.find((item) => item?.id === value?.id)?.work_email;
      setValue('email', emailStaff);
    }
  };

  const handleChooseOptions = (key, value) => {
    if (value?.value === 'true') {
      setValue('active_to', '30-12-9999', { shouldValidate: true });
    } else {
      setValue('active_to', moment(new Date().now).subtract(1, 'days').format('DD/MM/YYYY'), {
        shouldValidate: true,
      });
    }
  };
  return (
    <PageComponent
      showAll
      showFotter={false}
      onClickSave={onClickSave}
      handleSubmit={handleSubmit}
    >
      <LoadingHelper openDialog={isLoading} onCloseDialog={()=>setIsLoading(false)}/>
      <Box style={{ backgroundColor: '#ffffff', padding: '8px 16px', borderRadius: '10px', minHeight: '87vh' }}>
      <Box className={classes.root}>
        <Box className={classes.Heading}>
          <Typography className={classes.headerSearchTitle}>Chỉnh sửa mã giao việc</Typography>
        </Box>
        <Grid item container className={classes.listBoxFirst}>
          <Grid md={5} xs={12}>
            <TextFieldDefault
              title="Mã Giao Việc"
              control={control}
              placeholder="Nhập mã giao việc"
              name="code"
              disabled={true}
              textDefault={state?.item?.code || ''}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <SelectFieldDefault
              control={control}
              isNoLabel={false}
              placeholder="Chọn bộ phận tiếp nhận"
              handleChange={(event) =>
                handleClickChooseValue('department_id', event)
              }
              onChangeSearch={_.debounce(onChangeSearch, 100)}
              dataOption={listDepartmentConvert}
              isSearching={isSearching}
              label="Bộ phận tiếp nhận"
              name="department_id"
              error={_.get(errors, 'department_id', '')}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <TextFieldDefault
              title="Bộ phận cha"
              control={control}
              placeholder=""
              name="parent_department"
              disabled={true}
              textDefault={getValues('parent_department')}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <SelectFieldDefault
              control={control}
              isNoLabel={false}
              placeholder="Chọn nhân viên"
              handleChange={(event) =>
                handleClickChooseValue('employee_id', event)
              }
              onChangeSearch={_.debounce(onChangeSearch, 100)}
              dataOption={listStaffConvert}
              isSearching={isSearching}
              label="Nhân viên"
              name="employee_id"
              error={_.get(errors, 'employee_id', '')}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <TextFieldDefault
              title="Email"
              control={control}
              placeholder=""
              name="email"
              disabled={true}
              textDefault={getValues('email')}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <TextFieldDefault
              title="Ghi chú"
              control={control}
              placeholder="Nhập ghi chú"
              name="note"
              textDefault={getValues('note')}
              handleOnChange={()=>{}}
            />
          </Grid>
          <Grid md={5} xs={12} className={classes.gridDate}>
            <DatePickerHelper
              title="Từ Ngày"
              placeholder="Đến Ngày"
              control={control}
              name="active_from"
              customPosition="bottom"
              minDate={new Date()}
              disabled={true}
              FormatDateConfig="DD/MM/YYYY"
              defaultValue={getValues('active_from')}
            />
          </Grid>
          <Grid md={5} xs={12} className={classes.gridDate}>
            <DatePickerHelper
              title="Đến Ngày"
              placeholder="Đến Ngày"
              control={control}
              name="active_to"
              customPosition="bottom"
              selectTimeStamp
              minDate={new Date()}
              FormatDateConfig="DD/MM/YYYY"
              disabled={true}
              defaultValue={getValues('active_to')}
            />
          </Grid>
          <Grid md={5} xs={12}>
            <SelectFieldDefault
              require
              name={'active'}
              label="Trạng thái"
              control={control}
              placeholder="Trạng thái"
              dataOption={listOptionAction || []}
              handleChange={(event) => handleChooseOptions('active', event)}
              error={_.get(errors, 'active', '')}
            />
          </Grid>
        </Grid>
      </Box>
      <Box
        style={{
          width: '83%',
          marginTop: 32,
          textAlign: 'center',
          height: 40,
          display: 'flex',
          justifyContent: 'center',
          gap: '12px',
        }}
      >
        {renderGroupButton()}
      </Box>
      </Box>
    </PageComponent>
  );
};

export default EditAssginCodeComponent

const listOptionAction = [
  {
    value: 'true',
    label: 'Hiệu lực',
  },
  {
    value: 'false',
    label: 'Hết hiệu lực',
  },
];
