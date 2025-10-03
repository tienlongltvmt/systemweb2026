import ButtonContainer from "@commons/Button/ButtonContainer";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid } from '@material-ui/core';
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import * as _ from 'lodash';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';


const Filter = props => {
    const { filterCondition, handSearch } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [functionalGroup, setFunctionalGroup] = useState('');
    const [topic, setTopic] = useState('');
    const [typeWork, setTypeWork] = useState('');
    const [unit, setUnit] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [functionalGroups, setFunctionalGroups] = useState([]);
    const [topics, setTopics] = useState([]);
    const [typeWorks, setTypeWorks] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [defaultFunctionalGroups, setDefaultFunctionalGroups] = useState([]);
    const [defaultTopics, setDefaultTopics] = useState([]);
    const [defaultTypeWorks, setDefaultTypeWorks] = useState([]);
    const [defaultDepartments, setDefaultDepartments] = useState([]);

    filterCondition.service_id = functionalGroup ? functionalGroup.id : undefined;
    filterCondition.request_type_id = topic ? topic.id : undefined;
    filterCondition.request_category_id = typeWork ? typeWork.id : undefined;
    filterCondition.department_id = unit ? unit.id : undefined;

    useEffect(() => {
        const functionalGroupParams = {
            login: userInfo.login,
            params: {
                limit: 100,
                page: 1,
                filter_conditions: {
                    keyword: ''
                }
            }
        }
        const functionalGroupRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/generic.service/get_config_service_master_data`, functionalGroupParams);
        //
        const topicParams = {
            login: userInfo.login,
            limit: 100,
            page: 1
        }
        const topicRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParams);
        //
        const typeWorkParams = {
            login: userInfo.login,
            limit: 100,
            page: 1,
            filter_condition: {
                active: "all"
            }
        }
        const typeWorkRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, typeWorkParams);
        //
        const unitParams = {
            login: userInfo.login,
            limit: 100,
            page: 1,
            filter_condition: {}
        }
        const unitRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/get_department`, unitParams);
        //
        Promise.all([functionalGroupRequest, topicRequest, typeWorkRequest, unitRequest]).then(res => {
            const responsefunctionalGroups = res[0]?.data?.result?.DATA?.records || [];
            const functionalGroups = responsefunctionalGroups.map(val => {
                const item = {
                    id: val?.id,
                    value: val?.id,
                    label: `[${val?.code}]-${val?.name}`
                }
                return item;
            })
            setFunctionalGroups(functionalGroups)
            setDefaultFunctionalGroups(functionalGroups)
            //
            const responseTopics = res[1]?.data?.result?.DATA || [];
            const topics = responseTopics.map(val => {
                const item = {
                    id: val?.id,
                    value: val?.id,
                    label: `[${val?.code}]-${val?.name}`
                }
                return item;
            })
            setTopics(topics);
            setDefaultTopics(topics)
            //
            const responseTypeWorks = res[2]?.data?.result?.DATA || [];
            const typeWorks = responseTypeWorks.map(val => {
                const item = {
                    id: val?.id,
                    value: val?.id,
                    label: `[${val?.code}]-${val?.name}`
                }
                return item;
            })
            setTypeWorks(typeWorks);
            setDefaultTypeWorks(typeWorks)
            //
            const responseDepartments = res[3]?.data?.result?.department_list || [];
            const departments = convertDataListDescription(responseDepartments);
            setDepartments(departments);
            setDefaultDepartments(departments)
        })
    },[])

    useEffect(() => {
        const topicParams = {
            login: userInfo.login,
            limit: 100,
            page: 1,
            service_ids: functionalGroup?.id ? [functionalGroup?.id] : undefined
        }
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParams).then(res => {
            const responseTopics = res?.data?.result?.DATA || [];
            const topics = responseTopics.map(val => {
                const item = {
                    id: val?.id,
                    value: val?.id,
                    label: `[${val?.code}]-${val?.name}`
                }
                return item;
            })
            setDefaultTopics(topics);
            setTopic(null);
            setTypeWorks([])
            setTypeWork(null);
        });
    },[functionalGroup])

    useEffect(() => {
        const typeWorkParams = {
            login: userInfo.login,
            limit: 100,
            page: 1,
            filter_condition: {
                type_id: topic?.id ? topic?.id : undefined,
                active: "all"
            }
        }
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, typeWorkParams).then(res => {
            const responseTypeWorks = res?.data?.result?.DATA || [];
            const typeWorks = responseTypeWorks.map(val => {
                const item = {
                    id: val?.id,
                    value: val?.id,
                    label: `[${val?.code}]-${val?.name}`
                }
                return item;
            })
            setDefaultTypeWorks(typeWorks);
            setTypeWork(null);
        })
    },[topic])

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if(!inputValue) {
            setIsSearching(false)
            return
        }
        if (fieldName === 'functionalGroup') {
            const functionalGroupParams = {
                login: userInfo.login,
                params: {
                    limit: 100,
                    page: 1,
                    filter_conditions: {
                        keyword: inputValue
                    }
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/generic.service/get_config_service_master_data`, functionalGroupParams).then(res => {
                const responsefunctionalGroups = res?.data?.result?.DATA?.records || [];
                const functionalGroups = responsefunctionalGroups.map(val => {
                    const item = {
                        id: val?.id,
                        value: val?.id,
                        label: `[${val?.code}]-${val?.name}`
                    }
                    return item;
                })
                setFunctionalGroups(functionalGroups)
            })
            .catch(err => {
                console.error(err)
            })
            .finally(() => {
                setIsSearching(true)
            })
        }
        if (fieldName === 'topic') {
            const topicParams = {
                login: userInfo.login,
                limit: 100,
                page: 1,
                keyword: inputValue,
                service_ids: functionalGroup?.id ? [functionalGroup?.id] : undefined
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParams).then(res => {
                const responseTopics = res?.data?.result?.DATA || [];
                const topics = responseTopics.map(val => {
                    const item = {
                        id: val?.id,
                        value: val?.id,
                        label: `[${val?.code}]-${val?.name}`
                    }
                    return item;
                })
                setTopics(topics);
            })
            .catch(err => {
                console.error(err)
            })
            .finally(() => {
                setIsSearching(true);
            })
        }

        if (fieldName === 'typeWork') {
            const typeWorkParams = {
                login: userInfo.login,
                filter_condition: {
                    keyword: inputValue,
                    type_id: topic?.id ? topic?.id : undefined,
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, typeWorkParams).then(res => {
                const responseTypeWorks = res?.data?.result?.DATA || [];
                const typeWorks = responseTypeWorks.map(val => {
                    const item = {
                        id: val?.id,
                        value: val?.id,
                        label: `[${val?.code}]-${val?.name}`
                    }
                    return item;
                })
                setTypeWorks(typeWorks);
            })
            .catch(err => {
                console.error(err)
            })
            .finally(() => {
                setIsSearching(true)
            })
        }
        if (fieldName === 'unit') {
            const unitParams = {
                login: userInfo.login,
                limit: 100,
                page: 1,
                filter_condition: {
                    keyword: inputValue
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/get_department`, unitParams).then(res => {
                const responseDepartments = res?.data?.result?.department_list || [];
                const departments = convertDataListDescription(responseDepartments);
                setDepartments(departments);
            })
            .catch(err => {
                console.error(err)
            })
            .finally(() => {
                setIsSearching(true)
            })
        }
    }

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box width={200}>
                    <SelectFieldSearch
                        name='functionalGroup'
                        error=''
                        control={control}
                        label='Nhóm chức năng'
                        placeholder='Chọn nhóm chức năng'
                        value={functionalGroup}
                        setValue={setFunctionalGroup}
                        dataOption={isSearching ? functionalGroups : defaultFunctionalGroups}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        //isSearching={isSearching}
                    />
                </Box>
                <Box width={200}>
                    <SelectFieldSearch
                        name='topic'
                        error=''
                        control={control}
                        label='Chức năng nhiệm vụ'
                        placeholder='Chọn chức năng nhiệm vụ'
                        value={topic}
                        setValue={setTopic}
                        dataOption={isSearching ? topics : defaultTopics}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        //isSearching={isSearching}
                    />
                </Box>
                <Box width={200}>
                    <SelectFieldSearch
                        name='typeWork'
                        error=''
                        control={control}
                        label='Loại công việc'
                        placeholder='Chọn loại công việc'
                        value={typeWork}
                        setValue={setTypeWork}
                        dataOption={isSearching ? typeWorks : defaultTypeWorks}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        //isSearching={isSearching}
                    />
                </Box>
                <Box width={200}>
                    <SelectFieldSearch
                        name='unit'
                        error=''
                        control={control}
                        label='Đơn vị thẩm định'
                        placeholder='Chọn đơn vị thẩm định'
                        value={unit}
                        setValue={setUnit}
                        dataOption={isSearching ? departments : defaultDepartments}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        //isSearching={isSearching}
                    />
                </Box>
                {/* Hết điều kiện lọc */}
                {/* <Box width={220}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title='Nhập nội dung tìm kiếm'
                        placeholder='Nhập nội dung tìm kiếm'
                        value={contentSearch}
                        setValue={setContentSearch}
                        dataOption={[]}
                        handleSearch={handSearch}
                    />
                </Box> */}
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', width: 100 }}
                        title='Tìm kiếm'></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    )
}

export default Filter;