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
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import * as _ from 'lodash';
import { convertObjectValue } from '@constants/shared';
import { Paper } from '@material-ui/core';
import { handleCommon } from './actions';

const UserContacts = () => {
    const classes = useStyles();
    // state
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const [total, setTotal] = useState();
    const [typeView, setTypeView] = useState('grid'); //grid or list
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
    //
    // useEffect(() => {
    //     if(userInfo){
    //         setValue('department_id',{
    //             id:userInfo?.department_id,
    //             label:userInfo?.department_code && userInfo?.department_name ? `[${userInfo?.department_code}]-${userInfo?.department_name}` : userInfo?.department_name,
    //             value:userInfo?.department_id,
    //         })
    //         // setValue('department_id',userInfo?.department_id)
    //     }
    // },[])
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
        reset,
        setValue,
    } = useForm({
        defaultValues: {
            name_email_code: '',
            department_id: '',
            job_title: '',
        },
    });

    const onClickSearch = (values) => {
        let data;
        data = {
            ...values,
            department_id: values?.department_id ? values?.department_id?.id : '',
        };
        let payload = { ...dataFilter };

        payload.value = handleRemoveEmptyValue(values);
        payload.data.params.filter_conditions = handleRemoveEmptyValue(data);
        payload.data.params.page = 1;
        setDataFilter(payload);
        handlerApiCommon(payload);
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
        // const values = await handleRemoveEmptyValue(getValues());
        let payload;
        payload = { ...dataFilter };
        // payload.data.params.filter_conditions = values;
        payload.data.params.page = value;
        handlerApiCommon(payload);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value), 9);
        setPage(1);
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
                />
                <ListContacts
                    dataShow={data}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    handleChangeRowsPerPage={handleChangeRowsPerPage}
                    handleChangePage={handleChangePage}
                    totalRecord={total}
                    handleClickSearch={handleClickSearchWithKey}
                    dataFilter={dataFilter}
                    typeView={typeView}
                />
            </div>
        </PageComponent>
    );
};

export default compose(withRouter)(UserContacts);
