// created by vandao on 20/04/2022;
import React, { useEffect, useState } from 'react';
import { useLocation, withRouter } from 'react-router';
import { compose } from 'redux';
import PageComponent from '@helpers/PageComponent';
import HeaderSearch from './HeaderSearch';
import useStyles from './styles';
import ListContacts from './ListContacts';
import { useForm } from 'react-hook-form';
import { LoadingHelper } from '@helpers/';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { convertObjectValue } from '@constants/shared';
import { handleCommon } from './actions';
import * as settingCommonAction from '@actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';

const UserContacts = () => {
    const classes = useStyles();
    // state
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const [total, setTotal] = useState();
    const [typeView, setTypeView] = useState('grid'); //grid or list
    const dispatch = useDispatch();
    // constant
    const login = getUserInfoAruze()?.login;
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const { state } = location;
    // payload search
    let defaultFilter = {
        data: {
            login,
            params: {
                page: page,
                limit: rowsPerPage,
                filter_conditions: {
                    department_id: userInfo?.department_id,
                },
            },
        },
        value: {},
        key: 'hr.employee',
        method: 'get_contact_list',
    };
    const [dataFilter, setDataFilter] = useState(defaultFilter);

    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWG', path: PATH_ROUTE.homePage },
            { label: 'Danh bạ', path: PATH_ROUTE.userContacts }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    // prev save state field
    useEffect(() => {
        if (!_.isEmpty(state)) {
            if (typeof state.value === 'object') {
                Object.keys(state.value)?.length > 0 &&
                    Object.keys(state.value).forEach((item) => setValue(item, state?.value[item]));
            }
            setDataFilter(state);
            handlerApiCommon(state);
        }
    }, [state]);
    // form for search
    const {
        handleSubmit,
        control,
        getValues,
        formState: { errors },
        setError,
        watch,
        reset,
        setValue,
    } = useForm({
        defaultValues: {
            keyword: '',
            department_id: '',
            job_ids: '',
        },
    });
    const onClickSearch = (values) => {
        let data;
        const jobSelected = values?.job_ids?.length > 0 ? values?.job_ids.map(item => Number(item?.id || 0)) : undefined;
        const department_ids = values?.department_id?.length > 0 ? values?.department_id.map(item => Number(item?.id || 0)) : undefined;

        data = {
            ...values,
            keyword: values?.keyword.trim(),
            department_id: department_ids,
            job_ids: jobSelected,
        };
        let payload = { ...dataFilter };

        payload.value = handleRemoveEmptyValue(values);
        payload.data.params.filter_conditions = handleRemoveEmptyValue(data);
        payload.data.params.page = 1;
        setDataFilter(payload);
        handlerApiCommon(payload);
        setPage(1);
    };

    const handlerApiCommon = async (payload) => {
        setIsLoading(true);
        const response = await handleCommon(payload);
        if (response && response !== {}) {
            setData(response?.records);
            setTotal(response?.total_record);
            setIsLoading(false);
        } else {
            setIsLoading(false);
        }
    };
    const getUserContractsData = () => {
        handlerApiCommon(defaultFilter);
    };

    useEffect(() => {
        if (!state) {
            getUserContractsData();
        }
    }, []);

    const handleChangePage = async (e, value) => {
        setPage(value);
        let payload;
        payload = { ...dataFilter };
        payload.data.params.page = value;

        const response = await handleCommon(payload);
        if (response && response.records) {
            setData(prev => [...prev, ...response.records]);
            setTotal(response.total_record);
        }
    };
    const handleRemoveEmptyValue = (value) => {
        return _.pickBy(value, function (value, key) {
            return [undefined, null, 'null', 'undefined', ''].indexOf(value) === -1;
        });
    };
    const validEmail = (email) => {
        const regex = /^((?!\.)[\w\-_.]*[^.])(@\w+)(\.\w+(\.\w+)?[^.\W])$/;
        return regex.test(email);
    };

    const handleClickSearchWithKey = (key, value) => {
        let valueSearch;
        if (typeof value === 'object') {
            valueSearch = convertObjectValue(value, true);
        } else {
            valueSearch = value;
        }
        // set value for field
        setValue(key, valueSearch);
        // get data search
        const data = handlerValueSearchKey(key, value);
        //
        handlerApiCommon(data);
    };
    // sử lí dữ liệu TH click and search
    const handlerValueSearchKey = (key, value) => {
        let payload = { ...dataFilter };
        let data;
        let values;

        data = {
            ...payload.data.params.filter_conditions,
            [key]: typeof value === 'object' ? value.id : value ? value : '',
        };

        values = {
            ...payload.value,
            [key]: value,
        };
        payload.value = handleRemoveEmptyValue(values);

        payload.data.params.filter_conditions = handleRemoveEmptyValue(data);
        payload.data.params.page = 1;
        setDataFilter(payload);
        return payload;
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                event.preventDefault();
                handleSubmit(onClickSearch(getValues()));
            }
        };
        document.addEventListener('keypress', listener);
        return () => {
            document.removeEventListener('keypress', listener);
        };
    }, []);
    return (
        <PageComponent showAll onClickSave={onClickSearch} handleSubmit={handleSubmit}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <div className={classes.main}>
                <h2 className={classes.contactTitle}>Danh bạ của bạn</h2>
                <HeaderSearch
                    control={control}
                    errors={errors}
                    dataFilter={dataFilter}
                    setDataFilter={setDataFilter}
                    handlerApiCommon={handlerApiCommon}
                    reset={reset}
                    setValue={setValue}
                    typeView={typeView}
                    setTypeView={setTypeView}
                    watch={watch}
                />
                <ListContacts
                    dataShow={data}
                    watch={watch}
                    page={page}
                    handleChangePage={handleChangePage}
                    totalRecord={total}
                    dataFilter={dataFilter}
                    typeView={typeView}
                />
            </div>
        </PageComponent>
    );
};

export default compose(withRouter)(UserContacts);
