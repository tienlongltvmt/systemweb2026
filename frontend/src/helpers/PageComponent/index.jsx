/* eslint-disable react/prop-types */
import * as React from 'react';
import { Paper } from '@material-ui/core';
import { compose } from 'redux';
import { memo } from 'react';
import { withStyles } from '@material-ui/core/styles';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import CircularProgress from '@material-ui/core/CircularProgress';
import { getUserInfoAruze } from '@commons/storage';
import Footer from '@components/Footer';
import { useSelector } from 'react-redux';

const PageComponent = React.forwardRef((props, ref) => {
    const isMaxPc = window.innerWidth > 1920;
    const isTablet = window.innerWidth < 1024;
    const open = useSelector((state) => state.common.statusMenu);
    const {
        children, isDisablePadding, isDisableOverFlow, data, title,
        status, showAll, onClickSave, handleSubmit, isHiddenFlowX, isHiddenFlowY, paddingX, showFotter = true,
    } = props;
    const classes = useStyles();
    const { loading } = icons;
    return (
        <Paper
            elevation={0}
            className={classes.root}
        >
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
                style={{height: '100%'}}
            >
                {
                    data === {} ?
                        <div style={{
                            height: '100%',
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}>
                            <CircularProgress />
                        </div>
                        : (
                            showAll && showAll ?
                                <div className={classes.containerPageAll}
                                    style={{
                                        overflowX: isHiddenFlowX ? 'hidden' : 'auto',
                                        // overflowY: isHiddenFlowY ? 'hidden' : 'auto',
                                        overflowY: 'auto',
                                    }}
                                    ref={ref}
                                >
                                    <div className={classes.componentPage}
                                        style={{
                                            padding: paddingX ? paddingX : '0 60px',
                                            // width: open && isTablet ? '100vw' : 'unset',
                                            ...(isMaxPc && { paddingRight: 'calc(50vw - 1000px)' }),
                                            ...(isMaxPc && { paddingLeft: 'calc(50vw - 1000px)' }),
                                        }}>
                                        <div>
                                            {children}
                                        </div>
                                        {showFotter && <Footer />}
                                    </div>
                                </div>
                                : <div className={classes.containerPage} ref={ref}>
                                    {children}
                                    {showFotter && <Footer />}
                                </div>
                        )
                }
            </form>
        </Paper>
    );
  });

  export default compose(memo)(PageComponent);
