import React, { useCallback, useEffect } from 'react';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import useStyles from './styles';
import {
    Box,
    Divider,
    Grid,
    Collapse,
    LinearProgress,
    TextField,
    Checkbox,
    FormControlLabel,
    Input,
} from '@material-ui/core';
import {
    BoxHeader,
    PageComponent,
    SelectFieldDefault,
    ButtonActions,
    ButtonSubmit,
    LoadingHelper,
    UploadFileHelper,
    ListTaskComponent,
    TextFieldDefault,
} from '@helpers/index';
import { useForm, useFieldArray } from 'react-hook-form';
import Fields from './fieldArrays';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import {
    listDefaultImpact,
    listDefaultUrgency,
    listDefaultSecurity,
    modelSearch,
} from '@constants/defaultValue';
import { getModelName } from '@constants/shared';
import * as _ from 'lodash';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { connect, useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import { getTemplate } from '@commons/storage';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { convertProperty } from '@commons/utils';

const ProfileFile = (props) => {
    const classes = useStyles();
    const {
        onClickSave,
        listService,
        onChangeService,
        listTheme,
        dataItem,
        listReason,
        handleGetSubTask,
        handleChangeFile,
        handleChangeUrgency,
        isUrgency,
        paramsForm,
        dataSubTask,
        dataClone,
        isLoading,
        listCategory,
        onChangeTheme,
        listFundCenter,
        listDepartment,
        listAttribute,
        handleChangeBudgetLines,
        listUserDepartment,
        handleChangePartnerDepartment,
        handleCloneWork,
        listUrgencyConfig,
        listImpactConfig,
        listCommitment,
        dataDefault,
        onChangeCategory,
    } = props;

    // console.log('dataItem, ', dataItem);

    const statusWork = useSelector((state) => state.work.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    const [isBudget, setIsBudget] = React.useState(false);
    const [isAssigned, setIsAssigned] = React.useState(false);
    const [isSearching, setIsSearching] = React.useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);

    const [isLevelPass, setIsLevelPass] = React.useState(false);
    const history = useHistory();
    const loadingWork = statusWork.isLoading;

    const handleIsLevelPass = (e) => {
        setValue('isLevelPass', !isLevelPass);
        setIsLevelPass(!isLevelPass);
    };

    const handleBudget = (e) => {
        setValue('isBudget', !isBudget);
        setIsBudget(!isBudget);
    };
    const handleAssign = (e) => {
        setValue('isAssigned', !isAssigned);
        setIsAssigned(!isAssigned);
    };

    const handleClickPartnerDeparment = (data) => {
        setValue('s_user_id', null);
        handleChangePartnerDepartment(data);
    };

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };
    const [open, setOpen] = React.useState(false);
    const handleClickOpen = () => {
        handleGetSubTask(getValues());
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };
    useEffect(() => {
        setValue('isBudget', false);
        setValue('isLevelPass', false);
        setValue('isAssigned', false);
        setValue('isSaveTemplate', false);
    }, []);
    const listConvertConfig = !_.isEmpty(listService)
        ? listService.map((item) => ({
              id: item.id,
              value: item.id,
              label: `${item.name}`,
          }))
        : [];
    const listConvertTheme = !_.isEmpty(listTheme)
        ? listTheme.map((item) => ({
              id: item.id,
              value: item.id,
              label: `${item.name}`,
          }))
        : [];
    const listConvertCategory = !_.isEmpty(listCategory)
        ? listCategory.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertFundCenter = !_.isEmpty(listFundCenter)
        ? listFundCenter.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertDataSearchFund =
        !_.isEmpty(dataSearch) && statusSearch.iSearchFund
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConvertFundCenter;

    const listConverCommitment = !_.isEmpty(listCommitment)
        ? listCommitment.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertDataSearchCommitment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCommitment
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConverCommitment;

    const listConverDepartment = !_.isEmpty(listDepartment)
        ? listDepartment.map((item) => ({
              id: item.id,
              value: item.id,
              label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
              description: item?.name_grand_parent
                  ? `${item?.name_parent} (${item?.name_grand_parent})`
                  : `${item?.name_parent}`,
          }))
        : [];
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
                  description: item?.name_grand_parent
                      ? `${item?.name_parent} (${item?.name_grand_parent})`
                      : `${item?.name_parent}`,
              }))
            : listConverDepartment;

    const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
        ? listUserDepartment.map((item) => ({
              id: item.id,
              value: item.id,
              label: `${item?.name}`,
              detail: item,
          }))
        : [];

    const listConvertDataSearchPersonnelSUser =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `${item.name}`,
                  detail: item,
              }))
            : listConvertUserDepartment;
    const converListReason = !_.isEmpty(listReason)
        ? listReason.map((item) => ({
              id: item.id,
              value: item.id,
              label: `${item.name}`,
          }))
        : [];

    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `${item.name}`,
              }))
            : listConvertConfig;

    const listConvertDataSearchTheme =
        !_.isEmpty(dataSearch) && statusSearch.iSearchTheme
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `${item.name}`,
              }))
            : listConvertTheme;

    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConvertCategory;

    const listTemplate = getTemplate('cms') || [];

    const dataOptions = _.isEmpty(listTemplate)
        ? []
        : listTemplate.map((temp) => {
              const newTemp = {
                  id: temp.value,
                  text: temp.label,
                  icon: folderBoldIcon,
              };
              return newTemp;
          });

    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        register,
        reset,
        methods,
        getValues,
        setValue,
        clearErrors,
        setError,
    } = useForm({
        resolver: yupResolver(validate),
    });

    useEffect(() => {
        reset(dataItem);
    }, []);

    const { isCreateWork } = statusWork;
    useEffect(() => {
        if (!isLoading && isCreateWork) {
            reset(dataDefault);
        }
    }, [statusWork]);

    useEffect(() => {
        setValue('attributes', listAttribute);
    }, [listAttribute]);

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) {
            reset(dataClone);
            setIsBudget(!_.isEmpty(dataClone?.budget_lines[0].fund_center_id));
            setValue('isBudget', !_.isEmpty(dataClone?.budget_lines[0].fund_center_id));
            setIsLevelPass(dataClone.allow_level_pass);
            setValue('isLevelPass', dataClone.allow_level_pass);
            setIsAssigned(!_.isEmpty(dataClone?.s_user_id?.label));
            setValue('isAssigned', !_.isEmpty(dataClone?.s_user_id?.label));
        }
    }, [dataClone]);

    const watch_budget_lines = watch('budget_lines');
    const handleChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        onChangeService(data);
    };
    const handleChangeTheme = (data) => {
        setValue('category_id', '');
        onChangeTheme(data);
    };

    const handleClickSUserId = (data) => {
        const findUser = listConvertDataSearchPersonnelSUser.find(
            (u) => String(u?.id) === String(data.id)
        );
        if (
            findUser?.detail &&
            String(findUser?.detail?.department_id) !==
                String(getValues('partner_department_id')?.id)
        ) {
            const departmentUser = findUser?.detail;
            setValue('partner_department_id', {
                id: departmentUser.department_id,
                value: departmentUser.department_id,
                label: (
                    <>
                        <div>{departmentUser.department_name}</div>
                        {departmentUser.name_parent && (
                            <div style={{ color: '#a29d9d' }}>{departmentUser.name_parent}</div>
                        )}
                    </>
                ),
            });
        }
    };

    const handleOnChangeText = (fielName, content, contentLengt) => {
        setValue('request_text', content);
        if (_.isEmpty(String(content)) || contentLengt > 8000) {
            setError('request_text', {
                type: 'manual',
                message: 'Hãy nhập mô tả công việc và không quá 8000 kí tự',
            });
        } else {
            clearErrors('request_text');
        }
    };

    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'cms',
    };
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);
    const onChangeSearch = (params) => {
        const selected = getValues(params.fieldName);
        if (
            !_.isEmpty(String(params.inputValue)) &&
            !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
        ) {
            setIsSearching(true);
            let filterSearch = {
                ...paramsSearch,
                modelName: getModelName(params.fieldName),
                key_word: _.trim(params?.inputValue),
            };
            setParamsSearch({ ...filterSearch });
            if (params.fieldName === 'type_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_service: Number(getValues('service_id').value),
                });
            }
            if (params.fieldName === 'category_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_type: Number(getValues('type_id').value),
                });
            }
            setSearchKey(_.trim(String(params.inputValue)));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            dispatch(searchActions.resetSearch());
        }
    };
    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);

    useEffect(() => {
        if (
            !_.isEmpty(listConvertDataSearchCategory) &&
            listConvertDataSearchCategory.length === 1
        ) {
            if (
                String(listConvertDataSearchCategory[0].value) !==
                String(getValues('category_id')?.value)
            ) {
                setValue('category_id', listConvertDataSearchCategory[0]);
            }
        }
    }, [listConvertDataSearchCategory]);

    return (
        <PageComponent showAll onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper onCloseDialog={handleClose} openDialog={loadingWork || isLoading} />
            <Box className={classes.containerBox}>
                <ListTaskComponent // danh sach tac vu
                    onCloseDialog={handleClose}
                    openDialog={open}
                    listTask={dataSubTask}
                />
                <Box>
                    <BoxHeader
                        eleType='linkPopOver'
                        eleTitle='Tạo mới hồ sơ'
                        eleLeft='Danh sách template'
                        noPaddingHorizontal
                        dataOptions={dataOptions}
                        onCLickLink={handleCloneWork} // todo clone
                    />
                </Box>
                <Grid item container className={classes.listBoxFirst}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                register={register}
                                isNoLabel
                                placeholder='Chọn nhóm chức năng'
                                handleChange={handleChangeService}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                control={control}
                                dataOption={isSearching ? [] : listConvertDataSearchService}
                                label='Nhóm chức năng'
                                name='service_id'
                                error={_.get(errors, 'service_id', '')}
                            />
                        </Box>
                    </Grid>
                    <Grid md={8} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                isNoLabel
                                placeholder='Chọn chủ đề'
                                handleChange={handleChangeTheme}
                                control={control}
                                readOnly={getValues('service_id')?.value ? false : true}
                                dataOption={isSearching ? [] : listConvertDataSearchTheme}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                label='Chủ đề'
                                name='type_id'
                                error={_.get(errors, 'type_id', '')}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                isNoLabel
                                placeholder='Chọn loại công việc'
                                control={control}
                                readOnly={getValues('type_id')?.value ? false : true}
                                handleChange={onChangeCategory}
                                onChangeSearch={_.debounce(onChangeSearch, 200)}
                                isSearching={isSearching}
                                dataOption={isSearching ? [] : listConvertDataSearchCategory}
                                label='Loại công việc'
                                name='category_id'
                                error={_.get(errors, 'category_id', '')}
                            />
                        </Box>
                    </Grid>
                    <Grid md={8} xs={12}>
                        {/* Field array thuoc tinh */}
                        <Box>
                            <Collapse in={!_.isEmpty(getValues('attributes'))} timeout={800}>
                                <Fields
                                    style={{ marginTop: '0px !important' }}
                                    listConverCommitment={listConverCommitment}
                                    listConvertFundCenter={listConvertFundCenter}
                                    fieldsName='attributes'
                                    {...{
                                        control,
                                        register,
                                        dataItem,
                                        getValues,
                                        setValue,
                                        errors,
                                        reset,
                                    }}
                                />
                            </Collapse>
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box style={{ marginTop: 22, display: 'flex' }}>
                            <FormControlLabel
                                className={classes.checkedCustom}
                                onClick={(e) => handleAssign(e)}
                                checked={isAssigned}
                                name='isAssigned'
                                control={
                                    <Checkbox
                                        icon={<img src={borderCheckBox} alt='' />}
                                        checkedIcon={<img src={iconChecked} alt='' />}
                                    />
                                }
                                label='Trình hộ'
                            />
                        </Box>

                        {/* Field array bo sung ngan sach */}
                        <Collapse in={isAssigned} timeout={800}>
                            <Box style={{ marginTop: 22 }}>
                                <Grid item container>
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                isNoLabel
                                                handleChange={handleClickPartnerDeparment}
                                                control={control}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                isSearching={isSearching}
                                                dataOption={
                                                    isSearching
                                                        ? []
                                                        : listConvertDataSearchDepartment
                                                }
                                                label='Phòng ban chủ trì'
                                                placeholder='Phòng ban chủ trì'
                                                name='partner_department_id'
                                                error={_.get(errors, 'partner_department_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                isNoLabel
                                                control={control}
                                                handleChange={handleClickSUserId}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                isSearching={isSearching}
                                                dataOption={
                                                    isSearching
                                                        ? []
                                                        : listConvertDataSearchPersonnelSUser
                                                }
                                                label='Người chủ trì'
                                                placeholder='Người chủ trì'
                                                name='s_user_id'
                                                error={_.get(errors, 's_user_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Collapse>
                    </Grid>
                </Grid>

                <Box className={classes.boxSecond}>
                    <Grid item container>
                        <Grid md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <TextFieldDefault
                                    require
                                    requireSignal
                                    isNoLabel
                                    title='Tiêu đề'
                                    placeholder='Tiêu đề'
                                    control={control}
                                    name='name_request'
                                    error={_.get(errors, 'name_request', '')}
                                />
                            </Box>
                        </Grid>
                        <Grid md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <TinyMCEFieldCustom
                                    require
                                    requireSignal
                                    handleOnChange={handleOnChangeText}
                                    title='Mô tả công việc'
                                    placeholder='Mô tả công việc'
                                    control={control}
                                    defaultValue={_.get(dataClone, 'request_text', '')}
                                    multiline
                                    rows={3}
                                    name='request_text'
                                    error={_.get(errors, 'request_text', '')}
                                />
                                {/* <TextFieldDefault 
                                    require
                                    requireSignal
                                    isNoLabel
                                    title ='Mô tả công việc'
                                    placeholder='Mô tả công việc'
                                    control={control}
                                    multiline
                                    rows={3}
                                    name='request_text'
                                    error={_.get(errors, 'request_text', '')}
                                /> */}
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
                <Box style={{ marginTop: 20 }}>
                    <UploadFileHelper
                        gridCustomMD={12}
                        handleChangeFile={handleChangeFile}
                        createSuccess={isCreateWork}
                    />
                </Box>

                <Box style={{ marginTop: 20 }}>
                    <Grid item container>
                        <Grid md={6} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                    require
                                    isNoLabel
                                    placeholder='Chọn mức độ ưu tiên'
                                    handleChange={handleChangeUrgency}
                                    control={control}
                                    defaultValue={'1'}
                                    dataOption={convertProperty(listUrgencyConfig, 'urgency')}
                                    label='Mức độ ưu tiên'
                                    name='default_urgency'
                                    error={_.get(errors, 'default_urgency', '')}
                                />
                            </Box>
                        </Grid>
                        {/* <Grid md={4} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                    isNoLabel
                                    placeholder='Chọn mức độ bảo mật'
                                    // handleChange={handleChange}
                                    control={control}
                                    defaultValue={'not_security'}
                                    dataOption={listDefaultSecurity}
                                    label='Mức độ bảo mật'
                                    name='security_level'
                                    error={_.get(errors, 'security_level', '')}

                                />
                            </Box>
                        </Grid> */}
                        <Grid md={6} xs={12}>
                            <Box className={classes.boxMargin}>
                                <SelectFieldDefault
                                    require
                                    isNoLabel
                                    placeholder='Chọn mức độ quan trọng'
                                    // handleChange={handleChange}
                                    control={control}
                                    defaultValue={'1'}
                                    dataOption={convertProperty(listImpactConfig, 'impact')}
                                    label='Mức độ quan trọng'
                                    name='default_impact'
                                    error={_.get(errors, 'default_impact', '')}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
                <Collapse in={isUrgency} timeout={800}>
                    <Box style={{ marginTop: 22 }}>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            onClick={(e) => handleIsLevelPass()}
                            checked={isLevelPass}
                            control={
                                <Checkbox
                                    name='isLevelPass'
                                    icon={<img src={borderCheckBox} alt='' />}
                                    checkedIcon={<img src={iconChecked} alt='' />}
                                />
                            }
                            label='Vượt cấp'
                        />
                    </Box>
                    <Box style={{ marginTop: 30 }}>
                        <Grid item container>
                            <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        isNoLabel
                                        placeholder='Lý do khẩn'
                                        control={control}
                                        dataOption={converListReason}
                                        label='Lý do khẩn'
                                        name='reason_id'
                                        error={_.get(errors, 'reason_id', '')}
                                    />
                                </Box>
                            </Grid>
                            <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <TextFieldDefault
                                        isNoLabel
                                        title='Ghi chú'
                                        control={control}
                                        name='note'
                                        placeholder='Ghi chú'
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Collapse>

                {/*  */}
                <Box style={{ marginTop: 22, display: 'flex' }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        onClick={(e) => handleBudget(e)}
                        checked={isBudget}
                        name='isBudget'
                        control={
                            <Checkbox
                                icon={<img src={borderCheckBox} alt='' />}
                                checkedIcon={<img src={iconChecked} alt='' />}
                            />
                        }
                        label='Bổ sung ngân sách'
                    />
                </Box>

                {/* Field array bo sung ngan sach */}
                <Collapse in={isBudget} timeout={800}>
                    <Box style={{ marginTop: 30 }}>
                        <Grid item container>
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxInput}>
                                    <TextFieldDefault
                                        isNoLabel
                                        title='Nội dung trình ngân sách(50 ký tự, đồng bộ SAP)'
                                        placeholder='Nội dung trình ngân sách ( 50 ký tự, đồng bộ SAP)'
                                        control={control}
                                        name='short_name'
                                        error={_.get(errors, 'short_name', '')}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                    <Fields
                        listConvertDataSearchFund={listConvertDataSearchFund}
                        listConvertDataSearchCommitment={listConvertDataSearchCommitment}
                        fieldsName='budget_lines'
                        watch_budget_lines={watch_budget_lines}
                        isSearching={isSearching}
                        listConvertDataSearchDepartment={listConvertDataSearchDepartment}
                        onChangeSearch={onChangeSearch}
                        {...{ control, register, dataItem, getValues, setValue, errors }}
                    />
                    <Box style={{ marginTop: 22 }}>
                        <Grid item container>
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <NumericInputField
                                        isNoLabel
                                        title='Tổng giá ngân sách'
                                        control={control}
                                        type='number'
                                        placeholder='Tổng giá ngân sách'
                                        readOnly
                                        name='total_budget'
                                        isInteger
                                        decimalPlaces={0}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Collapse>

                {/*  */}

                {/*  */}
                <Box style={{ marginTop: '22px' }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        control={
                            <Checkbox
                                icon={<img src={borderCheckBox} alt='' />}
                                onClick={(e) => handleSaveTemplate(e)}
                                checked={isSaveTemplate}
                                checkedIcon={<img src={iconChecked} alt='' />}
                            />
                        }
                        label='Lưu lại làm biểu mẫu'
                    />
                </Box>
                <Box
                    style={{
                        marginTop: 32,
                        textAlign: 'center',
                        height: 40,
                        display: 'flex',
                        justifyContent: 'center',
                    }}
                >
                    <Box className={classes.buttonLeft} onClick={handleClickOpen}>
                        <Box className={classes.titleButton}>Luồng xử lý</Box>
                    </Box>
                    <ButtonSubmit titleButton='Tạo mới' />
                </Box>
            </Box>
        </PageComponent>
    );
};

export default React.memo(ProfileFile);
