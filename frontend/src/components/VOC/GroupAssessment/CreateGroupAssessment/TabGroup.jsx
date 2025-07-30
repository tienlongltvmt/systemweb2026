import { Box, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import useStyles, { styleBtn, styleBtnCoppy } from './styles';
import ButtonContainer from '@commons/Button/ButtonContainer';
import CustomizedTabs from '@commons/Tabs';
import IconEmojiRating from '@assets/IconEmojiRating';
import GroupRanking from './GroupRanking';
import GroupRating from './GroupRating';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertObjectValue } from '@constants/shared';
import {
    defaultValueRanking,
    defaultValueRating,
    getDefaultDataSelected,
    getSelectedIds,
} from './data';
import CoppyAssissementDialog from './CoppyAssissementRankingDialog';
import { useParams } from 'react-router';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { axiosBodyToAPI } from '@services/axiosServices';
import ResultRanking from './ResultRanking';
import { useTranslation } from 'react-i18next';

const TabGroup = (props) => {
    const { control, handleChangeValue, dataSubmit, valueTab, setValueTab, dataDetail, isDisable } =
        props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const labels = ['nhom_xep_hang', 'nhom_danh_gia'];
    const { t } = useTranslation();
    const labelRanking = ['thong_tin_nhom', 'ket_qua_xep_hang'];
    const [openDialog, setOpenDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [isLoadingTree, setIsLoadingTree] = useState(false);
    const [valueRankingTab, setValueRankingTab] = useState(0);
    const { id } = useParams();
    // data search tree view
    const [dataSearchTreeView, setDataSearchTreeView] = useState({});

    // lớp đánh giá
    const [listCategory, setListCategory] = useState([]);
    // org_level theo category
    const [orgLevelOption, setOrgLevelOption] = useState({});
    // tree view theo org_level
    const [treeView, setTreeView] = useState({});

    const [keySearchTree, setKeySearchTree] = useState({});
    // department
    const [valueTextSearchDepartment, setValueTextSearchDepartment] = useState('');

    const [department, setDepartment] = useState('');

    const [departments, setDepartments] = useState([]);

    const [departmentOrigins, setDepartmentOrigins] = useState([]);

    const [isSearching, setIsSearching] = useState(false);
    //
    const [selectedDefault, setSelectedDefault] = useState();

    //tab kết quả xếp hạn
    const [departmentRank, setDepartmentRank] = useState([]);
    const [departmentRanks, setDepartmentRanks] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    //Table
    const [dataSource, setDataSource] = useState([]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    const [totalDefault, setTotalDefault] = React.useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (selectedDefault?.ids) {
            const dom = document.getElementById(
                `tree-${selectedDefault?.ids[0]}-${selectedDefault?.position}-${
                    selectedDefault?.type ?? 'ranking'
                }`
            );
            if (dom) {
                dom.scrollIntoView();
            }
        }
    }, [selectedDefault]);

    const handleAddNewGroupRanking = () => {
        const domm = document.getElementById('group_ranking');
        domm.scrollTo({ top: 0, behavior: 'smooth' });
        if (Array.isArray(dataSubmit?.group_ranking) && dataSubmit?.group_ranking?.length > 0) {
            dataSubmit.group_ranking.unshift({
                category_id: null,
                code: '',
                name: '',
                org_department_id: null,
                department_ids: [],
            });
            handleChangeValue('group_ranking', dataSubmit.group_ranking);
        }
    };
    const handleAddNewGroupRating = () => {
        const domm = document.getElementById('group_rating');
        domm.scrollTo({ top: 0, behavior: 'smooth' });
        if (
            Array.isArray(dataSubmit?.group_assessment) &&
            dataSubmit?.group_assessment?.length > 0
        ) {
            dataSubmit.group_assessment.unshift({
                code: '',
                name: '',
                org_department_id: '',
                department_ids: [],
            });
            handleChangeValue('group_assessment', dataSubmit.group_assessment);
        }
    };

    const getListCategory = async (id) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                        period_id: +id,
                        keyword: null,
                    },
                },
            },
            key: 'voc.ass_category',
            method: 'get_list',
        };

        const response = await commonApi(payload);
        if (response.data.result.RESULT === 'SUCCESS') {
            const data = response.data.result.DATA.records;
            setListCategory(convertDataList(data));
            // const newGroupRanking =
            //     dataSubmit?.group_ranking?.length > 0
            //         ? dataSubmit?.group_ranking?.map((i) => {
            //               return {
            //                   ...i,
            //                   category_id: convertObjectValue(data[0]),
            //               };
            //           })
            //         : [];
            // handleChangeValue('group_ranking', newGroupRanking);
            // handleGetTreeView(id, newGroupRanking,convertObjectValue(data[0])?.id);
        } else {
            setListCategory([]);
        }
    };
    // chưa sử dụng đến
    useEffect(() => {
        // handleGetOrgLevel();
    }, []);

    useEffect(() => {
        if (dataSubmit.period_id) {
            getListCategory(dataSubmit?.period_id?.id, valueTab);
            handleGetTreeView(dataSubmit?.period_id?.id);
        }
    }, [dataSubmit.period_id]);
    useEffect(() => {
        if (treeView['default'] && dataDetail) {
            let position = 0;
            const ids = dataDetail.department_ids ?? [];
            const type = dataDetail?.group_type === 'ranking' ? 'ranking' : 'rating';
            const group =
                dataDetail?.group_type === 'ranking' ? 'group_ranking' : 'group_assessment';

            const listIdSelected = getListSelected(treeView['default'], ids);
            handleExpand(group, position, listIdSelected);
            handleScrollTo(listIdSelected, position, type);
        }
    }, [dataDetail, treeView]);

    const getListSelected = (tree, ids) => {
        const idEnable = getIdsEnable(tree, ids);

        const listIdSelected = [];

        getAutoSelectedIds(idEnable, listIdSelected, ids);

        return listIdSelected;
    };

    const handleExpand = (group, position, ids) => {
        const newData = dataSubmit[group]?.map((item, index) => {
            if (index === position) {
                return {
                    ...item,
                    checked: ids,
                };
            }
            return item;
        });
        handleChangeValue(group, newData);
    };

    const handleScrollTo = (ids, position, type) => {
        if (ids) {
            setSelectedDefault({
                ids,
                position,
                type,
            });
        }
    };
    const handleGetOrgLevel = async (value) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    page: 1,
                    limit: 20,
                    keyword: '',
                    category: value?.id ? String(value?.id) : null,
                },
            },
            key: 'hr.department',
            method: 'get_parent_departments_by_category',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataList(response?.data?.result?.DATA?.records);

            const current = { ...orgLevelOption };
            const name = value?.id ?? 'rating';
            current[name] = data;

            setOrgLevelOption(current);
        }
    };
    const handleGetTreeView = async (value, groupRanking, category_id) => {
        setIsLoadingTree(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    period_id: +value,
                    category_id: category_id ?? undefined,
                },
            },
            key: 'hr.department',
            method: 'get_subdepartment_tree',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = response?.data?.result?.DATA;
            const currentData = { ...treeView };
            // auto checked value in tree if enable and default true
            if (category_id) {
                currentData[category_id] = data;
                setTreeView(currentData);
                handleSelectedTree(data, groupRanking, category_id);
            } else {
                currentData.default = data;
                setTreeView(currentData);
            }
            setIsLoadingTree(false);
        } else {
            if (category_id) {
                currentData[category_id] = [];
                setTreeView(currentData);
            } else {
                currentData.default = [];
                setTreeView(currentData);
            }
            setIsLoadingTree(false);
        }
    };
    // mapping tree selected

    const handleSelectedTree = (data, groupRanking, category_id) => {
        const newTreeParent = addParentId(data);
        const { newGroupRanking, ids } = getDefaultDataSelected(data, groupRanking);
        const listIdDefault = getIdsEnable(newTreeParent, ids);
        const listIdSelected = [];
        getAutoSelectedIds(listIdDefault, listIdSelected, ids);
        const position = newGroupRanking.findIndex(
            (item) => Number(item?.category_id?.id) === Number(category_id)
        );
        newGroupRanking[position]['checked'] = listIdSelected;
        handleChangeValue('group_ranking', newGroupRanking);
        setTimeout(() => {
            setSelectedDefault({
                ids,
                position,
            });
        }, 400);
    };

    const getIdsEnable = (arr, ids) => {
        return arr
            .map((item) => {
                if (ids.includes(item.id)) {
                    return item;
                }
                let list = [];
                if (item?.child_ids?.length > 0) {
                    getSelectedIds(item?.child_ids, ids, item, list);
                }
                return list[0];
            })
            .filter((i) => !_.isEmpty(i));
    };

    const getAutoSelectedIds = (arr, idSeclects, listId = []) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            idSeclects.push(ele?.id);
            if (listId?.includes(ele.id)) {
                return;
            }
            if (ele.child_ids && ele.child_ids.length > 0) {
                getAutoSelectedIds(ele.child_ids, idSeclects, listId);
            }
        }
    };

    const getSelectedIds = (arr, ids, root, list) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            if (ids.includes(ele.id)) {
                list.push(root);
                return list;
            }
            if (ele.child_ids && ele.child_ids.length > 0) {
                getSelectedIds(ele.child_ids, ids, root, list);
            }
        }
    };

    function addParentId(array, parent = null) {
        if (array?.length <= 0) return [];
        return (
            array?.length > 0 &&
            array?.map((item) => {
                item.parent_id = parent;
                if (item.child_ids?.length > 0) {
                    addParentId(item.child_ids, item.id);
                }
                return item;
            })
        );
    }

    // Tạm thời ẩn đi
    // const handleOpenCoppyRating = () => {
    //     setTypeDialog('rating');
    //     setOpenDialog(true);
    // };

    // const handleOpenCoppyRanking = () => {
    //     setTypeDialog('ranking');
    //     setOpenDialog(true);
    // };

    const closeDialog = () => {
        setOpenDialog(false);
        setTypeDialog('');
    };

    const handleChangeSearchTree = (event, positon, type, category_id) => {
        if (category_id) {
            setKeySearchTree({
                ...keySearchTree,
                [`${type}-${positon}-${category_id}`]: event,
            });
        } else {
            setKeySearchTree({
                ...keySearchTree,
                [`${type}-${positon}`]: event,
            });
        }
    };

    const getSelects = (arr, text, idSeclects, parent_id) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            if (ele && ele.name) {
                if (parent_id) {
                    ele.parent_id = parent_id;
                }
                if (ele?.name?.toLowerCase().includes(text) || ele?.name?.includes(text))
                    idSeclects.push(ele);
            }
            if (ele.child_ids && ele.child_ids.length > 0) {
                getSelects(ele.child_ids, text, idSeclects, ele?.id);
            }
        }
    };

    const clickSearchTree = (position, type, category_id) => {
        const data = category_id && !id ? treeView[category_id] : treeView['default'];
        if (type === 'ranking') {
            const id = dataSubmit.group_ranking[position]['department_search']?.id;
            const ids = [id];
            const listIdDefault = getIdsEnable(data, ids);
            const listIdSelected = [];
            getAutoSelectedIds(listIdDefault, listIdSelected, ids);

            dataSubmit.group_ranking[position]['checked'] = listIdSelected;
            handleChangeValue('group_ranking', dataSubmit.group_ranking);
            if (ids) {
                setSelectedDefault({
                    ids,
                    position,
                });
            }
        } else {
            const id = dataSubmit.group_assessment[position]['department_search']?.id;
            const ids = [id];
            const listIdDefault = getIdsEnable(treeView['default'], ids);
            const listIdSelected = [];
            getAutoSelectedIds(listIdDefault, listIdSelected, ids);

            dataSubmit.group_assessment[position]['checked'] = listIdSelected;
            handleChangeValue('group_assessment', dataSubmit.group_assessment);
            if (ids) {
                setSelectedDefault({
                    ids,
                    position,
                    type,
                });
            }
        }
    };

    const getDepartments = () => {
        const departmentParam = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: valueTextSearchDepartment,
                },
                page: 1,
                limit: 100,
            },
        };

        axiosBodyToAPI(
            'POST',
            `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`,
            departmentParam
        )
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA?.records || [];
                    const convertData = convertDataList(data);
                    setDepartments(convertData);
                    setDepartmentOrigins(convertData);
                }
            })
            .catch((err) => console.log(err))
            .finally(() => {});
    };

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (valueTextSearchDepartment) setIsSearching(true);
            else setIsSearching(false);

            if (valueTextSearchDepartment) {
                const departmentParam = {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            keyword: valueTextSearchDepartment,
                        },
                        page: 1,
                        limit: 100,
                    },
                };
                axiosBodyToAPI(
                    'POST',
                    `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`,
                    departmentParam
                )
                    .then((res) => {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setDepartments(convertData);
                    })
                    .catch((err) => console.log(err))
                    .finally(() => {});
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextSearchDepartment]);

    useEffect(() => {
        getDepartments();
    }, []);

    //tìm kiếm kết quả xếp hạng
    const handSearch = () => {
        setLoading(true);
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    sort: order ? `${orderBy} ${order}` : undefined,
                    filter_conditions: {
                        group_id: +id,
                        department_ids:
                            departmentRank.length > 0
                                ? departmentRank.map((val) => val.id)
                                : undefined,
                    },
                },
            },
            key: 'voc.assessment.ranking',
            method: 'get_list_assessment_ranking',
        };
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setTotal(DATA?.total_records);
                    setDataSource(DATA?.records);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    //lấy thông tin kết quả xếp hạng
    useEffect(() => {
        setLoading(true);
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    sort: order ? `${orderBy} ${order}` : undefined,
                    filter_conditions: {
                        group_id: +id,
                        department_ids:
                            departmentRank.length > 0
                                ? departmentRank.map((val) => val.id)
                                : undefined,
                    },
                },
            },
            key: 'voc.assessment.ranking',
            method: 'get_list_assessment_ranking',
        };
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    if (!totalDefault) {
                        setTotalDefault(DATA?.total_records);
                    }
                    setTotal(DATA?.total_records);
                    setDataSource(DATA?.records);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    }, [limit, page, order, orderBy]);
    console.log(totalDefault, 'totalDefault');
    return (
        <>
            {!id && (
                <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
            )}
            <CoppyAssissementDialog
                openDialog={openDialog}
                typeDialog={typeDialog}
                closeDialog={closeDialog}
                control={control}
            />
            {valueTab === 0 && (
                <>
                    <Box className={classes.groupBtnAction}>
                        {!id && (
                            <Box className={classes.buttonRating}>
                                <ButtonContainer
                                    style={styleBtn}
                                    title={t('them_nhom')}
                                    preIcon={
                                        <img
                                            src={IconEmojiRating.PlusCircle}
                                            width={24}
                                            height={24}
                                            alt=""
                                        />
                                    }
                                    onClick={handleAddNewGroupRanking}
                                />
                            </Box>
                        )}
                        {/* <Box className={classes.buttonRating}>
                            <ButtonContainer
                                style={styleBtnCoppy}
                                title="Sao chép từ kỳ khác"
                                preIcon={<img src={IconEmojiRating.Copy} width={24} height={24} alt="" />}
                                onClick={handleOpenCoppyRanking}
                            />
                        </Box> */}
                    </Box>
                    {id && (
                        <CustomizedTabs
                            labels={labelRanking}
                            valueTab={valueRankingTab}
                            setValueTab={setValueRankingTab}
                        />
                    )}
                    {valueRankingTab === 0 && (
                        <GroupRanking
                            handleChangeValue={handleChangeValue}
                            control={control}
                            listCategory={listCategory}
                            dataSubmit={dataSubmit}
                            orgLevelOption={orgLevelOption}
                            handleGetOrgLevel={handleGetOrgLevel}
                            treeView={treeView}
                            handleGetTreeView={handleGetTreeView}
                            dataSearchTreeView={dataSearchTreeView}
                            // handleGetSearchTreeView={handleGetSearchTreeView}
                            handleChangeSearchTree={handleChangeSearchTree}
                            clickSearchTree={clickSearchTree}
                            isLoadingTree={isLoadingTree}
                            departments={departments}
                            departmentOrigins={departmentOrigins}
                            setDepartment={setDepartment}
                            department={department}
                            isSearching={isSearching}
                            setValueTextSearchDepartment={setValueTextSearchDepartment}
                            isDisable={isDisable}
                        />
                    )}
                    {valueRankingTab === 1 && id && (
                        <ResultRanking
                            handSearch={handSearch}
                            limit={limit}
                            setLimit={setLimit}
                            setPage={setPage}
                            page={page}
                            total={total}
                            order={order}
                            setOrder={setOrder}
                            setOrderBy={setOrderBy}
                            orderBy={orderBy}
                            dataSource={dataSource}
                            loading={loading}
                            departmentRank={departmentRank}
                            setDepartmentRank={setDepartmentRank}
                            departmentRanks={departmentRanks}
                            setDepartmentRanks={setDepartmentRanks}
                            totalDefault={totalDefault}
                        />
                    )}
                </>
            )}
            {valueTab === 1 && (
                <>
                    <Box className={classes.groupBtnAction}>
                        {!id && (
                            <Box className={classes.buttonRating}>
                                <ButtonContainer
                                    style={styleBtn}
                                    title={t('them_nhom')}
                                    preIcon={
                                        <img
                                            src={IconEmojiRating.PlusCircle}
                                            width={24}
                                            height={24}
                                            alt=""
                                        />
                                    }
                                    onClick={handleAddNewGroupRating}
                                />
                            </Box>
                        )}
                        {/* <Box className={classes.buttonRating}>
                            <ButtonContainer
                                style={styleBtnCoppy}
                                title="Sao chép từ kỳ khác"
                                preIcon={<img src={IconEmojiRating.Copy} width={24} height={24} alt="" />}
                                onClick={handleOpenCoppyRating}
                            />
                        </Box> */}
                    </Box>
                    <GroupRating
                        treeView={treeView}
                        handleChangeValue={handleChangeValue}
                        control={control}
                        dataSubmit={dataSubmit}
                        orgLevelOption={orgLevelOption}
                        handleChangeSearchTree={handleChangeSearchTree}
                        clickSearchTree={clickSearchTree}
                        isLoadingTree={isLoadingTree}
                        departments={departments}
                        departmentOrigins={departmentOrigins}
                        isSearching={isSearching}
                        setDepartment={setDepartment}
                        department={department}
                        setValueTextSearchDepartment={setValueTextSearchDepartment}
                        isDisable={isDisable}
                    />
                </>
            )}
        </>
    );
};

export default TabGroup;
