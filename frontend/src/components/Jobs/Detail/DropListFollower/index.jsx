import * as React from 'react';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import useStyles from './styles';
import icons from '@assets/icon';
import { Typography } from '@material-ui/core';
import AddFollowerDialog from '../AddFollowerDialog';
import { useParams } from 'react-router';
import ListUserFollower from '../ListUserFollower';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
const listItemFollowers = [
    {
        url: icons.UserCancel,
        name: 'Bỏ theo dõi',
        action: 'action-unfollow',
    },
    {
        url: icons.UserCirclePlus,
        name: 'Thêm người theo dõi',
        action: 'add-follower',
    },
    {
        url: icons.UserList,
        name: 'Xem danh sách',
        action: 'views-follower',
    },
];
const DropListFollower = (props, ref) => {
    const { control, dataSource, setReload } = props;
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openDialog, setOpenDialog] = React.useState(false);
    const [typeDialog, setTypeDialog] = React.useState(null);
    const classes = useStyles();
    const open = Boolean(anchorEl);
    const { id } = useParams();
    const userInfo = getUserInfoAruze();
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const closeDialog = (action) => {
        setOpenDialog(false);
        setTypeDialog('');
        // if (action === 'adjust_sla') {
        //     return openDialog(action)
        // }
        // if (action && id) setReload(true);
    };
    const handleClickItem = (action) => {
        if (action === 'action-unfollow') {
            return handleActionFollower();
        }
        setTypeDialog(action);
        setOpenDialog(true);
    };

    const handleActionFollower = () => {
        const payload = {
            login: userInfo.login,
            id: +id,
            params: {
                user_ids: [+userInfo?.uid],
            },
        };
        commonApi({ data: payload, key: 'request.request', method: 'action_remove_followers' })
            .then((response) => {
                const { RESULT = '', MESSAGE = '', DATA = {} } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    toastSuccess(DATA?.message || 'Bỏ theo dõi thành công');
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi bỏ theo dõi');
                }
            })
            .catch((error) => {
                toastFail('Đã có lỗi xảy ra khi bỏ theo dõi');
                console.error(error, '<<<<<----error');
            })
            .finally(() => {
                setReload(true);
            });
    };

    React.useImperativeHandle(
        ref,
        () => ({
            handleClickItem,
        }),
        []
    );
    const isUser = dataSource?.follower_ids?.map((i) => i.id).includes(Number(userInfo?.uid));

    const dataShow = React.useMemo(() => {
        let newData = [...listItemFollowers];

        if (dataSource?.follower_ids?.length === 0) {
            newData = newData.filter((i) => i.action !== 'views-follower');
        }
        if (!isUser) {
            newData = newData.filter((i) => i.action !== 'action-unfollow');
        }
        if (dataSource?.is_view_follower) {
            newData = newData.filter((i) => i.action !== 'add-follower');
        }

        return newData;
    }, [dataSource]);
    return (
        <div className={classes.rootDroplist}>
            <Box className={classes.boxDropList} onClick={handleClick}>
                <Typography className={classes.TextDropList}>Người theo dõi:</Typography>
                <Typography className={classes.count}>
                    {dataSource?.follower_ids?.length || 0}
                </Typography>
                <img src={icons.arrowDrop} alt="" />
            </Box>
            <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleClose}
                onClick={handleClose}
                PaperProps={{
                    elevation: 0,
                    sx: {
                        overflow: 'visible',
                        filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                        mt: 1.5,
                        '& .MuiAvatar-root': {
                            width: 32,
                            height: 32,
                            ml: -0.5,
                            mr: 1,
                        },
                        '&:before': {
                            content: '""',
                            display: 'block',
                            position: 'absolute',
                            top: 0,
                            right: 14,
                            width: 10,
                            height: 10,
                            bgcolor: 'background.paper',
                            transform: 'translateY(-50%) rotate(45deg)',
                            zIndex: 0,
                        },
                    },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                classes={{ paper: classes?.containerPopover }}
            >
                {dataShow.map((item) => {
                    return (
                        <ItemFollower {...item} onClick={handleClickItem} dataSource={dataSource} />
                    );
                })}
            </Menu>
            {typeDialog === 'add-follower' && (
                <AddFollowerDialog
                    control={control}
                    id={id}
                    typeDialog="add-follower"
                    openDialog={openDialog}
                    closeDialog={closeDialog}
                    setReload={setReload}
                    dataSource={dataSource}
                />
            )}
            {typeDialog === 'views-follower' && dataSource?.follower_ids?.length > 0 && (
                <ListUserFollower
                    id={id}
                    typeDialog="add-follower"
                    openDialog={openDialog}
                    closeDialog={closeDialog}
                    setReload={setReload}
                    dataSource={dataSource}
                />
            )}
        </div>
    );
};

export default React.forwardRef(DropListFollower);

const ItemFollower = (props) => {
    const { name = '', url = '', onClick, action, dataSource } = props;
    const classes = useStyles();
    return (
        <>
            <MenuItem className={classes.itemFollower} onClick={() => onClick(action)}>
                <img src={url} alt="" className={classes.icon} width={20} height={20} />
                <Typography>{name}</Typography>
            </MenuItem>
        </>
    );
};
