import React, { useEffect, useState } from 'react';
import { Box } from '@material-ui/core';
import BOMIcon from '@assets/icon/BOMIcon.svg';
import administratorIcon from '@assets/icon/administratorIcon.svg';
import planingDepartmentIcon from '@assets/icon/planingDepartmentIcon.svg';
import arrowRightIcon from '@assets/icon/arrowRightIcon.svg';
import useStyles from './styles';
import { LoadingHelper } from '@helpers/';
import { getListApplicationDefault, getUserInfoAruze, setUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { listKeyRidrect } from '@components/Header/contants';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

const SelectPosition = () => {
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const appList = getListApplicationDefault() || [];

    const activeApplication =
        appList.find((app) => app.default) || appList[0] || null;

    const applicationKey = activeApplication
        ? listKeyRidrect[activeApplication.code]
        : null;

    const url = applicationKey
        ? PATH_ROUTE[applicationKey] || PATH_ROUTE.homePage
        : PATH_ROUTE.homePage;

    // state
    const [listPosition, setListPosition] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (userInfo?.login) {
            getListPosition();
        } else {
            history.push(url);
        }
    }, []);

    const getListPosition = async () => {
        setIsLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    keyword: '',
                    limit: 100,
                    page: 1,
                },
            },
            key: 'res.users',
            method: 'get_concurrently_departments',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setListPosition(res?.data?.result?.DATA?.records);
            setIsLoading(false);
        } else {
            toastFail(
                res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách vị trí phòng ban'
            );
            setIsLoading(false);
        }
    };

    const getAvatarDepartmet = (flag_position) => {
        if (flag_position == 0) {
            return administratorIcon;
        }
        if (flag_position == 1) {
            return planingDepartmentIcon;
        }
        return BOMIcon;
    };

    const onSelectDeparment = async (data) => {
        if (data?.id) {
            setIsLoading(true);
            const payload = {
                data: {
                    login: userInfo.login,
                    params: {
                        department_id: +data?.id,
                    },
                },
                key: 'res.users',
                method: 'set_current_department',
            };

            const res = await commonApi(payload);

            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(res?.data?.result?.MESSAGE ?? 'Thay đổi vị trí phòng ban thành công');
                const data = res?.data?.result?.DATA?.current_department;
                setUserInfoAruze({
                    ...userInfo,
                    department_id: data?.id,
                    department_name: data?.name,
                    flag_position: data?.flag_position,
                });
                history.push(url);
                setIsLoading(false);
            } else {
                toastFail(
                    res?.data?.result?.MESSAGE ??
                        'Đã có lỗi xảy ra khi lấy danh sách vị trí phòng ban'
                );
                setIsLoading(false);
            }
        }
    };
    return (
        <Box justifyContent='center' display='flex'>
            <LoadingHelper openDialog={isLoading} />
            <Box
                display='flex'
                borderRadius={4}
                justifyContent='center'
                className={classes.blockForm}
            >
                <div className={classes.titleSelectPosition}>Chọn vị trí</div>
                <div className={classes.listPosition}>
                    {listPosition?.length > 0
                        ? listPosition.map((item) => {
                              return (
                                  <Box
                                      className={classes.position}
                                      onClick={() => onSelectDeparment(item)}
                                  >
                                      <div className={classes.avatar}>
                                          <img
                                              src={getAvatarDepartmet(item?.flag_position)}
                                              alt=''
                                          />
                                      </div>
                                      <div className={classes.blockDetail}>
                                          <div className={classes.detail}>
                                              <div className={classes.detailDepartment}>
                                                  {item?.name}
                                              </div>
                                              <div className={classes.detailStaff}>
                                                  {item?.position}
                                              </div>
                                          </div>
                                          <div className={classes.iconDetail}>
                                              <img src={arrowRightIcon} alt='' />
                                          </div>
                                      </div>
                                  </Box>
                              );
                          })
                        : null}
                </div>
            </Box>
        </Box>
    );
};

export default SelectPosition;
