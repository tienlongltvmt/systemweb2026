import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import useStyles from './styles';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';
import { SelectFieldDefault, DatePickerHelper, TextFieldDefault } from '@helpers/index';

const ItemForm = (props) => {
    const {
        control,
        type,
        errors,
        onChangeSearch,
        isSearching,
        handleChangeAssignDepartment,
        setValue,
        openDialog,
        handleChangeUser,
        title,
        require = true,
        requireSignal = true,
        checkBoxDepartment,
        getValues,
        searchKey,
        isTextArea,
        placeholder,
        maxLength = 500,
        isUserCleared
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    const isUserInitialized = useRef(false);
    const isDepartmentInitialized = useRef(false);
    // data Modal
    const dataSearch = useSelector((state) => state.common.dataSearch);
    const listDepartmentByServiceId = useSelector((state) => state.common.dataDepartment) || [];
    const listUserAssign = useSelector((state) => state.common.dataUser);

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
                                type="number"
                                placeholder="Nhập số giờ"
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}

            {type === 'action_reassign' && (
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                handleChange={handleChangeAssignDepartment}
                                control={control}
                                isSearching={isSearching}
                                onChangeSearch={onChangeSearch}
                                dataOption={isSearching ? [] : !searchKey 
                                    ? listConvertDepartmentByServiceId
                                    : listDepartment
                                }
                                label={t('phong_ban')}
                                placeholder={t('chon_phong_ban')}
                                name='assign_department'
                                error={_.get(errors, 'assign_department', '')}
                                checkBoxDepartment={checkBoxDepartment}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                        boxShadow: 'none'
                                    }),
                                    singleValue: (base) => ({
                                        ...base,
                                        fontSize: '14px',
                                        fontWeight: '400',
                                        color: '#333333',
                                    }),
                                }}
                            />
                        </Box>
                    </Grid>
                    <Grid md={6} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                control={control}
                                name='user_id'
                                dataOption={isSearching ? [] : !searchKey 
                                    ? listConvertUserAssign
                                    : listUser
                                }
                                isSearching={isSearching}
                                placeholder={t('chon_nguoi_nhan_viec')}
                                label={t('nguoi_nhan_viec')}
                                error={_.get(errors, 'user_id', '')}
                                onChangeSearch={onChangeSearch}
                                handleChange={handleChangeUser}
                                styles={{
                                    control: (base, state) => ({
                                        ...base,
                                        marginTop: 12,
                                        borderRadius: 8,
                                        minHeight: 40,
                                        boxShadow: 'none'
                                    }),
                                    singleValue: (base) => ({
                                        ...base,
                                        fontSize: '14px',
                                        fontWeight: '400',
                                        color: '#333333',
                                    }),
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
