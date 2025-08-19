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
                            <Grid md={4} xs={12} lg={3} item>
                                <CardItemView data={item} key={index} handleClickSearch={handleClickSearch} dataFilter={dataFilter}/>
                            </Grid>
                        );
                    })}
                </Grid>
                }
                {dataShow?.length === 0 &&
                    <Box mb={1} height='calc(100vh - 250px)' display='flex' justifyContent='center' alignItems='center'
                        style={{ borderRadius: 10, backgroundColor: '#FFFFFF', boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}}>
                        <Typography>Chưa có dữ liệu</Typography>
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
        work_email = '',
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
        <Box key={key} className={classes.cardView} onClick={() => onViewDetail()}>
            {/* Avatar */}
            <Box className={classes.avatarWrapper}>
                <img
                    className={classes.avatar}
                    src={avatar ? getAvatarUrl(data) : images?.avatarDefault}
                    alt={name}
                />
                <span className={classes.statusDot}></span>
            </Box>

            {/* Info */}
            <Box className={classes.info}>
                <Typography className={classes.name}>{name}</Typography>
                <Typography className={classes.jobLine}>
                  <span>
                    {departmentContact?.name}
                  </span>
                    {'  |  '}
                    <span>{job?.name}</span>
                </Typography>
                <Box className={classes.emailRow}>
                    <img src={icons.mail2} alt="" className={classes.iconMail} />
                    <LinkOutlook email={work_email} />
                </Box>
            </Box>
        </Box>
    );
};
