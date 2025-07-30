import { Box, Grid, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import icons from '@assets/icon';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import PaginationCustom from '@components/Admin/configuration/PaginationCustom/PaginationCustom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LinkOutlook } from '@components/Admin/DetailUserContact';

const ListContacts = (props) => {
    const classes = useStyles();
    const { dataShow = [], page = 1, rowsPerPage ,handleChangePage,handleChangeRowsPerPage ,totalRecord ,handleClickSearch ,dataFilter, typeView} = props;
    const handleTotalPage = (totalRecord,rowsPerPage) => {

        let newTotalPage = Math.floor(totalRecord / rowsPerPage);
        if (Math.floor(totalRecord % rowsPerPage) > 0) {
            newTotalPage += 1;
        }
        return newTotalPage !== 0 ? newTotalPage : 1
    }

    const onViewDetail = (id) => {
        const url = `${PATH_ROUTE.userContacts}/${id}`;
        window.open(url, '_blank');
    };

    return (
        <Box>
            {typeView === 'grid' && 
            <>
                { dataShow && dataShow?.length > 0 &&
                <Grid container spacing={2} style={{marginBottom: 8, height: 'calc(100vh - 250px)', overflow: 'auto'}}>
                    {dataShow.map((item, index) => {
                        return (
                            <Grid md={6} xs={12} lg={4} item>
                                <CardItemView data={item} key={index} handleClickSearch={handleClickSearch} dataFilter={dataFilter}/>
                            </Grid>
                        );
                    })}
                </Grid>
                }
                {dataShow?.length === 0 &&
                    <Box mb={1} height='calc(100vh - 250px)' display='flex' justifyContent='center' alignItems='center'
                        style={{ borderRadius: 10, backgroundColor: '#FFFFFF', boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}}>
                        <Typography>Không có dữ liệu !!!</Typography>
                    </Box>
                        
                }
            </>
            }
            {typeView === 'list' &&
            <>
                { dataShow && dataShow?.length > 0 &&
                    <Box mb={2} height='calc(100vh - 266px)' overflow='auto'
                        style={{ borderRadius: 10, backgroundColor: '#FFFFFF', boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}}>
                        {dataShow.map((item, index) => {
                            const departmentLast = () => {
                                if(item?.list_parent_department_dict && item?.list_parent_department_dict.length > 0) {
                                    return item?.list_parent_department_dict[item?.list_parent_department_dict.length - 1];
                                }
                            }
                            const departmentContact = departmentLast();
                            return (
                                <Box display='flex' m={1} style={{ borderRadius: 10, boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}} key={index}>
                                    <img
                                            style={{
                                                width: 64,
                                                height: 64,
                                                borderRadius: '50%',
                                            }}
                                            src={
                                                item?.avatar ? getAvatarUrl(item) : images?.avatarDefault
                                            }
                                    />
                                    <Box width='100%'  ml={2}>
                                        <Box display='flex' alignItems='flex-end' mb={2}>
                                            <Typography style={{marginRight: 8, fontSize: 20, color: '#000000', lineHeight: '28px', fontWeight: 600}} className={classes.subTitle} onClick={() => onViewDetail(item?.id)}>{item?.name}</Typography>
                                            <Typography style={{marginRight: 8, color: '#343434', fontSize: 14, fontWeight: 400, lineHeight: '20px'}}>Cấp:</Typography>
                                            <Typography style={{marginRight: 8, color: '#343434', fontSize: 14, fontWeight: 600, lineHeight: '20px'}}>{item?.rank?.name}</Typography>
                                            <Typography style={{marginRight: 8, color: '#C3C3C3'}}>|</Typography>
                                            <Typography style={{marginRight: 8, color: '#343434', fontSize: 14, fontWeight: 400, lineHeight: '20px'}}>Đơn vị:</Typography>
                                            <Typography style={{cursor: 'pointer', fontSize: 14, color: '#343434', fontWeight: 600, lineHeight: '20px'}} onClick={()=>handleClickSearch('department_id',departmentContact)}>{departmentContact?.name}</Typography>
                                        </Box>
                                        <Box>
                                            <Grid container spacing={2}>
                                                <Grid item md={3} xs={12}>
                                                    <Box display='flex'>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 400, flex: '1 0 30%', color: '#343434', lineHeight: '20px'}}>Chức vụ:</Typography>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 600, flex: '1 0 70%', color: '#343434', lineHeight: '20px'}}>{item?.job?.name}</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item md={3} xs={12}>
                                                    <Box display='flex' justifyContent='space-between'>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 400, flex: '1 0 45%', color: '#343434', lineHeight: '20px'}}>SĐT công việc:</Typography>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 600, flexBasis: '55%', color: '#343434', lineHeight: '20px'}}>{item?.work_phone}</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item md={6} xs={12}>
                                                    <Box display='flex' justifyContent='space-between'>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 400, flex: '1 0 30%', color: '#343434', lineHeight: '20px'}}>Email công việc:</Typography>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 600, flex: '1 0 70%', color: '#343434', lineHeight: '20px'}}>{item?.work_email}</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item md={3} xs={12}>
                                                </Grid>
                                                <Grid item md={3} xs={12}>
                                                    <Box display='flex' justifyContent='space-between' style={{paddingTop: 4}}>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 400, flex: '1 0 45%', lineHeight: '20px'}}>SĐT cá nhân:</Typography>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 600, flexBasis: '55%', lineHeight: '20px'}}>{item?.mobile_phone}</Typography>
                                                    </Box>
                                                </Grid>
                                                <Grid item md={6} xs={12}>
                                                    <Box display='flex' justifyContent='space-between' style={{paddingTop: 4}}>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 400, flex: '1 0 30%', lineHeight: '20px'}}>Email cá nhân:</Typography>
                                                        <Typography style={{marginRight: 8, fontSize: 14, fontWeight: 600, flexBasis: '70%', lineHeight: '20px'}}>{item?.private_email}</Typography>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            );
                        })}
                        
                    </Box>
                }
                {dataShow?.length === 0 &&
                    <Box mb={1} height='calc(100vh - 250px)' display='flex' justifyContent='center' alignItems='center'
                        style={{ borderRadius: 10, backgroundColor: '#FFFFFF', boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}}>
                        <Typography>Không có dữ liệu !!!</Typography>
                    </Box>
                        
                }
            </>
            }
            
            <Box className={classes.paginate}>
                <PaginationCustom
                        handleChangePage={handleChangePage}
                        totalRecord={totalRecord}
                        handleChangeRowsPerPage={handleChangeRowsPerPage}
                        page={page}
                        rowsPerPage={dataShow?.length}
                        count={handleTotalPage(totalRecord, rowsPerPage)}
                        isContactPage={true}
                />
            </Box>
        </Box>
    );
};

