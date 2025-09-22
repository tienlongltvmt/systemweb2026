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
  const [openDialog, setOpenDialog] = React.useState(false);
  const [typeDialog, setTypeDialog] = React.useState(null);
  const classes = useStyles();
  const { id } = useParams();
  const userInfo = getUserInfoAruze();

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

  return (
    <div className={classes.rootDroplist}>
      <Box className={classes.boxDropList}>
        {
          dataSource?.follower_ids?.length > 0 ?
            <div className={classes.TextDropList}>
              <div>
                {
                  dataSource?.follower_ids.map((follower, index) => {
                    if (index < 3) {
                      return <img style={{
                        borderRadius: '50%',
                        border: '1px solid white',
                        marginLeft: index > 0 ? '-10px' : 0
                      }}
                        onClick={() => handleClickItem('views-follower')}
                        src={follower.avatar} width={30} height={30} />
                    }
                  })
                }
                <img style={{
                  borderRadius: '50%',
                  marginLeft: '-10px',
                  cursor: 'pointer'
                }}
                  onClick={() => handleClickItem('add-follower')}
                  src={icons.addMorePeople} width={30} height={30} />
              </div>
              <p style={{
                color: 'black'
              }}>{dataSource?.follower_ids?.length} người theo dõi</p>
            </div>
            :
            <div className={classes.TextDropList} onClick={() => handleClickItem('add-follower')}>
              <img src={icons.plusBlue} width={20} height={20} />
              <p>Thêm người theo dõi</p>
            </div>
        }
      </Box>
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
          setTypeDialog={setTypeDialog}
        />
      )}
    </div>
  );
};

export default React.forwardRef(DropListFollower);
