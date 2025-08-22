import React, { useEffect, useState } from 'react';
import { Avatar, Grid, Popover, Button, Box, Tooltip, CircularProgress } from '@material-ui/core';
import './styles.scss';
import { getDataDiagram } from './actions';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import { useHistory } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { useParams, useLocation } from 'react-router';
import useStyles from './styles';

const PopoverComponent = (props) => {
    const { anchorEl, setAnchorEl, data } = props;
    const handleClose = () => {
        setAnchorEl(null);
    };
    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (
        <div>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
            >
                <div className='popover-container'>
                    <Grid container style={{ marginBottom: 16 }}>
                        <Grid item md={2}>
                            <Avatar
                                alt=''
                                src={data ? getAvatarUrl(data) : images?.avatarDefault}
                                className='avatar-popover'
                            />
                        </Grid>
                        <Grid item md={10}>
                            <span
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 16,
                                    color: '#000000',
                                    fontWeight: 600,
                                    lineHeight: '19px',
                                }}
                            >
                                {data?.name}
                            </span>
                            <br />
                            <span
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 12,
                                    color: '#7E7E7E',
                                    fontWeight: 400,
                                    lineHeight: '14px',
                                }}
                            >
                                {data?.job?.name}
                            </span>
                        </Grid>
                    </Grid>
                    <Grid container style={{ marginBottom: 16 }}>
                        <Grid item md={10}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                Cấp dưới trực tiếp
                            </div>
                        </Grid>
                        <Grid item md={2}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                {data?.sub_count}
                            </div>
                        </Grid>
                    </Grid>
                    <Grid
                        container
                        style={{
                            marginBottom: 16,
                            paddingBottom: 16,
                            borderBottom: '1px solid #D8D8D8',
                        }}
                    >
                        <Grid item md={10}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                Cấp dưới gián tiếp
                            </div>
                        </Grid>
                        <Grid item md={2}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                {data?.sub_count}
                            </div>
                        </Grid>
                    </Grid>
                    <Grid container style={{ marginBottom: 16 }}>
                        <Grid item md={10}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                Tổng
                            </div>
                        </Grid>
                        <Grid item md={2}>
                            <div
                                style={{
                                    fontFamily: 'Roboto',
                                    fontSize: 14,
                                    color: '#000000',
                                    fontWeight: 400,
                                    lineHeight: '16px',
                                }}
                            >
                                {data?.sub_count}
                            </div>
                        </Grid>
                    </Grid>
                </div>
            </Popover>
        </div>
    );
};

