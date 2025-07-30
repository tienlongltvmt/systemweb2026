import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import ButtonBase from '../../MasterData/ButtonBase';
import ButtonSearch from '../../MasterData/ButtonSearch';
import HeaderSearch from './HeaderSearch';
import ModifyBusinessOwner, { dataOptionsBo } from './ModifyBusinessOwner';
import columns from './columns';
import { getAllUserInfo, getSystemOwner } from './service';
import useStyles from './styles';

const ListBo = () => {
    const modifyRef = useRef();
    const classes = useStyles();
    const refParams = useRef({
        page: 1,
        limit: 20,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [dataRow, setDataRow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [userInfoPermission, setUserInfoPermission] = useState(undefined);

    const { handleSubmit, control } = useForm({ defaultValues: { status: dataOptionsBo[0] } });

    const fetchData = async (payload = {}) => {
        setIsLoading(true);
        const res = await getSystemOwner(payload);
        if (res?.status === 200 && res?.data?.items) {
            setDataRow(res?.data?.items ?? []);
            setTotalRecord(res?.data?.pagination?.totalItems ?? 0);
            setIsLoading(false);
        } else {
            toastFail('lấy danh sách chủ sở hữu hệ thống CNTT thất bại');
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData(refParams.current);
        getUserInfoPermission({
            login: getUserInfoAruze().login,
        });
    }, []);

    const onChangePage = ({ limit, page }) => {
        const newParams = {
            ...refParams.current,
            limit,
            page,
        };
        refParams.current = newParams;
        setPage(page);
        setLimit(limit);
        fetchData(newParams);
    };

    const onSearch = (values) => {
        const newParams = {
            ...refParams.current,
            ...values,
            status: values?.status?.value,
            unitCode: values?.unitCode?.value,
            ownerCode: values?.ownerCode?.value,
            code: values?.code?.value,
            page: 1,
        };
        refParams.current = newParams;
        fetchData(newParams);
    };

    const onRefresh = (data) => {
        if (data?.id) {
            return fetchData(refParams.current);
        }
        const newParams = {
            ...refParams.current,
            page: 1,
        };
        refParams.current = newParams;
        fetchData(newParams);
    };
    const getUserInfoPermission = async (payload) => {
        const res = await getAllUserInfo(payload);
        if (res?.status === 200 && res?.data) {
            setUserInfoPermission(res?.data);
        } else {
            toastFail('Lấy thông tin phân quyền thất bại');
        }
    };

    const allowUpdateInfo = useMemo(() => {
        return userInfoPermission?.departmentRoles?.some((i) => {
            return i?.roles.some((role) => {
                return role.permissions.find((i) => i.code === 'CRMS_UPDATE_INFO');
            });
        });
    }, [userInfoPermission]);
    return (
        <>
            <PageComponent
                showHeader={true}
                headerTitle='Danh sách chủ sở hữu hệ thống CNTT'
                showFilter={true}
                showFooter={true}
                showGroupButtonAction={true}
                filter={<HeaderSearch control={control} />}
                groupButtonAction={
                    <div className={classes.groupAction}>
                        <ButtonSearch
                            onClick={handleSubmit && handleSubmit(onSearch)}
                            title='Tìm kiếm'
                            style={{ width: 'fit-content' }}
                        />
                        {allowUpdateInfo && (
                            <ButtonBase
                                title='Tạo mới'
                                onClick={() => modifyRef.current?.onOpen()}
                            />
                        )}
                    </div>
                }
                footer={
                    <CustomizePagination
                        total={totalRecord}
                        onChange={onChangePage}
                        page={page}
                        limit={limit}
                    />
                }
                handleSubmit={handleSubmit}
                onClickSave={onSearch}
            >
                <CustomizedTable
                    columns={columns(allowUpdateInfo)}
                    dataSource={dataRow}
                    isLoading={isLoading}
                    handleClickActionHover={(row, type) => modifyRef.current?.onOpen(row, type)}
                />
            </PageComponent>
            <ModifyBusinessOwner ref={modifyRef} onRefresh={onRefresh} />
        </>
    );
};

export default ListBo;
