import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import { Box, FormHelperText, Button } from '@material-ui/core';
import * as _ from 'lodash';
import StaffForm from './StaffForm';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import { useTranslation } from 'react-i18next';

const ListTagDialog = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const { typeDialog, openDialog, closeDialog, id, setReload, data } = props;
    const userInfoAruze = getUserInfoAruze();
    const [selectUser, setSelectUser] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState();
    // default params search

    const handleUnFollower = () => {
        if (selectUser.length <= 0) {
            return setError(t('vui_long_chon_nguoi_bo_gan_the'));
        }
        setError('');
        const idSelected = selectUser?.map((i) => i.id);
        const payload = {
            login: userInfoAruze.login,
            id: data?.id,
            params: {
                request_id: +id,
                user_ids:
                    data?.user_hashtag_ids?.length > 0
                        ? data?.user_hashtag_ids
                              ?.filter((user) => !idSelected.includes(user.id))
                              ?.map((i) => i.id)
                        : [],
            },
        };
        closeDialog();
        setIsLoading(true);
        commonApi({ data: payload, key: 'mail.message', method: 'hashtag_user_for_comment' })
            .then((response) => {
                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(response?.data?.result?.MESSAGE || t('bo_gan_the_thanh_cong'));
                    closeDialog(true);
                } else {
                    toastFail(
                        response?.data?.result?.MESSAGE
                            ? response?.data?.result?.MESSAGE
                            : t('da_co_loi_xay_ra_khi_bo_gan_the')
                    );
                }
            })
            .catch((error) => {
                toastFail(t('da_co_loi_xay_ra_khi_bo_gan_the'));
                console.error(error, '<<<<<----error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const ref = useRef();

    const handleChooseUser = async (value) => {
        setError('');
        const isExist = selectUser?.map((i) => Number(i?.id)).includes(Number(value));
        let list = await [...selectUser];

        if (isExist) {
            const postion = selectUser.findIndex((i) => +i?.id === +value);
            list.splice(postion, 1);
        } else {
            const data = dataShow.find((i) => i?.id === parseInt(value));
            list.push(data);
        }
        setSelectUser(list);
    };

    const dataShow = data?.user_hashtag_ids?.length > 0 ? data?.user_hashtag_ids : [];

    const handleUnfollowAll = () => {
        setSelectUser(data?.user_hashtag_ids);
    };
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleUnFollower}
            isNotSubmit={true}
            titleButtonLeft={t('huy_bo')}
            // titleButtonRight="Lưu"
            title={t('danh_sach_gan_the')}
            ref={ref}
            btnLeft={false}
            btnRight={false}
            defaultWidthHeight={defaultWidthHeight}
            showIconClose={true}
            // headRight={
            //     <Button
            //         className={classes.btnUnfollowAll}
            //         style={{
            //             fontFamily: 'Roboto',
            //             fontWeight: '500',
            //             fontSize: '14px',
            //             lineHeight: '20px',
            //             color: '#711500',
            //             background: '#F9D4CC',
            //             borderRadius: '8px',
            //             padding: '8px 16px',
            //         }}
            //         onClick={handleUnfollowAll}
            //     >
            //         Bỏ gắn thẻ tất cả
            //     </Button>
            // }
        >
            <div className={classes.rootInvite}>
                {isLoading ? (
                    <div className={classes.loadMore}>
                        <CircularProgress />
                    </div>
                ) : (
                    <Box className={classes.listStaff}>
                        {error && (
                            <Box style={{ textAlign: 'center' }}>
                                <FormHelperText className={classes.textErrorForm}>
                                    {error}
                                </FormHelperText>
                            </Box>
                        )}
                        {dataShow?.length > 0 &&
                            dataShow.map((item) => {
                                return (
                                    <StaffForm
                                        {...item}
                                        handleChooseUser={handleChooseUser}
                                        selectUser={selectUser.map((i) => String(i?.id))}
                                    />
                                );
                            })}
                    </Box>
                )}
            </div>
        </DialogActionComponent>
    );
};

export default ListTagDialog;

const defaultWidthHeight = {
    width: 640,
};