export default ListContacts;

const CardItemView = (props) => {
    const classes = useStyles();
    const { data, key ,handleClickSearch} = props;
    const {
        id,
        name = '',
        avatar = '',
        work_phone = '',
        mobile_phone='',
        work_email = '',
        rank = {},
        private_email='',
        job = {},
        list_parent_department_dict
    } = data;

    const departmentLast = () => {
        if(list_parent_department_dict && list_parent_department_dict.length > 0) {
            return list_parent_department_dict[list_parent_department_dict.length - 1];
        }
    }
    const departmentContact = departmentLast();

    const onViewDetail = () => {
        const url = `${PATH_ROUTE.userContacts}/${id}`;
        window.open(url, '_blank');
    };


    return (
        <div key={key} className={classes.cardView} >
            <div className={classes.cardHeader} >
                <div className={classes.cardAvatar}>
                    <img
                        style={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                        }}
                        src={
                            avatar ? getAvatarUrl(data) : images?.avatarDefault
                        }
                    />
                </div>
                <div className={classes.headerText}>
                    <Typography className={classes.subTitle} onClick={() => onViewDetail()}>{name}</Typography>
                    <Typography className={classes.subText}>
                        {job?.name}
                    </Typography>
                </div>

                {/* <div className={classes.cardLevel} onClick={()=>handleClickSearch('rank_id',rank)}>
                    <Typography className={classes.level}>
                        {rank?.name}
                    </Typography>
                </div> */}
            </div>
            <Box px={1} pb={1}>
                <Grid container spacing={1} style={{height: 220, overflowY: 'auto'}}>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.Rank} alt = "" style={{marginRight: 12}}/>
                            <Typography >{rank?.name}</Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.DepartContact} alt="" style={{marginRight: 12}}/>
                            <Typography style={{cursor: 'pointer'}} onClick={()=>handleClickSearch('department_id',departmentContact)}>{departmentContact?.name}</Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.WorkPhone} alt = "" style={{marginRight: 12}}/>
                            <Typography style={{overflowWrap: 'break-word'}}>{work_phone}</Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.Phone} alt = "" style={{marginRight: 12}}/>
                            <Typography style={{overflowWrap: 'break-word'}}>{mobile_phone}</Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.Mail} alt = "" style={{marginRight: 12}}/>
                            <LinkOutlook email={work_email}/>
                        </Box>
                    </Grid>
                    <Grid item xs={12}>
                        <Box display='flex'>
                            <img src={icons.PrivateMail} alt = "" style={{marginRight: 12}}/>
                            <LinkOutlook email={private_email}/>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            
        </div>
    );
};
