/* eslint-disable react/prop-types */
import React, { useRef } from 'react';
import { Box, Paper } from '@material-ui/core';
import { compose } from 'redux';
import { memo } from 'react';
import { withStyles } from '@material-ui/core/styles';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import CircularProgress from '@material-ui/core/CircularProgress';
import { getUserInfoAruze } from '@commons/storage';
import clsx from 'clsx';

export const PageContentContext = React.createContext(null);
function PageComponent(props) {
    const {
        isLoading,
        onClickSave,
        handleSubmit,
        showHeader,
        headerTitle,
        headerRight,
        showFilter,
        filter,
        showSearchCondition,
        searchCodition,
        showGroupButtonAction,
        groupButtonAction,
        children,
        showFooter,
        footer,
        // option dùng trong thống kê chung, chỗ khác không cần quan tâm
        defaultMarginTop = true,
        heightPageContent,
        heightPage,
        paddingLeftRight,
        //
        noScroll,
        classContent
    } = props;
    const mobile = window.innerWidth < 500;
    const heightPageDefault = mobile ? 'calc(100vh - 56px)' : 'calc(100vh - 65px)';
    const mt = defaultMarginTop ? '65px' : '0px';
    const classes = useStyles();
    const headerRef = useRef(null);
    const filterRef = useRef(null);
    const searchRef = useRef(null);
    const actionRef = useRef(null);
    let headerHeight = 0;
    let filterHeight = 0;
    let searchHeight = 0;
    let actionHeight = 0;
    if (showHeader) headerHeight = headerRef?.current?.offsetHeight || 0;
    if (showFilter) filterHeight = filterRef?.current?.offsetHeight || 0;
    if (showSearchCondition) searchHeight = searchRef?.current?.offsetHeight || 0;
    if (showGroupButtonAction) actionHeight = actionRef?.current?.offsetHeight || 0;
    const heightPageContentCal =
        window.innerWidth < 900
            ? '100%'
            : showFooter === true
            ? 'calc(100vh - 130px ' +
              `- ${headerHeight}px ` +
              `- ${filterHeight}px ` +
              `- ${searchHeight}px ` +
              `- ${actionHeight}px)`
            : 'calc(100vh - 65px ' +
              `- ${headerHeight}px ` +
              `- ${filterHeight}px ` +
              `- ${searchHeight}px ` +
              `- ${actionHeight}px)`;

    console.log(mobile, 'mobile');

    console.log(heightPageContentCal, 'heightPageContentCal');
    return (
        <Paper elevation={0} className={classes.root}>
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                {isLoading ? (
                    <div
                        sx={{
                            height: { xs: 'calc(100vh - 56px)', md: 'calc(100vh - 65px)' },
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <Box>
                        <Box
                            height={heightPage || heightPageDefault}
                            className={classes.containerPage}
                            mt={mt}
                            sx={{
                                marginTop: {
                                    xs: defaultMarginTop ? '56px' : '0px',
                                    md: defaultMarginTop ? '65px' : 0,
                                },
                                paddingBottom: { xs: 10, md: 3 },
                                overflow: noScroll ? 'hidden' : 'auto',
                            }}
                        >
                            {showHeader && (
                                <Box
                                    ref={headerRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                    display="flex"
                                    justifyContent="space-between"
                                    bgcolor="#E5E5E5"
                                >
                                    <Box className={classes.headerTitle}>{headerTitle}</Box>
                                    <Box className={classes.headerRight}>{headerRight}</Box>
                                </Box>
                            )}
                            {showFilter && (
                                <Box
                                    bgcolor="#E5E5E5"
                                    ref={filterRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                >
                                    {filter}
                                </Box>
                            )}
                            {showSearchCondition && (
                                <Box
                                    bgcolor="#E5E5E5"
                                    ref={searchRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                >
                                    {searchCodition}
                                </Box>
                            )}
                            {showGroupButtonAction && (
                                <Box
                                    bgcolor="#E5E5E5"
                                    ref={actionRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                    pb={2}
                                >
                                    {groupButtonAction}
                                </Box>
                            )}
                            <Box
                                height={heightPageContent || heightPageContentCal}
                                px={paddingLeftRight ? 0 : 3}
                                className={clsx(classes.componentPage,{[classContent]:!!classContent})}
                                sx={{ overflow: noScroll ? 'hidden' : 'auto' }}
                            >
                                <PageContentContext.Provider
                                    value={{ height: heightPageContent || heightPageContentCal }}
                                >
                                    {children}
                                </PageContentContext.Provider>
                            </Box>
                            {showFooter && (
                                <Box
                                    bgcolor="#E5E5E5"
                                    className={classes.paging}
                                    px={paddingLeftRight ? 0 : 3}
                                    style={{ marginBottom: !defaultMarginTop ? '47px' : '' }}
                                >
                                    {footer}
                                </Box>
                            )}
                        </Box>
                    </Box>
                )}
            </form>
        </Paper>
    );
}

export default PageComponent;
