import React, { useState,useEffect }from 'react';

import {
    PageComponent, SelectField,SelectFieldNoSearch
} from '@helpers';
import { Box,  Typography } from '@material-ui/core';
import { icons,images } from '@assets/index';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import TableListWork from './TableListWork';
import useStyles from './styles';
import HeaderSearchComponent from './HeaderSearch'

const ListWorkViewCEO = (props) => {
    const {ChangePageDetail, handleChangeFilterWork, filterListWork, 
        handleSearchDataStaff, onClickSearch} =props;
    const history = useHistory();
    const classes = useStyles();
    const [userInfo,setUserInfo] = useState(false);
    const [listDepartmentUser,setListDepartmentUser] = useState([]);
    const [departmentSelect,setDepartmentSelect] = useState([]);
    const listTaskWork = useSelector((s) => s.work.dataNewListSubtask);
    const getConcurrentlyDepartment = useSelector(state=>state?.department?.getConcurentltDepartment);

    useEffect(()=>{
        const dataUser = getUserInfoAruze();
        setUserInfo(dataUser);
    },[]);

    useEffect(() => {
        handleDataListDepartment();
    }, [getConcurrentlyDepartment]);


    const handleDataListDepartment=()=>{
        const dataDepartmentTmp= [];
        getConcurrentlyDepartment.map(item=>{
            dataDepartmentTmp.push({
                label:item?.department_name,
                value:item?.department_id,
                id:item?.department_id
            });
        });
        setListDepartmentUser(dataDepartmentTmp);
        setDepartmentSelect(dataDepartmentTmp);
    };

    return (
        <PageComponent showAll >
            <Box className={classes?.boxHeader}>
                <Typography className={classes?.titleHeader}>Danh mục công việc</Typography>
            </Box>
            <HeaderSearchComponent
              listDepartmentUser={listDepartmentUser}
              handleChangeFilterWork={handleChangeFilterWork}
              filterListWork={filterListWork}
              handleSearchDataStaff={handleSearchDataStaff}
              onClickSearch={onClickSearch}
             />
            <TableListWork
                userInfo={userInfo}
                listTaskWork={listTaskWork}
                ChangePageDetail={ChangePageDetail}
                handleChangeFilterWork={handleChangeFilterWork}
            />
            
        </PageComponent>
    );    
};

export default ListWorkViewCEO;

const styles={
    selectStyles:{
        height:32,minHeight:32,
        margin:0,
        padding:0,
        borderWidth:1,borderColor:colors?.skyGray,
        borderStyle:'solid',
        borderRadius:5
    }
};