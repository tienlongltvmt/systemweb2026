import React, { useRef } from 'react';
import { Box, Paper, CircularProgress } from '@material-ui/core';
import useStyles from './styles';
import clsx from 'clsx';
import Footer from '@components/Footer';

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
        noPaddingBottom,
        noScroll,
        classContent,
        showFooterSystem = true,
        tabsHeight = 0,
        useFullHeight = false,
    } = props;
    const heightPageDefault = 'calc(100vh - 100px)';
    const mt = defaultMarginTop ? '100px' : '0px';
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
    const totalComponentHeight = headerHeight + filterHeight + searchHeight + actionHeight + tabsHeight;
    const heightPageContentCal = 'calc(100vh - 155px ' + `- ${totalComponentHeight}px) `;

    return (
        <Paper elevation={0} className={clsx(classes.root, 'root-page-custom')} sx={{ overflow: useFullHeight ? 'visible' : 'auto', height: '100%' }}>
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
                style={{height: useFullHeight ? 'auto' : '100%'}}
            >
                {isLoading ? (
                    <div
                        sx={{
                            height: '100%',
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        <Box
                            height={useFullHeight ? 'auto !important' : (heightPage || heightPageDefault)}
                            className={clsx(classes.containerPage, 'container-page-custom')}
                            mt={mt}
                            sx={{
                                marginTop: defaultMarginTop ? '100px' : 0,
                                paddingBottom: { xs: 10, md: 3 },
                                overflow: useFullHeight ? 'visible' : (noScroll ? 'hidden' : 'auto'),
                            }}
                        >
                            {showHeader && (
                                <Box
                                    ref={headerRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                    display="flex"
                                    justifyContent="space-between"
                                >
                                    <Box className={classes.headerTitle}>{headerTitle}</Box>
                                    <Box className={classes.headerRight}>{headerRight}</Box>
                                </Box>
                            )}
                            {showFilter && (
                                <Box
                                    ref={filterRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                >
                                    {filter}
                                </Box>
                            )}

                            {showSearchCondition && (
                                <Box
                                    ref={searchRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                >
                                    {searchCodition}
                                </Box>
                            )}
                            {showGroupButtonAction && (
                                <Box
                                    ref={actionRef}
                                    px={paddingLeftRight ? 0 : 3}
                                    pt={2}
                                    pb={noPaddingBottom ? 0 : 2}
                                >
                                    {groupButtonAction}
                                </Box>
                            )}
                            <Box
                                height={useFullHeight ? undefined : 'unset'}
                                px={paddingLeftRight ? 0 : 3}
                                className={clsx(classes.componentPage,{[classContent]:!!classContent})}
                                sx={{ overflow: useFullHeight ? 'visible' : (noScroll ? 'hidden' : 'auto') }}
                            >
                                <PageContentContext.Provider
                                    value={{ height: useFullHeight ? '100%' : (heightPageContent) }}
                                >
                                    {children}
                                </PageContentContext.Provider>
                            </Box>
                            {showFooter && (
                                <Box
                                    className={clsx(classes.paging, 'paging-page-custom')}
                                    px={paddingLeftRight ? 0 : 3}
                                    style={{ marginBottom: !defaultMarginTop ? '47px' : '' }}
                                >
                                    {footer}
                                </Box>
                            )}
                        </Box>

                        {showFooterSystem && (
                            <div className={classes.footerComponentPage}>
                                <Footer />
                            </div>
                        )}
                    </>
                )}
            </form>
        </Paper>
    );
}

export default PageComponent;
