import React, { useEffect, useState } from 'react';
import { Avatar, Grid, Box, CircularProgress } from '@material-ui/core';
import images from '@assets/images';
import { getAvatarUrl } from '@constants/shared';
import { useHistory, useLocation } from 'react-router';
import useStyles from './styles';
import { icons } from '@assets/index';
import clsx from 'clsx';

function DiagramOrganization({ dataDiagram, loading }) {
    const DEFAULT_VIEW_CHILDREN_SIZE = 6;
    const history = useHistory();
    const [visibleCount, setVisibleCount] = useState(DEFAULT_VIEW_CHILDREN_SIZE);
    const { state } = useLocation;
    const classes = useStyles();

    const self = dataDiagram?.self;
    const manager = dataDiagram?.manager || {};
    const children = dataDiagram?.children || [];

    // Reset khi dữ liệu thay đổi
    useEffect(() => {
        setVisibleCount(DEFAULT_VIEW_CHILDREN_SIZE);
    }, [dataDiagram]);

    const onViewDetail = (id) => {
        history.push({
            pathname: `${id}`,
            state: {
                ...state,
                urlPrev: '/user-contacts',
            },
        });
    };

    const handleViewMore = () => {
        setVisibleCount((prev) => prev + DEFAULT_VIEW_CHILDREN_SIZE);
    };

    const visibleChildren = children.slice(0, visibleCount);
    const childrenArray = Array.isArray(visibleChildren) ? visibleChildren : [];
    const childCount = childrenArray.length;

    return (
        <Grid item>
            <Box className={classes.wrapper}>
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
                                <div className={classes.wrapperNode}>
                                    <div className={clsx(classes.level, classes.noLineNode)}
                                         onClick={() => onViewDetail(manager?.id)}>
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
                                            <div className={classes.title}>
                                                {manager?.name}
                                            </div>
                                            <div className={classes.subTitle}>
                                                {manager?.job?.name}
                                            </div>
                                        </div>
                                        <div className={classes.userGroupRounded}>
                                            <img src={icons?.userGroupRounded} width={18} height={18} />
                                            {manager?.sub_count}
                                        </div>
                                    </div>
                                    <div className={classes.wrapperNodeLevel}>
                                        <div className={clsx(classes.level, classes.selfNode)}
                                             onClick={() => onViewDetail(self?.id)}>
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
                                                <div className={classes.title}>
                                                    {self?.name}
                                                </div>
                                                <div className={classes.subTitle}>
                                                    {self?.job?.name}
                                                </div>
                                            </div>
                                            {self?.sub_count !== 0 ? (
                                                <div className={classes.userGroupRounded}>
                                                    <img src={icons?.userGroupRounded} width={18} height={18} />
                                                    {self?.sub_count}
                                                </div>
                                            ) : null}
                                        </div>
                                        <div className={clsx(classes.wrapperNodeLevel,
                                            classes.verticalLine,
                                            childCount === 1 ? classes.oneChild : classes.multiChild)}>
                                                {childrenArray.map((item) => (
                                                    <div className={clsx(classes.level, classes.childrenNode)}
                                                         key={item?.id}
                                                         onClick={() => onViewDetail(item?.id)}>
                                                        <Avatar
                                                            alt=''
                                                            src={
                                                                item ? getAvatarUrl(item) : images?.avatarDefault
                                                            }
                                                            className={classes.avatar}
                                                        />
                                                        <div className={classes.content}>
                                                            <div className={classes.title}>
                                                                {item?.name}
                                                            </div>
                                                            <div className={classes.subTitle}>
                                                                {item?.job?.name}
                                                            </div>
                                                        </div>
                                                        {item?.sub_count !== 0 ? (
                                                            <div className={classes.userGroupRounded}>
                                                                <img src={icons?.userGroupRounded} width={18} height={18} />
                                                                {item?.sub_count}
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                ))}
                                        </div>
                                        {children.length > visibleCount && (
                                            <div className={classes.wrapperNodeLevel}>
                                                <div className={classes.viewMore} onClick={handleViewMore}>
                                                    <p>Xem thêm</p>
                                                    <img src={icons?.altArrowDown} width={20} height={20} />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className={classes.wrapperNode}>
                                    <div className={`${classes.level} ${classes.selfNode} ${classes.noLineNode}`}
                                         onClick={() => onViewDetail(self?.id)}>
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
                                            <div className={classes.title}>
                                                {self?.name}
                                            </div>
                                            <div className={classes.subTitle}>
                                                {self?.job?.name}
                                            </div>
                                        </div>
                                        {self?.sub_count !== 0 ? (
                                            <div className={classes.userGroupRounded}>
                                                <img src={icons.userGroupRounded} width={18} height={18} />
                                                {self?.sub_count}
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className={classes.wrapperNodeLevel}>
                                        {visibleChildren &&
                                        Array.isArray(visibleChildren) &&
                                        visibleChildren.length > 0
                                            ? visibleChildren.map((item) => (
                                                  <div className={classes.level} key={item?.id}
                                                       onClick={() => onViewDetail(item?.id)}>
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
                                                          <div className={classes.title}>
                                                              {item?.name}
                                                          </div>
                                                          <div className={classes.subTitle}>
                                                              {item?.job?.name}
                                                          </div>
                                                      </div>
                                                      {item?.sub_count !== 0 ? (
                                                          <div className={classes.userGroupRounded}>
                                                              <img src={icons?.userGroupRounded} width={18} height={18} />
                                                              {item?.sub_count}
                                                          </div>
                                                      ) : null}
                                                  </div>
                                              ))
                                            : null}
                                        {children.length > visibleCount && (
                                            <div className={classes.viewMore} onClick={handleViewMore}>
                                                <p>Xem thêm</p>
                                                <img src={icons?.altArrowDown} width={20} height={20} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </Box>
        </Grid>
    );
}

export default DiagramOrganization;
