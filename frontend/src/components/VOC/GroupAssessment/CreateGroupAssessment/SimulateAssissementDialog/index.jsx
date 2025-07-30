import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useMemo, useState } from 'react';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import useStyles from './styles';
import CustomizedTable from '@commons/CustomizedTable';
import icons from '@assets/icon';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import AutoSelect from '@commons/AutoSelect';
import { toastSuccess } from '@commons/utils';
import { useTranslation } from 'react-i18next';

const columnDepartment = [
    {
        id: 2,
        title: 'don_vi_danh_gia',
        key: 'department',
        styleHead: { width: '25%' },
        minWidth: 100,
        render: (row) => {
            return (
                <>
                    <Typography style={{ color: '#343434', fontWeight: 700, fontSize: '14px' }}>
                        {row?.department ? row?.department : ''}
                    </Typography>
                    <Typography style={{ color: '#343434', fontWeight: 500, fontSize: '12px' }}>
                        {row?.department ? `[${row?.descriptionDepartment}]` : ''}
                    </Typography>
                </>
            );
        },
    },
    {
        id: 3,
        title: 'don_vi_duoc_danh_gia',
        key: 'name',
        styleHead: { width: '25%' },
        minWidth: 120,
        render: (row) => {
            return (
                <>
                    <Typography style={{ color: '#343434', fontWeight: 600, fontSize: '14px' }}>
                        {row?.name ? row?.name : ''}
                    </Typography>
                    <Typography style={{ color: '#343434', fontWeight: 400, fontSize: '12px' }}>
                        {row?.name ? `[${row?.descriptionTargetDepartment}]` : ''}
                    </Typography>
                </>
            );
        },
    },
    {
        id: 4,
        title: 'phieu_chinh',
        key: 'important',
        styleHead: { width: '30%' },
        minWidth: 250,
        render: (row, handleChangeSelect) => {
            const handleChangeSelectImportantVoter = (item) => {
                handleChangeSelect(row, 'importantVoter', item);
            };
            const onChangeSearch = () => {};
            return (
                <>
                    {!row.department ? (
                        <Box
                            style={{
                                minWidth: 200,
                                marginTop: '5px',
                                marginBottom: '5px',
                            }}
                        >
                            <AutoSelect
                                dataOption={row.datationOptionImportantVoter || []}
                                listSelected={row.listSelectImportantVoter || []}
                                setListSelected={handleChangeSelectImportantVoter}
                                placeholder="Chọn đại cử tri"
                                // multiple={false}
                                handleChangeSearch={_.debounce(onChangeSearch, 1000)}
                            />
                        </Box>
                    ) : (
                        <></>
                    )}
                </>
            );
        },
    },
    {
        id: 5,
        title: 'phieu_thanh_phan',
        minWidth: 250,
        styleHead: { width: '30%' },
        render: (row, handleChangeSelect) => {
            const handleChangeSelectVoter = (item) => {
                handleChangeSelect(row, 'voter', item);
            };
            const onChangeSearch = () => {};
            return (
                <>
                    {!row.department ? (
                        <Box style={{ minWidth: 200 }}>
                            <AutoSelect
                                dataOption={row.dataOptionVoter || []}
                                listSelected={row.listSelectVoter || []}
                                setListSelected={handleChangeSelectVoter}
                                placeholder="Chọn cử tri"
                                handleChangeSearch={_.debounce(onChangeSearch, 1000)}
                            />
                        </Box>
                    ) : (
                        <></>
                    )}
                </>
            );
        },
    },
];

const columnTargetDepartment = [
    {
        id: 2,
        title: 'don_vi_duoc_danh_gia',
        key: 'targetDepartment',
        styleHead: { width: '30%' },
        minWidth: 50,
        render: (row) => {
            return (
                <>
                    <Typography style={{ color: '#343434', fontWeight: 700, fontSize: '14px' }}>
                        {row?.targetDepartment ? row?.targetDepartment : ''}
                    </Typography>
                    <Typography style={{ color: '#343434', fontWeight: 500, fontSize: '12px' }}>
                        {row?.targetDepartment ? `[${row?.desciptionTarget}]` : ''}
                    </Typography>
                </>
            );
        },
    },
    {
        id: 3,
        title: 'don_vi_danh_gia',
        key: 'name',
        minWidth: 100,
        render: (row) => {
            return (
                <>
                    <Typography style={{ color: '#343434', fontWeight: 600, fontSize: '14px' }}>
                        {row?.name ? row?.name : ''}
                    </Typography>
                    <Typography style={{ color: '#343434', fontWeight: 400, fontSize: '12px' }}>
                        {row?.name ? `[${row?.desciptionName}]` : ''}
                    </Typography>
                </>
            );
        },
    },
];

