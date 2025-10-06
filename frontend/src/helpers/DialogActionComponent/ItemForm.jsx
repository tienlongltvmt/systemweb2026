import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import useStyles from './styles';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';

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
        maxLength = 500
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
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
        if (!_.isEmpty(listUser) && control._defaultValues.user_id) {
            const defaultUser = listUser.find(user => user.id === control._defaultValues.user_id.id);
            if (defaultUser) {
                setValue('user_id', defaultUser);
            }
        }
    }, [listUser]);

    useEffect(() => {
        if (!_.isEmpty(listDepartment) && control._defaultValues.assign_department) {
            const defaultDepartment = listDepartment.find(
                dept => dept.id === control._defaultValues.assign_department.id
            );
            if (defaultDepartment) {
                setValue('assign_department', defaultDepartment);
            }
        }
    }, [listDepartment]);

    useEffect(() => {
        if (control._defaultValues.user_id && !control._defaultValues.assign_department) {
            const userDepartments = listDepartmentByServiceId.filter(
                dept => dept.users?.includes(control._defaultValues.user_id.id)
            );
            setFilteredDepartments(userDepartments);
        } else if (control._defaultValues.assign_department && !control._defaultValues.user_id) {
            const departmentUsers = listUserAssign.filter(
                user => user.department_id === control._defaultValues.assign_department.id
            );
            setFilteredUsers(departmentUsers);
        }
    }, [control._defaultValues.user_id, control._defaultValues.assign_department]);

    return (
        <>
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
                            placeholder={placeholder ? placeholder : 'Nội dung'}
                            control={control}
                            name='reason_validate'
                            error={_.get(errors, 'reason_validate', '')}
                            handleOnChange={handleOnChangeTextArea}
                            rows={4}
                            maxRows={10}
                            multiline
                            maxLength={maxLength}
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