function DiagramOrganization() {
    const history = useHistory();
    const [dataDiagram, setDataDiagram] = useState();
    const [loading, setLoading] = useState(false);
    const login = getUserInfoAruze()?.login;
    const { id } = useParams();
    const location = useLocation();
    const { state } = location;
    const classes = useStyles();
    const self = dataDiagram?.self;
    const manager = dataDiagram?.manager || {};
    const children = dataDiagram?.children || [];

    const [dataPopover, setDataPopover] = useState();

    const [anchorEl, setAnchorEl] = useState(null);

    const payload = {
        login: login,
        params: {
            employee_id: +id,
        },
    };

    const onViewDetail = (id) => {
        history.push({
            pathname: `${id}`,
            state: {
                ...state,
                urlPrev: '/user-contacts',
            },
        });
    };

    const handleDataDiagram = async () => {
        setLoading(true);
        const data = await getDataDiagram(payload);
        setDataDiagram(data);
        setLoading(false);
    };

    useEffect(() => {
        handleDataDiagram();
    }, [id]);

    return (
        <Grid item>
            <Box className={classes.wrapper} pr={2} py={2}>
                <div className={classes.body}>
                    <div className={classes.header}>
                        <span>Sơ đồ tổ chức</span>
                    </div>
                    {loading ? (
                        <Box className={classes.loadingBox}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            {manager?.id ? (
                                <div className={classes.listWithLine}>
                                    <div className={`${classes.level} ${classes.managerNode}`}>
                                        <Avatar
                                            alt=''
                                            src={
                                                manager?.avatar
                                                    ? getAvatarUrl(manager)
                                                    : images?.avatarDefault
                                            }
                                            className={classes.avatar}
                                        />
                                        <div className={classes.content}>
                                            <div
                                                onClick={() => onViewDetail(manager?.id)}
                                                className={classes.title}
                                            >
                                                {manager?.name}
                                            </div>
                                            <div className={classes.subTitle}>
                                                {manager?.job?.name}
                                            </div>
                                        </div>
                                        <div>
                                            {manager?.sub_count}
                                        </div>
                                    </div>
                                    <div className={classes.listWithLine}>
                                        <div>
                                            <div className={`${classes.level} ${classes.selfNode}`} >
                                                <Avatar
                                                    alt=''
                                                    src={
                                                        self?.avatar
                                                            ? getAvatarUrl(self)
                                                            : images?.avatarDefault
                                                    }
                                                    className={classes.avatar}
                                                />
                                                <div className={classes.content}>
                                                    <div
                                                        onClick={() =>
                                                            onViewDetail(self?.id)
                                                        }
                                                        className={classes.title}
                                                    >
                                                        {self?.name}
                                                    </div>
                                                    <div className={classes.subTitle}>
                                                        {self?.job?.name}
                                                    </div>
                                                </div>
                                                {self?.sub_count !== 0 ? (
                                                    <div>
                                                        {self?.sub_count}
                                                    </div>
                                                ) : null}
                                            </div>
                                            <div className={classes.listWithLine}>
                                                {children &&
                                                Array.isArray(children) &&
                                                children.length > 0
                                                    ? children.map((item) => (
                                                          <div className={classes.level} key={item?.id}>
                                                              <Avatar
                                                                  alt=''
                                                                  src={
                                                                      item ? getAvatarUrl(item) : images?.avatarDefault
                                                                  }
                                                                  className={classes.avatar}
                                                              />
                                                              <div className={classes.content}>
                                                                  <div
                                                                      onClick={() =>
                                                                          onViewDetail(item?.id)
                                                                      }
                                                                      className={classes.title}
                                                                  >
                                                                      {item?.name}
                                                                  </div>
                                                                  <div className={classes.subTitle}>
                                                                      {item?.job?.name}
                                                                  </div>
                                                              </div>
                                                              {item?.sub_count !== 0 ? (
                                                                  <div>
                                                                      {item?.sub_count}
                                                                  </div>
                                                              ) : null}
                                                          </div>
                                                      ))
                                                    : null}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className={classes.listWithLine}>
                                    <div className={`${classes.level} ${classes.selfNode}`}>
                                        <Avatar
                                            alt=''
                                            src={
                                                self?.avatar
                                                    ? getAvatarUrl(self)
                                                    : images?.avatarDefault
                                            }
                                            className={classes.avatar}
                                        />
                                        <div className={classes.content}>
                                            <div
                                                onClick={() => onViewDetail(self?.id)}
                                                className={classes.title}
                                            >
                                                {self?.name}
                                            </div>
                                            <div className={classes.subTitle}>
                                                {self?.job?.name}
                                            </div>
                                        </div>
                                        {self?.sub_count !== 0 ? (
                                            <div>
                                                {self?.sub_count}
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className={classes.listWithLine}>
                                        {children &&
                                        Array.isArray(children) &&
                                        children.length > 0
                                            ? children.map((item) => (
                                                  <div className={classes.level} key={item?.id}>
                                                      <Avatar
                                                          alt=''
                                                          src={
                                                              item
                                                                  ? getAvatarUrl(item)
                                                                  : images?.avatarDefault
                                                          }
                                                          className={classes.avatar}
                                                      />
                                                      <div className={classes.content}>
                                                          <div
                                                              onClick={() =>
                                                                  onViewDetail(item?.id)
                                                              }
                                                              className={classes.title}
                                                          >
                                                              {item?.name}
                                                          </div>
                                                          <div className={classes.subTitle}>
                                                              {item?.job?.name}
                                                          </div>
                                                      </div>
                                                      {item?.sub_count !== 0 ? (
                                                          <div>
                                                              {item?.sub_count}
                                                          </div>
                                                      ) : null}
                                                  </div>
                                              ))
                                            : null}
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <PopoverComponent
                        anchorEl={anchorEl}
                        setAnchorEl={setAnchorEl}
                        data={dataPopover}
                    />
                </div>
            </Box>
        </Grid>
    );
}

export default DiagramOrganization;
