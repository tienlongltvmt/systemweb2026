import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import useStyles from './styles';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';
import { SelectFieldDefault, DatePickerHelper, TextFieldDefault } from '@helpers/index';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { departmentForAssignment, getListDepartmentApi } from '@services/apis/department';
import { convertDataListDescription } from '@constants/shared';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';

const ItemForm = (props) => {
    const {
        control,
        type,
        errors,
        watch,
        handleChangeAssignDepartment,
        setValue,
        openDialog,
        handleChangeUser,
        title,
        require = true,
        requireSignal = true,
        checkBoxDepartment,
        getValues,
        isTextArea,
        placeholder,
        maxLength = 500,
        isUserCleared,
        serviceId,
        dataNew
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    const isUserInitialized = useRef(false);
    const isDepartmentInitialized = useRef(false);
    // data Modal
    const dataSearch = useSelector((state) => state.common.dataSearch);
    const listDepartmentByServiceId = useSelector((state) => state.common.dataDepartment) || [];
    const listUserAssign = useSelector((state) => state.common.dataUser);
    const userInfo = getUserInfoAruze();

    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? listUserAssign.map((item) => ({
              id: item.id,
              value: item.id,
              label: ` ${item?.name} (${item.work_email})`,
              department_id: item.department_id,
              department_name: item.department_name,
              department_code: item.department_code,
              // description: item?.department_name ? `${item?.department_name}` : '',
          }))
        : [];

    const listConvertDataSearch = !_.isEmpty(dataSearch)
        ? dataSearch.map((item) => ({
              id: item.id,
              value: item.id,
              label: `${item.name} (${item.work_email})`,
              isEmail: item.work_email ? true : false,
              // description: item?.department_name ? `${item?.department_name}` : '',
          }))
        : listConvertUserAssign;

    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
        ? listDepartmentByServiceId.map((item) => ({
              id: item.id,
              value: item.id,
              label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
              description: item?.name_grand_parent
                  ? `${item?.name_parent} (${item?.name_grand_parent})`
                  : `${item?.name_parent}`,
          }))
        : [];

    const listConvertDataSearchDepartmentByServiceId = !_.isEmpty(dataSearch)
        ? dataSearch.map((item) => ({
              id: item.id,
              value: item.id,
              label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
              description: item?.name_grand_parent
                  ? `${item?.name_parent} (${item?.name_grand_parent})`
                  : `${item?.name_parent}`,
          }))
        : listConvertDepartmentByServiceId;

    const listDepartment = listConvertDataSearchDepartmentByServiceId.some(
        (item) => item.description === 'undefined'
    )
        ? listConvertDepartmentByServiceId
        : listConvertDataSearchDepartmentByServiceId;
    const listUser = listConvertDataSearch.some((item) => !item.isEmail)
        ? listConvertDataSearch.filter((item) => item.isEmail)
        : listConvertDataSearch;

    const handleOnChangeTextTinyMCE = (fielName, content, contentLengt, editor) => {
        setValue('editor', editor.getContent());
        setValue('reason_validate', editor.getContent({ format: 'text' }));
    };

    const handleOnChangeTextArea = (e, val) => {
        setValue('editor', val);
    };

    const handleOnChangeActualPerformance = (name, value) => {
        // Chỉ cho phép số nguyên dương - luôn filter để đảm bảo
        const stringValue = String(value || '');
        const numericValue = stringValue.replace(/[^0-9]/g, '');
        // Luôn cập nhật giá trị đã được filter (ngay cả khi giống nhau để đảm bảo sync)
        setValue('actual_performance', numericValue, { shouldValidate: true });
    };

    useEffect(() => {
        if (!isUserInitialized.current && !_.isEmpty(listUser) && control._defaultValues.user_id && !getValues('user_id')) {
            const defaultUser = listUser.find(user => user.id === control._defaultValues.user_id.id);
            if (defaultUser) {
                setValue('user_id', defaultUser);
                isUserInitialized.current = true;
            }
        }
    }, [listUser]);

    useEffect(() => {
        if (!isDepartmentInitialized.current && !_.isEmpty(listDepartment) && control._defaultValues.assign_department && !getValues('assign_department')) {
            const defaultDepartment = listDepartment.find(
                dept => dept.id === control._defaultValues.assign_department.id
            );
            if (defaultDepartment && !isUserCleared) {
                setValue('assign_department', defaultDepartment);
                isDepartmentInitialized.current = true;
            }
        }
    }, [listDepartment]);

    // Reset các flag khi dialog đóng/mở lại
    useEffect(() => {
        if (!openDialog) {
            isUserInitialized.current = false;
            isDepartmentInitialized.current = false;
        }
    }, [openDialog]);



    return (
        <>
            {(type === 'action_wait_done' || type === 'action_done')  && (
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <DatePickerHelper
                                id='employee_actual_complete_date'
                                requireSignal
                                require
                                title={'Thời gian hoàn thành thực tế'}
                                placeholder={t('dd/mm/yyyy  hh:mm')}
                                control={control}
                                name='employee_actual_complete_date'
                                error={_.get(errors, 'employee_actual_complete_date', '')}
                                minDate={new Date()}
                                selectTimeStamp
                                textFieldStyle={{
                                    minHeight: 40,
                                    height: 40,
                                    padding: '4px 0px 7px 15px',
                                }}
                                styleTitle={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                    color: '#151515',
                                    marginBottom: 12
                                }}
                                isShowIcon={true}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault
                                control={control}
                                name="actual_performance"
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                error={_.get(errors, 'actual_performance', '')}
                                title="Hiệu suất thực tế"
                                labelMarginBottom={12}
                                require
                                type="text"
                                placeholder="Nhập số giờ"
                                handleOnChange={handleOnChangeActualPerformance}
                                InputProps={{
                                    inputProps: {
                                        inputMode: 'numeric',
                                        pattern: '[0-9]*',
                                        onBeforeInput: (e) => {
                                            // Chặn trước khi nhập - chỉ cho phép số
                                            const data = e.data || '';
                                            if (data && !/^[0-9]$/.test(data)) {
                                                e.preventDefault();
                                            }
                                        },
                                        onKeyDown: (e) => {
                                            // Chặn tất cả ký tự không phải số (0-9) và các phím điều hướng
                                            const allowedKeys = [
                                                'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
                                                'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                                                'Home', 'End', 'PageUp', 'PageDown'
                                            ];
                                            
                                            // Cho phép các phím điều hướng và điều khiển
                                            if (allowedKeys.includes(e.key)) {
                                                return;
                                            }
                                            
                                            // Cho phép Ctrl/Cmd + A, C, V, X
                                            if (e.ctrlKey || e.metaKey) {
                                                return;
                                            }
                                            
                                            // Chỉ cho phép số 0-9
                                            if (!/^[0-9]$/.test(e.key)) {
                                                e.preventDefault();
                                            }
                                        },
                                        onPaste: (e) => {
                                            // Xử lý paste: chỉ lấy số
                                            e.preventDefault();
                                            const paste = (e.clipboardData || window.clipboardData).getData('text');
                                            const numericValue = paste.replace(/[^0-9]/g, '');
                                            if (numericValue) {
                                                const input = e.target;
                                                const start = input.selectionStart || 0;
                                                const end = input.selectionEnd || 0;
                                                const currentValue = input.value || '';
                                                const newValue = currentValue.slice(0, start) + numericValue + currentValue.slice(end);
                                                const finalValue = newValue.replace(/[^0-9]/g, '');
                                                // Cập nhật giá trị
                                                setValue('actual_performance', finalValue, { shouldValidate: true });
                                            }
                                        },
                                        onInput: (e) => {
                                            // Filter ngay khi nhập để chặn mọi ký tự không phải số
                                            const value = e.target.value;
                                            const numericValue = value.replace(/[^0-9]/g, '');
                                            if (numericValue !== value) {
                                                e.target.value = numericValue;
                                                // Cập nhật giá trị trong form
                                                setValue('actual_performance', numericValue, { shouldValidate: true });
                                            }
                                        },
                                    },
                                }}
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}

            {type === 'action_reassign' && (
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectWithPagination
                                name='assign_department'
                                require
                                value={getValues('assign_department')}
                                setValue={(val) => setValue('assign_department', val)}
                                requireSignal
                                error={_.get(errors, 'assign_department', '')}
                                control={control}
                                label={t('phong_ban')}
                                placeholder={t('chon_phong_ban')}
                                handleChange={handleChangeAssignDepartment}
                                labelMarginBottom={12}
                                params={{
                                    user_id: watch('user_id')?.id
                                }}
                                apiConfig={{
                                    customApi: departmentForAssignment,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return convertDataListDescription(records);
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        params: {
                                            limit,
                                            page,
                                            service_ids: serviceId ? [parseInt(serviceId)] : null,
                                            request_id: parseInt(dataNew?.id),
                                            user_id: getValues('user_id')?.id,
                                            ...(search ? { name: search } : {}),
                                        },
                                        
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách phòng ban'
                                }}
                            />
                        </Box>
                    </Grid>
                   
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectWithPagination
                                key={`user-select-${getValues('assign_department')?.id || 'no-dept'}`}
                                name='user_id'
                                require
                                value={getValues('user_id')}
                                setValue={(val) => setValue('user_id', val)}
                                requireSignal
                                error={_.get(errors, 'user_id', '')}
                                control={control}
                                params={{
                                    user_id: watch('assign_department')?.id
                                }}
                                label={t('nguoi_nhan_viec')}
                                placeholder={t('chon_nguoi_nhan_viec')}
                                handleChange={handleChangeUser}
                                labelMarginBottom={12}
                                apiConfig={{
                                    customApi: async (params) => {
                                        const serviceId = dataNew?.service_id?.id;
                                        const departmentId = getValues('assign_department')?.id;
                                        
                                        return await commonApi({
                                            data: {
                                                login: params.login,
                                                params: {
                                                    limit: params.limit,
                                                    page: params.page,
                                                    request_id: dataNew?.id ? parseInt(dataNew.id) : undefined,
                                                    service_ids: serviceId ? [parseInt(serviceId)] : null,
                                                    ...(departmentId && { department_id: parseInt(departmentId) }),
                                                    ...(params.name ? { name: params.name } : {}),
                                                }
                                            },
                                            key: 'request.request',
                                            method: 'get_user_for_assignment',
                                        });
                                    },
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return records.map((item) => ({
                                            id: item.id,
                                            value: item.id,
                                            label: ` ${item?.name} (${item.work_email})`,
                                            department_id: item.department_id,
                                            department_name: item.department_name,
                                            department_code: item.department_code,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        params: {
                                            limit,
                                            page,
                                            request_id: parseInt(dataNew?.id),
                                            service_ids: serviceId ? [parseInt(serviceId)] : null,
                                            department_id: getValues('assign_department')?.id,
                                            ...(search ? { name: search } : {}),
                                        },
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách người dùng'
                                }}
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}
            {
                isTextArea ? (
                    <div className={classes.textAreaCustom}>
                        <TextareaAutosizeCustom
                            title={title ? title : 'Nội dung'}
                            require={require}
                            placeholder={placeholder ? placeholder : 'Nhập lý do huỷ hồ sơ'}
                            control={control}
                            name='reason_validate'
                            error={_.get(errors, 'reason_validate', '')}
                            handleOnChange={handleOnChangeTextArea}
                            rows={4}
                            maxRows={10}
                            multiline
                            maxLength={maxLength}
                            noResize={true}
                        />
                    </div>
                ) : (
                    <TinyMCEFieldCustom
                        title={title ? title : t('y_kien')}
                        placeholder={title ? `${t('nhap_vao')} ${title}` : t('nhap_vao_y_kien')}
                        control={control}
                        handleOnChange={handleOnChangeTextTinyMCE}
                        multiline
                        rows={3}
                        name='reason_validate'
                        error={_.get(errors, 'reason_validate', '')}
                        require={require}
                        requireSignal={requireSignal}
                        value={!openDialog ? '' : false}
                        maxLength={5000}
                        typeShow="dialog"
                        isCountLength={true}
                        minHeight={250}
                    />
                )
            }
        </>
    );
};

export default ItemForm;
