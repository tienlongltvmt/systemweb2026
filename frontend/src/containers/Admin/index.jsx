import React from 'react';
import withWidth from '@material-ui/core/withWidth';
import Header from '@components/Header';
import ReConnectAzureHelper from '@helpers/CommonDialog/ReConnectAzure';
import useStyles from './styles';
import { useSelector } from 'react-redux';
import { Backdrop, CircularProgress } from '@material-ui/core';

function DefaultComponent(props) {
    const { children } = props;
    const status = useSelector(state => state.user.status);
    const classes = useStyles();
    return (
        <div style={{display:'flex',overflow: 'hidden', height: '100%'}}>
            <ReConnectAzureHelper />
            <Header/>
            <main className={classes.content}>
                <div
                    className={classes.toolbar}
                >
                    {
                        children
                    }
                </div>
            </main>
        </div >
    );
}
export default withWidth()(DefaultComponent);
