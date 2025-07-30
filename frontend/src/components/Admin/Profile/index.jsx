import React, { useEffect, useState } from 'react';
import useStyles from './styles';
import { Box } from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import { getUserInfoApi } from '@services/apis/user';
import { getUserInfoAruze, setUserProfileLogin } from '@commons/storage';
import { LoadingHelper } from '@helpers/';
import { toastFail } from '@commons/utils';

const ProfileComponent = (props) => {
    const { onClickSave } = props;
    const classes = useStyles();
    const [isLoading, setIsLoading] = useState(false);
    const [dataUserProfile, setDataUserProfile] = useState(null);
    const login = getUserInfoAruze()?.login;
    const fetchData = () => {
        setIsLoading(true);
        getUserInfoApi({ login })
            .then((res) => {
                if (res.data.result.RESULT === 'SUCCESS') {
                    setDataUserProfile(res?.data?.result?.profile ?? {});
                    setUserProfileLogin(res?.data?.result?.profile ?? {})
                } else {
                    toastFail(res?.data?.result?.MESSAGE ?? 'Lấy thông tin nhân viên không thành công');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy thông tin nhân viên');
                console.error(error, '<<<<<---error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    useEffect(() => {
        fetchData();
    }, []);
    return (
        <PageComponent showAll onClickSave={onClickSave}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <Box className={classes.titlePage}>Thông tin tài khoản</Box>
            <Box className={classes.contentPage}>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Tên</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.user_name}</Box>
                    </Box>
                </Box>

                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Địa chỉ</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.address}</Box>
                    </Box>
                </Box>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Email</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.work_email}</Box>
                    </Box>
                </Box>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Số điện thoại</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.mobile_phone}</Box>
                    </Box>
                </Box>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Phòng ban</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.department_name}</Box>
                    </Box>
                </Box>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Chức vụ</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.position}</Box>
                    </Box>
                </Box>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>Quản lý</Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.contentBoxRight}>{dataUserProfile?.manager}</Box>
                    </Box>
                </Box>
            </Box>
        </PageComponent>
    );
};

export default ProfileComponent;