const SimulateAssessementDialog = (props) => {
    const { openDialog, closeDialog, control, id } = props;
    const { t } = useTranslation();

    const classes = useStyles();
    const Content = () => {
        const [isloading, setIsloading] = useState(false);
        const [dataOrigin, setDataOrigin] = useState();
        const [checkGroup, setCheckGroup] = useState('department');
        const userInfo = getUserInfoAruze();
        const [dataSourceDepartment, setDataSourceDepartment] = useState([]);
        const [dataSourceTargetDepartment, setDataSourceTargetDepartment] = useState([]);
        const handleAction = () => {
            closeDialog();
            const paramSave = {
                data: {
                    login: userInfo.login,
                    params: {
                        group_id: +id,
                        data: dataOrigin.map((val) => ({
                            id: val.id,
                            allow: val.allow ? true : false,
                        })),
                    },
                },
                key: 'voc.ass_group',
                method: 'save_assessment_assignments',
            };
            commonApi(paramSave)
                .then((res) => {
                    if (res?.data?.result?.RESULT === 'SUCCESS') {
                        toastSuccess(res?.data?.result?.DATA || t('luu_mo_phong_thanh_cong'));
                    }
                })
                .finally(() => {});
        };

        const convertData = (data) => {
            const arrays = data.map((val) => {
                const tmp = {
                    id: val.employee_id.id,
                    value: val.employee_id.id,
                    label: val.employee_id.name,
                    allow: val.allow,
                    level: val.level.value,
                    id_record: val?.id,
                };
                return tmp;
            });
            return arrays;
        };

        const handleChangeSelect = (data, type, items) => {
            if (type === 'importantVoter') {
                const arrs = [...dataSourceDepartment];
                const index = arrs.findIndex((val) => val.id === data.id);
                if (index !== -1) {
                    const arrays = [...dataOrigin];
                    arrs[index].listSelectImportantVoter = items;
                    // Tìm trong data orign có phong ban đánh giá và phòng ban được đánh giá trùng với data, nếu không tìm thấy là fase tìm thấy là true
                    const arrNotSelects = arrs[index].datationOptionImportantVoter.filter(
                        (val) => !items.find((item) => item?.id === val?.id)
                    );
                    for (let i = 0; i < arrays?.length; i++) {
                        const arrItem = arrays[i];
                        const includeInSelected = items.find(
                            (val) => val?.id_record === arrItem?.id
                        );
                        const includeInNotSelected = arrNotSelects.find(
                            (val) => val?.id_record === arrItem?.id
                        );
                        if (includeInSelected || includeInNotSelected) {
                            if (includeInSelected) arrItem['allow'] = true;
                            if (includeInNotSelected) arrItem['allow'] = false;
                        }
                    }
                    setDataOrigin(arrays);
                    setDataSourceDepartment(arrs);
                }
            }
            if (type === 'voter') {
                const arrs = [...dataSourceDepartment];
                const index = arrs.findIndex((val) => val.id === data.id);
                if (index !== -1) {
                    const arrays = [...dataOrigin];
                    arrs[index].listSelectVoter = items;
                    // Tìm trong data orign có phong ban đánh giá và phòng ban được đánh giá trùng với data, nếu không tìm thấy là fase tìm thấy là true
                    const arrNotSelects = arrs[index].dataOptionVoter.filter(
                        (val) => !items.find((item) => item?.id === val?.id)
                    );
                    for (let i = 0; i < arrays?.length; i++) {
                        const arrItem = arrays[i];
                        const includeInSelected = items.find(
                            (val) => val?.id_record === arrItem?.id
                        );
                        const includeInNotSelected = arrNotSelects.find(
                            (val) => val?.id_record === arrItem?.id
                        );
                        if (includeInSelected || includeInNotSelected) {
                            if (includeInSelected) arrItem['allow'] = true;
                            if (includeInNotSelected) arrItem['allow'] = false;
                        }
                    }
                    setDataOrigin(arrays);

                    setDataSourceDepartment(arrs);
                }
            }
        };

        const handleClickDepartment = (data) => {
            setCheckGroup(data);
        };

        const handleData = (data) => {
            // Danh sách đại cử tri, có thêm thông tin đơn vị đánh giá, đơn vị được đánh giá
            const tmpImportant = data.filter((val) => val?.level?.value === '1');

            // Danh sách cử tri, có thêm thông tin đơn vị đánh giá, đơn vị được đánh giá
            const tmpNormal = data.filter((val) => val?.level?.value === '2');

            // Danh sách đơn vị đánh giá có cả group
            const first = data[0];
            const name = first?.response_department_id?.name;
            const descriptionDepartment = first?.response_department_id?.parent?.name;
            const arrs = [];
            let nameDepartment = name;
            let nameParentDepartment = descriptionDepartment;
            arrs.push({ department: nameDepartment, descriptionDepartment: nameParentDepartment });
            let filerListDuplicate = [];
            for (let i = 0; i < data?.length; i++) {
                const item = data[i];
                const listconvertImportantVoter = convertData(
                    tmpImportant.filter(
                        (val) =>
                            val?.target_department_id?.name === item?.target_department_id?.name &&
                            val.response_department_id.name === item?.response_department_id?.name
                    )
                );
                const listconvertVoter = convertData(
                    tmpNormal.filter(
                        (val) =>
                            val?.target_department_id?.name === item?.target_department_id?.name &&
                            val.response_department_id.name === item?.response_department_id?.name
                    )
                );
                if (item?.response_department_id?.name === nameDepartment) {
                    const tmp = {
                        name: item?.target_department_id?.name,
                        response_department: item?.response_department_id?.name,
                        datationOptionImportantVoter: listconvertImportantVoter,
                        listSelectImportantVoter: listconvertImportantVoter.filter(
                            (val) => val.allow
                        ),
                        listSelectVoter: listconvertVoter.filter((val) => val.allow),
                        dataOptionVoter: listconvertVoter,
                        id: item.id,
                        idResponeseDepartment: item?.response_department_id?.id,
                        idTargetDepartment: item?.target_department_id?.id,
                        level: item?.level?.value,
                        descriptionTargetDepartment: item?.target_department_id?.parent?.name,
                    };
                    if (
                        filerListDuplicate?.find(
                            (val) => val?.name === item?.target_department_id?.name
                        )
                    )
                        continue;
                    filerListDuplicate.push(tmp);
                    arrs.push(tmp);
                } else {
                    filerListDuplicate = [];
                    nameDepartment = item?.response_department_id?.name;
                    nameParentDepartment = item?.response_department_id?.parent?.name;
                    const tmp = {
                        name: item?.target_department_id?.name,
                        response_department: item?.response_department_id?.name,
                        datationOptionImportantVoter: listconvertImportantVoter,
                        listSelectImportantVoter: listconvertImportantVoter.filter(
                            (val) => val.allow
                        ),
                        listSelectVoter: listconvertVoter.filter((val) => val.allow),
                        dataOptionVoter: listconvertVoter,
                        id: item.id,
                        idResponeseDepartment: item?.response_department_id?.id,
                        idTargetDepartment: item?.target_department_id?.id,
                        level: item?.level?.value,
                        descriptionTargetDepartment: item?.target_department_id?.parent?.name,
                    };
                    arrs.push({
                        department: nameDepartment,
                        descriptionDepartment: nameParentDepartment,
                    });
                    if (
                        filerListDuplicate?.find(
                            (val) => val?.name === item?.target_department_id?.name
                        )
                    )
                        continue;
                    filerListDuplicate.push(tmp);
                    arrs.push(tmp);
                }
            }
            console.log(arrs);
            setDataSourceDepartment(arrs);
        };

        const handleDataTargetDepartment = (data) => {
            const listTarget = _.uniqBy(
                data.map((val) => val?.target_department_id),
                'id'
            );
            const arrs = [];
            for (let i = 0; i < listTarget?.length; i++) {
                arrs.push({
                    targetDepartment: listTarget[i].name,
                    desciptionTarget: listTarget[i]?.parent?.name,
                });
                let filerListDuplicate = [];
                for (let j = 0; j < data?.length; j++) {
                    const item = data[j];
                    if (item?.target_department_id?.name === listTarget[i]?.name) {
                        const tmp = {
                            name: item?.response_department_id?.name,
                            desciptionName: item?.response_department_id?.parent?.name,
                        };
                        if (
                            filerListDuplicate?.find(
                                (val) => val?.name === item?.response_department_id?.name
                            )
                        )
                            continue;
                        filerListDuplicate.push(tmp);
                        arrs.push(tmp);
                    }
                }
            }
            setDataSourceTargetDepartment(arrs);
        };

        const getDataSimulate = async () => {
            setIsloading(true);
            const paramSimulate = {
                data: {
                    login: userInfo.login,
                    params: {
                        group_id: +id,
                    },
                },
                key: 'voc.ass_group',
                method: 'get_assessment_assignments',
            };
            await commonApi(paramSimulate)
                .then((res) => {
                    const { data = {} } = res;
                    const { result = {} } = data;
                    const { DATA } = result;
                    if (res.status === 200 && result.RESULT === 'SUCCESS') {
                        const arrs = DATA.map((val) => {
                            const tmp = {
                                id: val.id,
                                allow: val.allow,
                                idResponeseDepartment: val?.response_department_id?.id,
                                idTargetDeparment: val?.target_department_id?.id,
                                employee_id: val?.employee_id?.id,
                                level: val?.level?.value,
                            };
                            return tmp;
                        });
                        setDataOrigin(arrs);
                        handleData(DATA);
                        handleDataTargetDepartment(DATA);
                    }
                })
                .finally(() => {
                    setIsloading(false);
                });
        };

        useEffect(() => {
            getDataSimulate();
        }, []);

        return (
            <>
                <Box width={'1100px'} height={'500px'} className={classes.root}>
                    <Grid container style={{ paddingTop: '10px' }}>
                        <Grid item md={6} xs={12}>
                            <Box
                                className={classes.boxDefault}
                                display={'flex'}
                                alignItems={'center'}
                                onClick={() => handleClickDepartment('department')}
                            >
                                {checkGroup === 'department' ? (
                                    <img
                                        src={icons.iconCheckedSimulateVoc}
                                        alt=""
                                        width={16}
                                        height={16}
                                    />
                                ) : (
                                    <img
                                        src={icons.iconSimulateVoc}
                                        alt=""
                                        width={16}
                                        height={16}
                                    />
                                )}
                                <Typography style={{ paddingLeft: '8px' }}>
                                    {t('nhom_theo_don_vi_danh_gia')}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item md={6} xs={12}>
                            <Box
                                className={classes.boxDefault}
                                display={'flex'}
                                alignItems={'center'}
                                onClick={() => handleClickDepartment('target_department')}
                            >
                                {checkGroup === 'target_department' ? (
                                    <img
                                        src={icons.iconCheckedSimulateVoc}
                                        alt=""
                                        width={16}
                                        height={16}
                                    />
                                ) : (
                                    <img
                                        src={icons.iconSimulateVoc}
                                        alt=""
                                        width={16}
                                        height={16}
                                    />
                                )}
                                <Typography style={{ paddingLeft: '8px' }}>
                                    {t('nhom_theo_don_vi_duoc_danh_gia')}
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                    {checkGroup === 'department' ? (
                        <CustomizedTable
                            columns={columnDepartment}
                            dataSource={dataSourceDepartment}
                            isLoading={isloading}
                            handleClickActionHover={handleChangeSelect}
                            isHasCheckbox={false}
                            height="450px"
                        />
                    ) : (
                        <CustomizedTable
                            columns={columnTargetDepartment}
                            dataSource={dataSourceTargetDepartment}
                            isLoading={isloading}
                            isHasCheckbox={false}
                            height="450px"
                        />
                    )}
                </Box>
                <Box display="flex" justifyContent="flex-end" padding={2} pb={0} mt={3}>
                    <ButtonContainer
                        onClick={closeDialog}
                        style={{
                            backgroundColor: '#D6D6D6',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            height: 36,
                        }}
                        title={t('huy_bo')}
                    ></ButtonContainer>
                    <ButtonContainer
                        onClick={handleAction}
                        style={{
                            backgroundColor: '#007FFF',
                            width: 90,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            marginLeft: 8,
                            height: 36,
                        }}
                        title={t('luu')}
                    ></ButtonContainer>
                </Box>
            </>
        );
    };
    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('ma_tran_danh_gia')}
            content={<Content />}
        />
    );
};

export default SimulateAssessementDialog;
