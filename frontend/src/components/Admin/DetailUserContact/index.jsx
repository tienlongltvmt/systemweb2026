// created by vandao on 20/04/2022;
import React, { useEffect, useState } from 'react';
import { useParams, withRouter } from 'react-router';
import { compose } from 'redux';
import PageComponent from '@helpers/PageComponent';
import useStyles from './styles';
import * as _ from 'lodash';
import Avatar from '@material-ui/core/Avatar';
import { Box, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { LoadingHelper } from '@helpers/';
import { convertDateToShow, getAvatarUrl } from '@constants/shared';
import images from '@assets/images';
import { toastFail } from '@commons/utils';
import DiagramOrganization from './DiagramOrganization';

const DetailUserContact = () => {
    const classes = useStyles();
    const { id } = useParams();
    const [dataDetail, setDataDetail] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const login = getUserInfoAruze()?.login;
    useEffect(() => {
        if (id) {
            const payload = {
                data: { login, params: { id: +id } },
                key: 'hr.employee',
                method: 'get_contact_info',
            };
            handlerApiCommon(payload);
        }
    }, [id]);

    const handlerApiCommon = (payload) => {
        setIsLoading(true);
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                if (data?.result?.RESULT === 'SUCCESS') {
                    setDataDetail(data?.result?.DATA?.DATA);
                } else {
                    toastFail(
                        data?.result?.MESSAGE
                            ? data?.result?.MESSAGE
                            : 'Lấy chi tiết nhân viên thất bại'
                    );
                }
            })
            .catch((err) => {
                const { data = {} } = err;
                const { error = {} } = data;

                toastFail(
                    error?.result.MESSAGE
                        ? error?.result.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy chi tiết nhân viên'
                );
            })
            .finally(() => setIsLoading(false));
    };

    return (
        <Box className={classes.detailContact}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <Grid container>
                <Grid item xs={8} style={{ padding: 16 }}>
                    <Box
                        className={classes.detail}
                        style={{
                            backgroundColor: '#FFFFFF',
                            borderRadius: 10,
                            width: '100%',
                            height: '100%',
                            padding: '16px 0px 16px 16px',
                        }}
                    >
                        <Box className={classes.container} mb={1}>
                            <Box className={classes.wrapAvatar}>
                                <Avatar
                                    alt=''
                                    src={
                                        dataDetail
                                            ? getAvatarUrl(dataDetail)
                                            : images?.avatarDefault
                                    }
                                    className={classes.profileImage}
                                />
                            </Box>
                            <Box className={classes.wrapperText}>
                                <Typography className={classes.subTitle}>
                                    {dataDetail?.name}
                                </Typography>
                                <Typography className={classes.subText}>
                                    {dataDetail?.job?.name}
                                </Typography>
                            </Box>
                        </Box>
                        <Box height='60%' overflow='auto'>
                            <Box className={classes.info} marginLeft='auto' marginRight='auto'>
                                <ItemView title='Cấp:' text={dataDetail?.rank?.name} />
                                <ItemView title='Mã nhân viên:' text={dataDetail?.code} />
                                <Grid container item className={classes.wrapInfo}>
                                    <Grid xs={4} className={classes.titleInfo}>
                                        Đơn vị:
                                    </Grid>
                                    <Grid xs={8} className={classes.textInfo}>
                                        <Typography>
                                            {Array.isArray(
                                                dataDetail?.list_parent_department_dict
                                            ) && dataDetail?.list_parent_department_dict.length > 0
                                                ? dataDetail?.list_parent_department_dict.map(
                                                      (item, key) => {
                                                          return (
                                                              <>
                                                                  {' '}
                                                                  {key !==
                                                                  dataDetail
                                                                      ?.list_parent_department_dict
                                                                      .length -
                                                                      1 ? (
                                                                      <span
                                                                          className={
                                                                              classes.superiorText
                                                                          }
                                                                      >
                                                                          {item?.name} /{' '}
                                                                      </span>
                                                                  ) : (
                                                                      <span
                                                                          className={
                                                                              classes.superiorLast
                                                                          }
                                                                      >
                                                                          {item?.name}
                                                                      </span>
                                                                  )}
                                                              </>
                                                          );
                                                      }
                                                  )
                                                : null}
                                        </Typography>
                                    </Grid>
                                </Grid>
                                <ItemView
                                    title='Ngày sinh nhật:'
                                    text={
                                        dataDetail?.birthday
                                            ? convertDateToShow(dataDetail?.birthday)
                                            : ''
                                    }
                                />
                                <ItemView
                                    title='Ngày vào tập đoàn:'
                                    text={
                                        dataDetail?.date_join_company
                                            ? convertDateToShow(dataDetail?.date_join_company)
                                            : ''
                                    }
                                />
                                <ItemView title='Giới tính:' text={dataDetail?.gender} />
                                {/* <ItemView title='Email công việc:' text={dataDetail?.work_email} /> */}
                                {/* <ItemView title='Email cá nhân:' text={dataDetail?.private_email} /> */}
                                {/* change to email outlook */}
                                <ItemLinkOutlook
                                    title='Email công việc:'
                                    email={dataDetail?.work_email}
                                />
                                <ItemLinkOutlook
                                    title='Email cá nhân:'
                                    email={dataDetail?.private_email}
                                />
                                <ItemView title='SĐT công việc:' text={dataDetail?.work_phone} />
                                <ItemView title='SĐT cá nhân:' text={dataDetail?.mobile_phone} />
                                <ItemView
                                    title='Số lượt xem:'
                                    text={`${dataDetail?.count_view} views`}
                                />
                            </Box>
                        </Box>
                    </Box>
                </Grid>
                <DiagramOrganization />
            </Grid>
        </Box>
    );
};

export default compose(withRouter)(DetailUserContact);

const ItemView = ({ title, text }) => {
    const classes = useStyles();
    return (
        <Grid container item className={classes.wrapInfo}>
            <Grid xs={4} className={classes.titleInfo}>
                {title}
            </Grid>
            <Grid xs={8} className={classes.textInfo}>
                {text}
            </Grid>
        </Grid>
    );
};

export const ItemLinkOutlook = ({ title = '', email = '' }) => {
    const classes = useStyles();

    return (
        <Grid container item className={classes.wrapInfo}>
            <Grid xs={4} className={classes.titleInfo}>
                {title}
            </Grid>
            <Grid xs={8} className={classes.textInfo}>
                <LinkOutlook email={email} />
            </Grid>
        </Grid>
    );
};

export const LinkOutlook = ({ email }) => {
    const mailtoHref = `mailto:${email}?subject=SendMail&body=Description`;

    return <a href={mailtoHref} style={{overflowWrap: 'break-word'}}>{email}</a>;
};
