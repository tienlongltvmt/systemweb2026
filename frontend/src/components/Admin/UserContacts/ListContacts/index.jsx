import { Box, Grid, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import icons from '@assets/icon';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import Button from '@newCommon/Button';

const ListContacts = (props) => {
    const { dataShow = [], page = 1, handleChangePage, totalRecord, dataFilter, typeView, watch} = props;

    const selectedDepartments = watch('department_id');
    return (
        <Box style={{minHeight: 'calc(100vh - 305px)'}}>
            {typeView === 'grid' && 
            <>
                { dataShow && dataShow?.length > 0 &&
                <Grid container spacing={2} style={{marginBottom: 8, overflow: 'auto'}}>
                    {dataShow.map((item) => {
                        return (
                            <Grid key={item.id} lg={3} md={4} sm={6} xs={12} item>
                                <CardItemView data={item} dataFilter={dataFilter} selectedDepartments={selectedDepartments}/>
                            </Grid>
                        );
                    })}
                </Grid>
                }
                {dataShow?.length === 0 &&
                    <Box mb={1} height='calc(100vh - 250px)' display='flex' justifyContent='center' alignItems='center' flexDirection="column"
                        style={{ borderRadius: 10, backgroundColor: '#EAEBEE', boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)', padding: 8}}>
                        <img src={icons.emptyData} alt="" style={{ width: 64, height: 64, marginBottom: 8 }}/>
                        <Typography style={{ color: '#8694A5', fontSize: 14, fontWeight: 400 }}>Không tìm kiếm được kết quả phù hợp trong danh bạ</Typography>
                    </Box>
                        
                }
            </>
            }

            {dataShow?.length < totalRecord && (
                <Grid item xs="auto" style={{ paddingTop: 20, display: 'flex', gap: 8, justifyContent:'center', marginBottom: 15 }}>
                    <Button onClick={() => handleChangePage(null, page + 1)}>Xem tiếp</Button>
                </Grid>
            )}
        </Box>
    );
};

export default ListContacts;

const CardItemView = (props) => {
    const classes = useStyles();
    const { data, key, selectedDepartments} = props;
    const {
        id,
        name = '',
        avatar = '',
        work_email = '',
        job = {},
        department,
    } = data;
    

    const onViewDetail = () => {
        const selected = Array.isArray(selectedDepartments)
            ? selectedDepartments
            : selectedDepartments
            ? [selectedDepartments]
            : [];

        const selectedId = selected.map(item => Number(item.id));

        const params = new URLSearchParams();
        let url = '';

        if (selectedId.length > 0) {
            selectedId.forEach(selectedIdItem => params.append('selectedId', selectedIdItem));
            url = `${PATH_ROUTE.userContacts}/${id}?${params.toString()}`;
        } else {
            url = `${PATH_ROUTE.userContacts}/${id}`;
        }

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
                  <span title={department?.name} style={{ 
                    maxWidth: '45%', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    whiteSpace: 'nowrap',
                    display: 'inline-block'
                  }}>
                    {department?.name}
                  </span>
                  {'  |  '}
                  <span title={job?.name} style={{ 
                    maxWidth: '45%', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    whiteSpace: 'nowrap',
                    display: 'inline-block'
                  }}>{job?.name}</span>
                </Typography>
                <Box className={classes.emailRow}>
                    <img src={icons.mail2} alt="" className={classes.iconMail} />
                    <Typography className={classes.emailText}>{work_email}</Typography>
                </Box>
            </Box>
        </Box>
    );
};
