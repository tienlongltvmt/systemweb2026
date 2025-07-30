import React, { useEffect, useState } from 'react';
import { Avatar, Grid, Popover, Button, Box, Tooltip, CircularProgress } from '@material-ui/core';
import './styles.scss';
import { getDataDiagram } from './actions';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import { useHistory } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { useParams, useLocation } from 'react-router';
import LoadingPageComponent from '@helpers/LoadingPageComponent';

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
                                {data?.direct_sub_count}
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
                                {data?.indirect_sub_count}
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
                                {Number(data?.direct_sub_count) + Number(data?.indirect_sub_count)}
                            </div>
                        </Grid>
                    </Grid>
                </div>
            </Popover>
        </div>
    );
};

const TooltipTitle = (props) => {
    const { data } = props;
    return (
        <div className='popover-container'>
            <Grid container style={{ marginBottom: 16 }}>
                <Grid item md={2}>
                    <Avatar
                        alt=''
                        src={data ? getAvatarUrl(data) : images?.avatarDefault}
                        className='avatar-popover'
                    />
                </Grid>
                <Grid item md={10} style={{ paddingLeft: 8 }}>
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
                        {data?.direct_sub_count}
                    </div>
                </Grid>
            </Grid>
            <Grid
                container
                style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid #D8D8D8' }}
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
                        {data?.indirect_sub_count}
                    </div>
                </Grid>
            </Grid>
            <Grid container>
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
                        {Number(data?.direct_sub_count) + Number(data?.indirect_sub_count)}
                    </div>
                </Grid>
            </Grid>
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
    const self = dataDiagram?.self;
    const managers = dataDiagram?.managers || [];
    const children = dataDiagram?.children || [];

    const [dataPopover, setDataPopover] = useState();

    const [anchorEl, setAnchorEl] = useState(null);

    const directSuperiors =
        managers && Array.isArray(managers) && managers.length > 0
            ? managers?.filter((item) => item.id !== managers[managers.length - 1]?.id)
            : [];
    const immediateSuperior = managers[managers?.length - 1] || {};

    const payload = {
        login: login,
        params: {
            id: +id,
        },
    };

    const totalSubCount = (direct, indirect) => {
        const total = Number(direct) + Number(indirect);
        return total;
    };

    const handleClickOpenPopover = (event, data) => {
        event.preventDefault();
        setAnchorEl(event.currentTarget);
        setDataPopover(data);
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
        <Grid item xs={4}>
            <Box style={{ width: '100%', height: '100%' }} pr={2} py={2}>
                <div className='body-diagram'>
                    <div className='head_diagram'>
                        <span>SƠ ĐỒ TỔ CHỨC</span>
                    </div>
                    {loading ? (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                width: '100%',
                                justifyContent: 'center',
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            <div className='treeview js-treeview'>
                                <ul className='treeview__list'>
                                    {directSuperiors?.map((item) => (
                                        <li key={item.id}>
                                            <div className='treeview__level'>
                                                <Avatar
                                                    alt=''
                                                    src={
                                                        item
                                                            ? getAvatarUrl(item)
                                                            : images?.avatarDefault
                                                    }
                                                    className='avatar'
                                                />
                                                <div className='content'>
                                                    <div
                                                        onClick={() => onViewDetail(item?.id)}
                                                        className='level-title'
                                                    >
                                                        {item?.name}
                                                    </div>
                                                    <div className='sub-title'>
                                                        {item?.job?.name}
                                                    </div>
                                                </div>
                                                <Tooltip arrow title={<TooltipTitle data={item} />}>
                                                    <button
                                                        // onClick={(event) => handleClickOpenPopover(event, item)}
                                                        className={
                                                            dataPopover?.id === item?.id &&
                                                            anchorEl !== null
                                                                ? 'button-direct-active'
                                                                : 'button-direct'
                                                        }
                                                    >
                                                        {totalSubCount(
                                                            item?.direct_sub_count,
                                                            item?.indirect_sub_count
                                                        )}
                                                    </button>
                                                </Tooltip>
                                            </div>
                                        </li>
                                    ))}
                                    {Array.isArray(managers) && managers.length > 0 ? (
                                        <li>
                                            <div className='treeview__level'>
                                                <Avatar
                                                    alt=''
                                                    src={
                                                        immediateSuperior
                                                            ? getAvatarUrl(immediateSuperior)
                                                            : images?.avatarDefault
                                                    }
                                                    className='avatar'
                                                />
                                                <div className='content'>
                                                    <div
                                                        onClick={() =>
                                                            onViewDetail(immediateSuperior?.id)
                                                        }
                                                        className='level-title'
                                                    >
                                                        {immediateSuperior?.name}
                                                    </div>
                                                    <div className='sub-title'>
                                                        {immediateSuperior?.job?.name}
                                                    </div>
                                                </div>
                                                <Tooltip
                                                    arrow
                                                    title={
                                                        <TooltipTitle data={immediateSuperior} />
                                                    }
                                                >
                                                    <button
                                                        // onClick={(event) => handleClickOpenPopover(event, immediateSuperior)}
                                                        className={
                                                            dataPopover?.id ===
                                                                immediateSuperior?.id &&
                                                            anchorEl !== null
                                                                ? 'button-direct-active'
                                                                : 'button-direct'
                                                        }
                                                    >
                                                        {totalSubCount(
                                                            immediateSuperior?.direct_sub_count,
                                                            immediateSuperior?.indirect_sub_count
                                                        )}
                                                    </button>
                                                </Tooltip>
                                            </div>
                                            <ul>
                                                <li>
                                                    <div
                                                        className='treeview__level'
                                                        style={{
                                                            backgroundColor: '#F9F1DA',
                                                            borderRadius: 10,
                                                        }}
                                                    >
                                                        <Avatar
                                                            alt=''
                                                            src={
                                                                self
                                                                    ? getAvatarUrl(self)
                                                                    : images?.avatarDefault
                                                            }
                                                            className='avatar'
                                                            width='36px'
                                                            height='36px'
                                                        />
                                                        <div className='content'>
                                                            <div
                                                                onClick={() =>
                                                                    onViewDetail(self?.id)
                                                                }
                                                                className='level-title-self'
                                                            >
                                                                {self?.name}
                                                            </div>
                                                            <div className='sub-title'>
                                                                {self?.job?.name}
                                                            </div>
                                                        </div>
                                                        {totalSubCount(
                                                            self?.direct_sub_count,
                                                            self?.indirect_sub_count
                                                        ) !== 0 ? (
                                                            <Tooltip
                                                                arrow
                                                                title={<TooltipTitle data={self} />}
                                                            >
                                                                <button
                                                                    // onClick={(event) => handleClickOpenPopover(event, self)}
                                                                    className={
                                                                        dataPopover?.id ===
                                                                            self?.id &&
                                                                        anchorEl !== null
                                                                            ? 'button-direct-active'
                                                                            : 'button-direct'
                                                                    }
                                                                >
                                                                    {totalSubCount(
                                                                        self?.direct_sub_count,
                                                                        self?.indirect_sub_count
                                                                    )}
                                                                </button>
                                                            </Tooltip>
                                                        ) : null}
                                                    </div>
                                                    <ul>
                                                        {children &&
                                                        Array.isArray(children) &&
                                                        children.length > 0
                                                            ? children.map((item) => (
                                                                  <li key={item?.id}>
                                                                      <div className='treeview__level'>
                                                                          <Avatar
                                                                              alt=''
                                                                              src={
                                                                                  item
                                                                                      ? getAvatarUrl(
                                                                                            item
                                                                                        )
                                                                                      : images?.avatarDefault
                                                                              }
                                                                              className='avatar'
                                                                              width='36px'
                                                                              height='36px'
                                                                          />
                                                                          <div className='content'>
                                                                              <div
                                                                                  onClick={() =>
                                                                                      onViewDetail(
                                                                                          item?.id
                                                                                      )
                                                                                  }
                                                                                  className='level-title'
                                                                              >
                                                                                  {item?.name}
                                                                              </div>
                                                                              <div className='sub-title'>
                                                                                  {item?.job?.name}
                                                                              </div>
                                                                          </div>
                                                                          {totalSubCount(
                                                                              item?.direct_sub_count,
                                                                              item?.indirect_sub_count
                                                                          ) !== 0 ? (
                                                                              <Tooltip
                                                                                  arrow
                                                                                  title={
                                                                                      <TooltipTitle
                                                                                          data={
                                                                                              item
                                                                                          }
                                                                                      />
                                                                                  }
                                                                              >
                                                                                  <button
                                                                                      // onClick={(event) => handleClickOpenPopover(event, item)}
                                                                                      className={
                                                                                          dataPopover?.id ===
                                                                                              item?.id &&
                                                                                          anchorEl !==
                                                                                              null
                                                                                              ? 'button-direct-active'
                                                                                              : 'button-direct'
                                                                                      }
                                                                                  >
                                                                                      {totalSubCount(
                                                                                          item?.direct_sub_count,
                                                                                          item?.indirect_sub_count
                                                                                      )}
                                                                                  </button>
                                                                              </Tooltip>
                                                                          ) : null}
                                                                      </div>
                                                                  </li>
                                                              ))
                                                            : null}
                                                    </ul>
                                                </li>
                                            </ul>
                                        </li>
                                    ) : (
                                        <li>
                                            <div className='treeview__level'>
                                                <Avatar
                                                    alt=''
                                                    src={
                                                        self
                                                            ? getAvatarUrl(self)
                                                            : images?.avatarDefault
                                                    }
                                                    className='avatar'
                                                    width='36px'
                                                    height='36px'
                                                />
                                                <div className='content'>
                                                    <div
                                                        onClick={() => onViewDetail(self?.id)}
                                                        className='level-title-self'
                                                    >
                                                        {self?.name}
                                                    </div>
                                                    <div className='sub-title'>
                                                        {self?.job?.name}
                                                    </div>
                                                </div>
                                                {totalSubCount(
                                                    self?.direct_sub_count,
                                                    self?.indirect_sub_count
                                                ) !== 0 ? (
                                                    <Tooltip
                                                        arrow
                                                        title={<TooltipTitle data={self} />}
                                                    >
                                                        <button
                                                            // onClick={(event) => handleClickOpenPopover(event, self)}
                                                            className={
                                                                dataPopover?.id === self?.id &&
                                                                anchorEl !== null
                                                                    ? 'button-direct-active'
                                                                    : 'button-direct'
                                                            }
                                                        >
                                                            {totalSubCount(
                                                                self?.direct_sub_count,
                                                                self?.indirect_sub_count
                                                            )}
                                                        </button>
                                                    </Tooltip>
                                                ) : null}
                                            </div>
                                            <ul>
                                                {children &&
                                                Array.isArray(children) &&
                                                children.length > 0
                                                    ? children.map((item) => (
                                                          <li key={item?.id}>
                                                              <div className='treeview__level'>
                                                                  <Avatar
                                                                      alt=''
                                                                      src={
                                                                          item
                                                                              ? getAvatarUrl(item)
                                                                              : images?.avatarDefault
                                                                      }
                                                                      className='avatar'
                                                                      width='36px'
                                                                      height='36px'
                                                                  />
                                                                  <div className='content'>
                                                                      <div
                                                                          onClick={() =>
                                                                              onViewDetail(item?.id)
                                                                          }
                                                                          className='level-title'
                                                                      >
                                                                          {item?.name}
                                                                      </div>
                                                                      <div className='sub-title'>
                                                                          {item?.job?.name}
                                                                      </div>
                                                                  </div>
                                                                  {totalSubCount(
                                                                      item?.direct_sub_count,
                                                                      item?.indirect_sub_count
                                                                  ) !== 0 ? (
                                                                      <Tooltip
                                                                          arrow
                                                                          title={
                                                                              <TooltipTitle
                                                                                  data={item}
                                                                              />
                                                                          }
                                                                      >
                                                                          <button
                                                                              // onClick={(event) => handleClickOpenPopover(event, item)}
                                                                              className={
                                                                                  dataPopover?.id ===
                                                                                      item?.id &&
                                                                                  anchorEl !== null
                                                                                      ? 'button-direct-active'
                                                                                      : 'button-direct'
                                                                              }
                                                                          >
                                                                              {totalSubCount(
                                                                                  item?.direct_sub_count,
                                                                                  item?.indirect_sub_count
                                                                              )}
                                                                          </button>
                                                                      </Tooltip>
                                                                  ) : null}
                                                              </div>
                                                          </li>
                                                      ))
                                                    : null}
                                            </ul>
                                        </li>
                                    )}
                                </ul>
                            </div>
                            <template id='levelMarkup' />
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
